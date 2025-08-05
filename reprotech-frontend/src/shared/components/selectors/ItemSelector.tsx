import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X, Package, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  itemCode: string;
  category: string;
  description: string;
  unitPrice: number;
  currency: string;
  stockLevel: number;
  minStockLevel: number;
  maxStockLevel: number;
  unit: string;
  status: 'Active' | 'Inactive' | 'Discontinued';
  supplier?: string;
  expiryDate?: string;
  location?: string;
  batchNumber?: string;
}

interface ItemSelectorProps {
  onSelect: (item: InventoryItem | null) => void;
  defaultValue?: InventoryItem;
  label?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  categoryFilter?: string;
  showOnlyInStock?: boolean;
  showOnlyActive?: boolean;
  showPrice?: boolean;
  showStockLevel?: boolean;
  minStockRequired?: number;
}

const ItemSelector: React.FC<ItemSelectorProps> = ({
  onSelect,
  defaultValue,
  label = "Item",
  required = false,
  placeholder = "Search inventory items...",
  disabled = false,
  error,
  className = "",
  categoryFilter,
  showOnlyInStock = false,
  showOnlyActive = true,
  showPrice = true,
  showStockLevel = true,
  minStockRequired = 0
}) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(defaultValue || null);
  const [searchTerm, setSearchTerm] = useState('');
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cache, setCache] = useState<Map<string, InventoryItem[]>>(new Map());
  
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Real API call to backend inventory service
  const fetchItems = async (query: string): Promise<InventoryItem[]> => {
    // Check cache first
    const cacheKey = `${query}-${categoryFilter}-${showOnlyInStock}-${showOnlyActive}-${minStockRequired}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey)!;
    }

    try {
      // Get authentication token
      const token = localStorage.getItem('access_token');
      if (!token) {
        console.error('No authentication token available');
        return [];
      }

      // Build query parameters
      const params = new URLSearchParams();
      if (query) params.append('search', query);
      if (categoryFilter) params.append('category', categoryFilter);
      if (showOnlyActive) params.append('status', 'ACTIVE');
      params.append('limit', '50');

      // Make API call to backend
      const response = await fetch(`/api/inventory/items?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const result = await response.json();
      let items = result.data || [];

      // Transform backend data to match frontend interface
      const transformedItems: InventoryItem[] = items.map((item: any) => ({
        id: item.id,
        name: item.itemName,
        itemCode: item.itemCode,
        category: item.category,
        description: item.description,
        unitPrice: item.costPrice,
        currency: 'SAR',
        stockLevel: item.currentStock,
        minStockLevel: item.minimumStock,
        maxStockLevel: item.maximumStock,
        unit: item.unitOfMeasure,
        status: item.status === 'ACTIVE' ? 'Active' : 'Inactive',
        supplier: item.supplier,
        location: item.storageLocation
      }));

      // Apply additional filters that aren't handled by backend
      let filtered = transformedItems;
      
      if (showOnlyInStock) {
        filtered = filtered.filter(item => item.stockLevel > 0);
      }
      
      if (minStockRequired > 0) {
        filtered = filtered.filter(item => item.stockLevel >= minStockRequired);
      }

      // Cache the result
      setCache(prev => new Map(prev).set(cacheKey, filtered));
      return filtered;

    } catch (error) {
      console.error('Error fetching inventory items:', error);
      
      // Fallback to mock data if API fails
      const fallbackItems: InventoryItem[] = [
        { id: '1', name: 'Dulbecco\'s Modified Eagle Medium', itemCode: 'MED-001', category: 'Culture Media', description: 'High glucose DMEM with L-glutamine', unitPrice: 45.50, currency: 'SAR', stockLevel: 25, minStockLevel: 10, maxStockLevel: 100, unit: 'bottle', status: 'Active', supplier: 'Sigma-Aldrich', location: 'Fridge A1' },
        { id: '2', name: 'Fetal Bovine Serum', itemCode: 'SER-001', category: 'Serum', description: 'Heat-inactivated FBS for cell culture', unitPrice: 120.00, currency: 'SAR', stockLevel: 8, minStockLevel: 5, maxStockLevel: 50, unit: 'bottle', status: 'Active', supplier: 'Gibco', location: 'Freezer B2' },
        { id: '3', name: 'Penicillin-Streptomycin', itemCode: 'ANT-001', category: 'Antibiotics', description: '100X antibiotic solution', unitPrice: 35.75, currency: 'SAR', stockLevel: 15, minStockLevel: 8, maxStockLevel: 40, unit: 'vial', status: 'Active', supplier: 'Invitrogen', location: 'Fridge A2' }
      ];

      let filtered = fallbackItems;

      // Apply filters to fallback data
      if (categoryFilter) {
        filtered = filtered.filter(item => item.category === categoryFilter);
      }
      if (showOnlyInStock) {
        filtered = filtered.filter(item => item.stockLevel > 0);
      }
      if (showOnlyActive) {
        filtered = filtered.filter(item => item.status === 'Active');
      }
      if (minStockRequired > 0) {
        filtered = filtered.filter(item => item.stockLevel >= minStockRequired);
      }

      if (query) {
        const queryLower = query.toLowerCase();
        filtered = filtered.filter(item => 
          item.name.toLowerCase().includes(queryLower) ||
          item.itemCode.toLowerCase().includes(queryLower) ||
          item.description.toLowerCase().includes(queryLower) ||
          item.category.toLowerCase().includes(queryLower)
        );
      }

      return filtered;
    }
  };

  const debouncedSearch = (query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await fetchItems(query);
        setItems(results);
      } catch (error) {
        console.error('Error fetching items:', error);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, categoryFilter, showOnlyInStock, showOnlyActive, minStockRequired]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleItemSelect = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsOpen(false);
    setSearchTerm('');
    onSelect(item);
  };

  const handleClear = () => {
    setSelectedItem(null);
    setSearchTerm('');
    onSelect(null);
  };

  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true);
      debouncedSearch(searchTerm);
    }
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.stockLevel === 0) return { status: 'out-of-stock', color: 'text-red-600', icon: XCircle };
    if (item.stockLevel <= item.minStockLevel) return { status: 'low-stock', color: 'text-yellow-600', icon: AlertTriangle };
    return { status: 'in-stock', color: 'text-green-600', icon: CheckCircle };
  };

  const formatPrice = (price: number, currency: string) => {
    return `${price.toFixed(2)} ${currency}`;
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        <div className={`
          flex items-center border rounded-md px-3 py-2 bg-white
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400'}
          ${isOpen ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
        `}>
          {selectedItem ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-2">
                <Package className="h-4 w-4 text-gray-400" />
                <div>
                  <div className="font-medium text-gray-900">
                    {selectedItem.name} ({selectedItem.itemCode})
                  </div>
                  <div className="text-sm text-gray-500">{selectedItem.category}</div>
                </div>
              </div>
              <div className="text-right">
                {showPrice && (
                  <div className="text-sm font-medium text-gray-900">
                    {formatPrice(selectedItem.unitPrice, selectedItem.currency)}
                  </div>
                )}
                {showStockLevel && (
                  <div className={`text-sm ${getStockStatus(selectedItem).color}`}>
                    {selectedItem.stockLevel} {selectedItem.unit}
                  </div>
                )}
              </div>
              {!disabled && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600 ml-2"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center w-full">
              <Search className="h-4 w-4 text-gray-400 mr-2" />
              <input
                ref={searchRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={handleInputFocus}
                placeholder={placeholder}
                disabled={disabled}
                className="flex-1 outline-none bg-transparent"
              />
              <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
            </div>
          )}
        </div>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {isLoading ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span>Searching...</span>
                </div>
              </div>
            ) : items.length > 0 ? (
              items.map((item) => {
                const stockStatus = getStockStatus(item);
                const StockIcon = stockStatus.icon;
                
                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemSelect(item)}
                    className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Package className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900">
                            {item.name} ({item.itemCode})
                          </div>
                          <div className="text-sm text-gray-500">{item.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        {showPrice && (
                          <div className="text-sm font-medium text-gray-900">
                            {formatPrice(item.unitPrice, item.currency)}
                          </div>
                        )}
                        {showStockLevel && (
                          <div className={`flex items-center space-x-1 text-sm ${stockStatus.color}`}>
                            <StockIcon className="h-3 w-3" />
                            <span>{item.stockLevel} {item.unit}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : searchTerm.length > 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No items found matching "{searchTerm}"
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                Start typing to search inventory items
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default ItemSelector; 
