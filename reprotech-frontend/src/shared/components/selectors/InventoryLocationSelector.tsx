import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X, MapPin, Warehouse, Building2 } from 'lucide-react';

interface InventoryLocation {
  id: string;
  name: string;
  locationCode: string;
  type: 'WAREHOUSE' | 'ROOM' | 'FRIDGE' | 'FREEZER' | 'CABINET' | 'SHELF' | 'ZONE';
  description: string;
  capacity?: number;
  currentStock?: number;
  temperature?: string;
  isActive: boolean;
  parentLocation?: string;
  address?: string;
  building?: string;
  floor?: string;
  section?: string;
}

interface InventoryLocationSelectorProps {
  onSelect: (location: InventoryLocation | null) => void;
  defaultValue?: InventoryLocation;
  label?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  typeFilter?: string;
  showOnlyActive?: boolean;
  excludeLocationId?: string;
}

const InventoryLocationSelector: React.FC<InventoryLocationSelectorProps> = ({
  onSelect,
  defaultValue,
  label = "Location",
  required = false,
  placeholder = "Search locations...",
  disabled = false,
  error,
  className = "",
  typeFilter,
  showOnlyActive = true,
  excludeLocationId
}) => {
  const [selectedLocation, setSelectedLocation] = useState<InventoryLocation | null>(defaultValue || null);
  const [searchTerm, setSearchTerm] = useState('');
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cache, setCache] = useState<Map<string, InventoryLocation[]>>(new Map());
  
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Mock location data - replace with actual API call
  const fetchLocations = async (query: string): Promise<InventoryLocation[]> => {
    // Check cache first
    const cacheKey = `${query}-${typeFilter}-${showOnlyActive}-${excludeLocationId}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey)!;
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const mockLocations: InventoryLocation[] = [
      { id: '1', name: 'Main Warehouse', locationCode: 'WH-001', type: 'WAREHOUSE', description: 'Primary inventory storage facility', capacity: 1000, currentStock: 750, isActive: true, address: 'Building A, Reprotech Campus', building: 'Building A', floor: 'Ground Floor' },
      { id: '2', name: 'Lab Storage Room', locationCode: 'RM-LAB-001', type: 'ROOM', description: 'Laboratory materials storage', capacity: 200, currentStock: 145, isActive: true, parentLocation: 'Main Laboratory', building: 'Building B', floor: '1st Floor', section: 'Lab Area' },
      { id: '3', name: 'Cold Storage Fridge A1', locationCode: 'FR-A1', type: 'FRIDGE', description: 'Temperature-controlled storage for reagents', capacity: 50, currentStock: 35, temperature: '2-8°C', isActive: true, parentLocation: 'Lab Storage Room', building: 'Building B', section: 'Cold Storage' },
      { id: '4', name: 'Ultra-Low Freezer B2', locationCode: 'FZ-B2', type: 'FREEZER', description: 'Ultra-low temperature storage for samples', capacity: 30, currentStock: 22, temperature: '-80°C', isActive: true, parentLocation: 'Lab Storage Room', building: 'Building B', section: 'Cold Storage' },
      { id: '5', name: 'Chemical Safety Cabinet', locationCode: 'CB-CHEM-001', type: 'CABINET', description: 'Secure storage for hazardous chemicals', capacity: 25, currentStock: 18, isActive: true, parentLocation: 'Lab Storage Room', building: 'Building B', section: 'Chemical Storage' },
      { id: '6', name: 'Medical Supplies Cabinet', locationCode: 'CB-MED-001', type: 'CABINET', description: 'Storage for medical equipment and supplies', capacity: 40, currentStock: 28, isActive: true, parentLocation: 'Clinical Area', building: 'Building C', section: 'Medical Storage' },
      { id: '7', name: 'Shipping Zone A', locationCode: 'ZN-SHIP-A', type: 'ZONE', description: 'Outbound shipping area', capacity: 100, currentStock: 15, isActive: true, parentLocation: 'Main Warehouse', building: 'Building A', section: 'Shipping Dock' },
      { id: '8', name: 'Receiving Zone B', locationCode: 'ZN-REC-B', type: 'ZONE', description: 'Inbound receiving area', capacity: 100, currentStock: 8, isActive: true, parentLocation: 'Main Warehouse', building: 'Building A', section: 'Receiving Dock' },
      { id: '9', name: 'Archive Storage Shelf 1', locationCode: 'SH-ARC-001', type: 'SHELF', description: 'Long-term storage for archived materials', capacity: 80, currentStock: 65, isActive: true, parentLocation: 'Archive Room', building: 'Building D', floor: 'Basement' },
      { id: '10', name: 'Quality Control Room', locationCode: 'RM-QC-001', type: 'ROOM', description: 'QC testing materials storage', capacity: 60, currentStock: 42, isActive: true, parentLocation: 'Quality Lab', building: 'Building B', floor: '2nd Floor' },
      { id: '11', name: 'Biobank LN2 Storage', locationCode: 'FR-LN2-001', type: 'FREEZER', description: 'Liquid nitrogen sample storage', capacity: 500, currentStock: 387, temperature: '-196°C', isActive: true, parentLocation: 'Biobank Facility', building: 'Building E', section: 'Cryogenic Storage' },
      { id: '12', name: 'Maintenance Storage', locationCode: 'RM-MAINT-001', type: 'ROOM', description: 'Maintenance tools and spare parts', capacity: 120, currentStock: 89, isActive: false, building: 'Building F', floor: 'Ground Floor', section: 'Maintenance Area' }
    ];

    let filtered = mockLocations;

    // Apply filters
    if (typeFilter) {
      filtered = filtered.filter(location => location.type === typeFilter);
    }
    if (showOnlyActive) {
      filtered = filtered.filter(location => location.isActive);
    }
    if (excludeLocationId) {
      filtered = filtered.filter(location => location.id !== excludeLocationId);
    }

    // Apply search query
    if (query.length > 0) {
      filtered = filtered.filter(location =>
        location.name.toLowerCase().includes(query.toLowerCase()) ||
        location.locationCode.toLowerCase().includes(query.toLowerCase()) ||
        location.description.toLowerCase().includes(query.toLowerCase()) ||
        location.building?.toLowerCase().includes(query.toLowerCase()) ||
        location.section?.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Cache the results
    setCache(prev => new Map(prev).set(cacheKey, filtered));
    
    return filtered;
  };

  const debouncedSearch = (query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await fetchLocations(query);
        setLocations(results);
      } catch (error) {
        console.error('Error fetching locations:', error);
        setLocations([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, typeFilter, showOnlyActive, excludeLocationId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLocationSelect = (location: InventoryLocation) => {
    setSelectedLocation(location);
    setIsOpen(false);
    setSearchTerm('');
    onSelect(location);
  };

  const handleClear = () => {
    setSelectedLocation(null);
    setSearchTerm('');
    onSelect(null);
  };

  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true);
      debouncedSearch(searchTerm);
    }
  };

  const getLocationIcon = (type: string) => {
    switch (type) {
      case 'WAREHOUSE': return Warehouse;
      case 'ROOM': return Building2;
      case 'FRIDGE':
      case 'FREEZER': return Building2;
      case 'CABINET':
      case 'SHELF': return Building2;
      case 'ZONE': return MapPin;
      default: return MapPin;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'WAREHOUSE': return 'text-blue-600 bg-blue-100';
      case 'ROOM': return 'text-green-600 bg-green-100';
      case 'FRIDGE': return 'text-cyan-600 bg-cyan-100';
      case 'FREEZER': return 'text-indigo-600 bg-indigo-100';
      case 'CABINET': return 'text-purple-600 bg-purple-100';
      case 'SHELF': return 'text-orange-600 bg-orange-100';
      case 'ZONE': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCapacityStatus = (location: InventoryLocation) => {
    if (!location.capacity || !location.currentStock) return null;
    const percentage = (location.currentStock / location.capacity) * 100;
    if (percentage >= 90) return { status: 'near-full', color: 'text-red-600' };
    if (percentage >= 70) return { status: 'high', color: 'text-yellow-600' };
    return { status: 'normal', color: 'text-green-600' };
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
          {selectedLocation ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <div>
                  <div className="font-medium text-gray-900">
                    {selectedLocation.name} ({selectedLocation.locationCode})
                  </div>
                  <div className="text-sm text-gray-500">
                    {selectedLocation.building} - {selectedLocation.type}
                    {selectedLocation.temperature && ` • ${selectedLocation.temperature}`}
                  </div>
                </div>
              </div>
              {selectedLocation.capacity && selectedLocation.currentStock && (
                <div className="text-right">
                  <div className="text-sm text-gray-900">
                    {selectedLocation.currentStock}/{selectedLocation.capacity}
                  </div>
                  <div className={`text-xs ${getCapacityStatus(selectedLocation)?.color || 'text-gray-500'}`}>
                    {Math.round((selectedLocation.currentStock / selectedLocation.capacity) * 100)}% full
                  </div>
                </div>
              )}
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
            ) : locations.length > 0 ? (
              locations.map((location) => {
                const LocationIcon = getLocationIcon(location.type);
                const capacityStatus = getCapacityStatus(location);
                
                return (
                  <div
                    key={location.id}
                    onClick={() => handleLocationSelect(location)}
                    className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <LocationIcon className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900">
                            {location.name} ({location.locationCode})
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <span>{location.building}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${getTypeColor(location.type)}`}>
                              {location.type}
                            </span>
                            {location.temperature && (
                              <span className="text-blue-600">{location.temperature}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      {location.capacity && location.currentStock && (
                        <div className="text-right">
                          <div className="text-sm text-gray-900">
                            {location.currentStock}/{location.capacity}
                          </div>
                          <div className={`text-xs ${capacityStatus?.color || 'text-gray-500'}`}>
                            {Math.round((location.currentStock / location.capacity) * 100)}% full
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : searchTerm.length > 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No locations found matching "{searchTerm}"
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                Start typing to search locations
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

export default InventoryLocationSelector; 
