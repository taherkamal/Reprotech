import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  ChevronDown,
  Search,
  Star,
  Clock,
  Filter,
  X,
  Loader2,
  AlertCircle,
  User,
  Package,
  FlaskConical,
  Building2,
  Users,
  Archive
} from 'lucide-react';
import { cn } from '../../lib/utils';
import debounce from 'lodash/debounce';
import { universalSearchApi, type EntityType } from '../../services/universalSearchApi';

// API Types
interface SearchResult {
  id: string | number;
  display_name: string;
  subtitle?: string;
  metadata: Record<string, any>;
  entity_type: string;
  is_favorite: boolean;
  last_selected?: string;
}

interface SearchResponse {
  results: SearchResult[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  query?: string;
  filters: Record<string, any>;
}

// Component Types
export interface UniversalSelectorProps<T = any> {
  entityType: EntityType;
  value?: T | T[];
  onChange: (value: T | T[] | null) => void;
  multiple?: boolean;
  placeholder?: string;
  disabled?: boolean;
  filters?: Record<string, any>;
  displayField?: keyof T | ((item: T) => string);
  searchFields?: (keyof T)[];
  renderOption?: (item: SearchResult) => React.ReactNode;
  renderSelected?: (item: T) => React.ReactNode;
  className?: string;
  required?: boolean;
  label?: string;
  error?: string;
  helperText?: string;
  showRecent?: boolean;
  showFavorites?: boolean;
  maxHeight?: number;
  pageSize?: number;
  onSearch?: (query: string) => void;
}

// Entity Icons
const ENTITY_ICONS: Record<EntityType, React.ComponentType<any>> = {
  customer: Users,
  animal: Package,
  employee: User,
  inventory: Archive,
  sample: FlaskConical,
  tank: Building2,
  equipment: Package,
};

export function UniversalSelector<T extends { id: string | number }>({
  entityType,
  value,
  onChange,
  multiple = false,
  placeholder = 'Select...',
  disabled = false,
  filters = {},
  displayField,
  renderOption,
  renderSelected,
  className,
  required = false,
  label,
  error,
  helperText,
  showRecent = true,
  showFavorites = true,
  maxHeight = 300,
  pageSize = 20,
  onSearch,
}: UniversalSelectorProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'all' | 'recent' | 'favorites'>('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  // Entity Icon
  const EntityIcon = ENTITY_ICONS[entityType];

  // Convert value to array for consistent handling
  const selectedValues = useMemo(() => {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }, [value]);

  const selectedIds = useMemo(() => {
    return selectedValues.map((v) => v.id);
  }, [selectedValues]);

  // Search query with debouncing
  const debouncedSearch = useMemo(
    () =>
      debounce((query: string) => {
        setSearchQuery(query);
        onSearch?.(query);
      }, 300),
    [onSearch]
  );

  // Fetch search results
  const { data, isLoading, error: searchError, fetchNextPage, hasNextPage } = useQuery({
    queryKey: ['universalSearch', entityType, searchQuery, filters, selectedTab],
    queryFn: async () => {
      return universalSearchApi.search(entityType, {
        q: searchQuery,
        skip: 0,
        limit: pageSize,
        filters,
        include_recent: selectedTab === 'recent',
        include_favorites: selectedTab === 'favorites',
      });
    },
    enabled: isOpen,
  });

  // Record selection mutation
  const recordSelectionMutation = useMutation({
    mutationFn: (entityId: string | number) => universalSearchApi.recordSelection(entityType, entityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['universalSearch', entityType] });
    },
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: ({ entityId, isFavorite }: { entityId: string | number; isFavorite: boolean }) =>
      universalSearchApi.toggleFavorite(entityType, entityId, isFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['universalSearch', entityType] });
    },
  });

  // Virtual list for performance
  const parentRef = useRef<HTMLDivElement>(null);
  const items = data?.results || [];
  
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60,
    overscan: 5,
  });

  // Handle selection
  const handleSelect = useCallback(
    (item: SearchResult) => {
      const newItem = {
        id: item.id,
        ...item.metadata,
        display_name: item.display_name,
        subtitle: item.subtitle,
      } as T;

      if (multiple) {
        const isSelected = selectedIds.includes(item.id);
        const newValues = isSelected
          ? selectedValues.filter((v) => v.id !== item.id)
          : [...selectedValues, newItem];
        onChange(newValues);
      } else {
        onChange(newItem);
        setIsOpen(false);
      }

      // Record selection
      recordSelectionMutation.mutate(item.id);
    },
    [multiple, selectedIds, selectedValues, onChange, recordSelectionMutation]
  );

  // Handle favorite toggle
  const handleToggleFavorite = useCallback(
    (e: React.MouseEvent, item: SearchResult) => {
      e.stopPropagation();
      toggleFavoriteMutation.mutate({
        entityId: item.id,
        isFavorite: !item.is_favorite,
      });
    },
    [toggleFavoriteMutation]
  );

  // Default render functions
  const defaultRenderOption = useCallback(
    (item: SearchResult) => (
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <EntityIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="font-medium text-gray-900 truncate">{item.display_name}</div>
            {item.subtitle && (
              <div className="text-sm text-gray-500 truncate">{item.subtitle}</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {item.last_selected && (
            <Clock className="h-3 w-3 text-gray-400" title="Recently used" />
          )}
          <button
            onClick={(e) => handleToggleFavorite(e, item)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <Star
              className={cn(
                'h-3 w-3',
                item.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
              )}
            />
          </button>
          {multiple && selectedIds.includes(item.id) && (
            <Check className="h-4 w-4 text-blue-600" />
          )}
        </div>
      </div>
    ),
    [EntityIcon, multiple, selectedIds, handleToggleFavorite]
  );

  const defaultRenderSelected = useCallback(
    (item: T) => {
      const displayName =
        typeof displayField === 'function'
          ? displayField(item)
          : displayField
          ? (item as any)[displayField]
          : (item as any).display_name || (item as any).name || 'Unknown';

      return (
        <div className="flex items-center gap-2">
          <EntityIcon className="h-4 w-4 text-gray-400" />
          <span>{displayName}</span>
        </div>
      );
    },
    [EntityIcon, displayField]
  );

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  return (
    <div className={cn('relative', className)} ref={containerRef}>
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Trigger */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'relative w-full bg-white border rounded-md px-3 py-2 text-left cursor-default',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
          'transition-colors duration-200',
          disabled && 'opacity-50 cursor-not-allowed bg-gray-50',
          error ? 'border-red-300' : 'border-gray-300',
          'hover:border-gray-400'
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 truncate">
            {selectedValues.length === 0 ? (
              <span className="text-gray-500">{placeholder}</span>
            ) : multiple ? (
              <div className="flex items-center gap-1">
                <span className="text-sm">
                  {selectedValues.length} {entityType}(s) selected
                </span>
              </div>
            ) : (
              (renderSelected || defaultRenderSelected)(selectedValues[0])
            )}
          </div>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-gray-400 transition-transform',
              isOpen && 'transform rotate-180'
            )}
          />
        </div>
      </button>

      {/* Error message */}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

      {/* Helper text */}
      {helperText && !error && <p className="mt-1 text-sm text-gray-500">{helperText}</p>}

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200">
          {/* Search input */}
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={`Search ${entityType}...`}
                onChange={(e) => debouncedSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Tabs */}
          {(showRecent || showFavorites) && (
            <div className="flex border-b">
              <button
                className={cn(
                  'flex-1 px-3 py-2 text-sm font-medium',
                  selectedTab === 'all'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                )}
                onClick={() => setSelectedTab('all')}
              >
                All
              </button>
              {showRecent && (
                <button
                  className={cn(
                    'flex-1 px-3 py-2 text-sm font-medium',
                    selectedTab === 'recent'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                  onClick={() => setSelectedTab('recent')}
                >
                  Recent
                </button>
              )}
              {showFavorites && (
                <button
                  className={cn(
                    'flex-1 px-3 py-2 text-sm font-medium',
                    selectedTab === 'favorites'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                  onClick={() => setSelectedTab('favorites')}
                >
                  Favorites
                </button>
              )}
            </div>
          )}

          {/* Results */}
          <div
            ref={parentRef}
            className="overflow-auto"
            style={{ maxHeight }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : searchError ? (
              <div className="flex items-center justify-center py-8 px-4">
                <div className="text-center">
                  <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Failed to load {entityType}s</p>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="flex items-center justify-center py-8 px-4">
                <p className="text-sm text-gray-500">
                  {searchQuery ? `No ${entityType}s found` : `No ${entityType}s available`}
                </p>
              </div>
            ) : (
              <div
                style={{
                  height: `${virtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {virtualizer.getVirtualItems().map((virtualItem) => {
                  const item = items[virtualItem.index];
                  return (
                    <div
                      key={virtualItem.key}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualItem.size}px`,
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                    >
                      <button
                        className={cn(
                          'w-full px-3 py-2 text-left hover:bg-gray-50',
                          'focus:outline-none focus:bg-gray-50',
                          selectedIds.includes(item.id) && 'bg-blue-50'
                        )}
                        onClick={() => handleSelect(item)}
                      >
                        {(renderOption || defaultRenderOption)(item)}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Load more */}
            {hasNextPage && (
              <button
                className="w-full py-2 text-sm text-blue-600 hover:bg-gray-50"
                onClick={() => fetchNextPage()}
              >
                Load more
              </button>
            )}
          </div>

          {/* Selected count for multiple */}
          {multiple && selectedValues.length > 0 && (
            <div className="border-t px-3 py-2 bg-gray-50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  {selectedValues.length} selected
                </span>
                <button
                  className="text-sm text-blue-600 hover:text-blue-700"
                  onClick={() => onChange([])}
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
