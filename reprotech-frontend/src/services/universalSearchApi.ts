import { api } from './api';

export type EntityType = 'customer' | 'animal' | 'employee' | 'inventory' | 'sample' | 'tank' | 'equipment';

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

export const universalSearchApi = {
  search: async (
    entityType: EntityType,
    params: {
      q?: string;
      skip?: number;
      limit?: number;
      filters?: Record<string, any>;
      include_recent?: boolean;
      include_favorites?: boolean;
    }
  ): Promise<SearchResponse> => {
    // Build query parameters
    const queryParams = new URLSearchParams();
    
    if (params.q) {
      queryParams.append('q', params.q);
    }
    if (params.skip !== undefined) {
      queryParams.append('skip', params.skip.toString());
    }
    if (params.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params.include_recent !== undefined) {
      queryParams.append('include_recent', params.include_recent.toString());
    }
    if (params.include_favorites !== undefined) {
      queryParams.append('include_favorites', params.include_favorites.toString());
    }
    if (params.filters) {
      queryParams.append('filters', JSON.stringify(params.filters));
    }

    const response = await api.get(`/v1/search/${entityType}?${queryParams.toString()}`);
    return response.data;
  },

  recordSelection: async (entityType: EntityType, entityId: string | number) => {
    const response = await api.post(`/v1/search/${entityType}/select`, {
      entity_id: entityId
    });
    return response.data;
  },

  toggleFavorite: async (
    entityType: EntityType,
    entityId: string | number,
    isFavorite: boolean
  ) => {
    const response = await api.post(`/v1/search/${entityType}/favorite`, {
      entity_id: entityId,
      is_favorite: isFavorite
    });
    return response.data;
  },

  getSuggestions: async (
    entityType: EntityType,
    context?: string,
    limit: number = 5
  ) => {
    const queryParams = new URLSearchParams();
    if (context) {
      queryParams.append('context', context);
    }
    queryParams.append('limit', limit.toString());

    const response = await api.get(`/v1/search/${entityType}/suggestions?${queryParams.toString()}`);
    return response.data;
  },
}; 
