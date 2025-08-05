// StorageVisualizerMap.tsx - Interactive Storage Location Viewer
// Phase 3: Visual Storage Layout System

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Filter, 
  MapPin, 
  Eye, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Grid3x3,
  Package,
  Layers,
  AlertCircle,
  CheckCircle2,
  Clock,
  Snowflake,
  Thermometer,
  Users,
  Calendar,
  FileText,
  Download,
  Printer,
  RefreshCw,
  Maximize2,
  Minimize2,
  Info,
  Settings
} from 'lucide-react';

import { 
  StorageLayout, 
  StoragePosition, 
  StorageCanister, 
  StorageGoblet,
  FreezingUnit,
  StorageOccupancy
} from '../types/biobankTypes';

import { storageLayoutService } from '../services/storageLayoutService';
import { biobankIntegrationService } from '../../inventory/services/biobankIntegrationService';

interface StorageVisualizerMapProps {
  layout: StorageLayout;
  onSampleClick?: (sample: FreezingUnit) => void;
  onPositionClick?: (position: StoragePosition) => void;
  viewMode?: 'overview' | 'detailed' | 'audit';
  highlightedSamples?: string[];
  showOccupancyOnly?: boolean;
}

interface SampleLocation {
  unit: FreezingUnit;
  position: StoragePosition;
  canister: number;
  goblet: number;
  unitIndex: number;
}

export const StorageVisualizerMap: React.FC<StorageVisualizerMapProps> = ({
  layout,
  onSampleClick,
  onPositionClick,
  viewMode = 'overview',
  highlightedSamples = [],
  showOccupancyOnly = false
}) => {
  // ===== STATE MANAGEMENT =====
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [samples, setSamples] = useState<SampleLocation[]>([]);
  const [occupancyData, setOccupancyData] = useState<StorageOccupancy | null>(null);
  
  // Visual controls
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showTemperature, setShowTemperature] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Selection and filtering
  const [selectedCanister, setSelectedCanister] = useState<number | null>(null);
  const [selectedGoblet, setSelectedGoblet] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<FreezingUnit | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    sampleType: '',
    species: '',
    status: '',
    qualityRange: [0, 10],
    dateRange: { start: '', end: '' }
  });

  // Reference for container
  const containerRef = useRef<HTMLDivElement>(null);

  // ===== LIFECYCLE HOOKS =====
  useEffect(() => {
    loadStorageData();
  }, [layout.id]);

  useEffect(() => {
    if (searchTerm) {
      searchSamples();
    }
  }, [searchTerm, samples]);

  // ===== DATA MANAGEMENT =====
  const loadStorageData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load storage occupancy data
      const occupancy = await storageLayoutService.getStorageOccupancy(layout.id);
      setOccupancyData(occupancy);

      // Load sample locations
      const sampleLocations = await biobankIntegrationService.getSampleLocationsByLayout(layout.id);
      setSamples(sampleLocations);

    } catch (error) {
      console.error('Error loading storage data:', error);
      setError('Failed to load storage data');
    } finally {
      setLoading(false);
    }
  };

  const searchSamples = () => {
    if (!searchTerm.trim()) return;

    const matchingSamples = samples.filter(sample => 
      sample.unit.unitId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.unit.sampleId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.unit.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.unit.sampleType.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Highlight matching samples
    if (matchingSamples.length > 0) {
      const firstMatch = matchingSamples[0];
      setSelectedCanister(firstMatch.canister);
      setSelectedGoblet(firstMatch.goblet);
    }
  };

  // ===== VISUAL HELPERS =====
  const getOccupancyColor = (occupancyPercentage: number) => {
    if (occupancyPercentage >= 90) return 'bg-red-500';
    if (occupancyPercentage >= 70) return 'bg-yellow-500';
    if (occupancyPercentage >= 50) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getUnitStatusColor = (unit: FreezingUnit) => {
    if (highlightedSamples.includes(unit.unitId)) return 'bg-purple-500';
    if (unit.status === 'frozen') return 'bg-blue-500';
    if (unit.status === 'thawed') return 'bg-orange-500';
    if (unit.status === 'used') return 'bg-gray-500';
    return 'bg-green-500';
  };

  const getSampleAtPosition = (canister: number, goblet: number, unitIndex: number): SampleLocation | null => {
    return samples.find(s => 
      s.canister === canister && 
      s.goblet === goblet && 
      s.unitIndex === unitIndex
    ) || null;
  };

  const getGobletOccupancy = (canister: number, goblet: number): number => {
    const gobletSamples = samples.filter(s => s.canister === canister && s.goblet === goblet);
    return (gobletSamples.length / layout.capacityPerLevel.unitsPerGoblet) * 100;
  };

  // ===== RENDER FUNCTIONS =====
  const renderControls = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          Storage Map: {layout.layoutName}
        </h3>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            onClick={() => window.print()}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            onClick={loadStorageData}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search samples..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Sample Type Filter */}
        <select
          value={filters.sampleType}
          onChange={(e) => setFilters(prev => ({ ...prev, sampleType: e.target.value }))}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Sample Types</option>
          <option value="semen">Semen</option>
          <option value="embryo">Embryo</option>
          <option value="oocyte">Oocyte</option>
          <option value="fibroblast">Fibroblast</option>
          <option value="blood">Blood</option>
          <option value="dna">DNA</option>
        </select>

        {/* Species Filter */}
        <select
          value={filters.species}
          onChange={(e) => setFilters(prev => ({ ...prev, species: e.target.value }))}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Species</option>
          <option value="bovine">Bovine</option>
          <option value="equine">Equine</option>
          <option value="ovine">Ovine</option>
          <option value="caprine">Caprine</option>
          <option value="camel">Camel</option>
        </select>

        {/* Status Filter */}
        <select
          value={filters.status}
          onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Status</option>
          <option value="frozen">Frozen</option>
          <option value="reserved">Reserved</option>
          <option value="thawed">Thawed</option>
          <option value="used">Used</option>
        </select>
      </div>

      {/* Visual Controls */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center space-x-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show Grid</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => setShowLabels(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show Labels</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showTemperature}
              onChange={(e) => setShowTemperature(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show Temperature</span>
          </label>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.1))}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-sm text-gray-600 min-w-[60px] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.1))}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderStorageMap = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="overflow-auto" ref={containerRef}>
        <div 
          className="relative"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}
        >
          {/* Tank Container */}
          <div className={`border-2 border-gray-300 rounded-lg p-4 min-w-max ${showGrid ? 'bg-gray-50' : 'bg-white'}`}>
            {/* Tank Header */}
            <div className="text-center mb-4">
              <h4 className="font-medium text-gray-900 flex items-center justify-center">
                <Snowflake className="h-4 w-4 mr-2" />
                {layout.tankId}
              </h4>
              <p className="text-sm text-gray-600">{layout.facilityLocation}</p>
              {showTemperature && (
                <div className="flex items-center justify-center mt-2">
                  <Thermometer className="h-4 w-4 mr-1 text-blue-600" />
                  <span className="text-sm text-blue-600">-196°C</span>
                </div>
              )}
            </div>

            {/* Canisters Grid */}
            <div 
              className="grid gap-3"
              style={{ 
                gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(layout.capacityPerLevel.canistersPerTank))}, 1fr)` 
              }}
            >
              {Array.from({ length: layout.capacityPerLevel.canistersPerTank }, (_, canisterIndex) => (
                <div
                  key={canisterIndex}
                  onClick={() => setSelectedCanister(canisterIndex)}
                  className={`border-2 rounded-lg p-2 cursor-pointer transition-all ${
                    selectedCanister === canisterIndex
                      ? 'border-blue-500 bg-blue-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  {/* Canister Header */}
                  {showLabels && (
                    <div className="text-xs text-center mb-2 font-medium text-gray-700">
                      Canister {canisterIndex + 1}
                    </div>
                  )}
                  
                  {/* Goblets Grid */}
                  <div 
                    className="grid gap-1"
                    style={{ 
                      gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(layout.capacityPerLevel.gobletsPerCanister))}, 1fr)` 
                    }}
                  >
                    {Array.from({ length: layout.capacityPerLevel.gobletsPerCanister }, (_, gobletIndex) => {
                      const occupancy = getGobletOccupancy(canisterIndex, gobletIndex);
                      const isSelected = selectedCanister === canisterIndex && selectedGoblet === gobletIndex;
                      
                      return (
                        <div
                          key={gobletIndex}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedGoblet(gobletIndex);
                          }}
                          className={`w-8 h-8 rounded border-2 cursor-pointer transition-all flex items-center justify-center ${
                            isSelected
                              ? 'border-green-600 bg-green-100 shadow-lg'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                          style={{
                            backgroundColor: isSelected ? '' : `${getOccupancyColor(occupancy).replace('bg-', '')}`
                          }}
                          title={`Goblet ${gobletIndex + 1}\nOccupancy: ${occupancy.toFixed(1)}%\nCapacity: ${layout.capacityPerLevel.unitsPerGoblet} units`}
                        >
                          {showLabels && (
                            <span className="text-xs font-medium text-white">
                              {gobletIndex + 1}
                            </span>
                          )}
                          {occupancy > 0 && (
                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full"></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSampleDetails = () => {
    if (selectedCanister === null || selectedGoblet === null) return null;

    const gobletSamples = samples.filter(s => 
      s.canister === selectedCanister && s.goblet === selectedGoblet
    );

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 mt-4">
        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
          <Package className="h-4 w-4 mr-2" />
          Canister {selectedCanister + 1} - Goblet {selectedGoblet + 1}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <div className="text-sm text-gray-600">Capacity</div>
            <div className="font-medium">{layout.capacityPerLevel.unitsPerGoblet} units</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Current Occupancy</div>
            <div className="font-medium">
              {gobletSamples.length} / {layout.capacityPerLevel.unitsPerGoblet} 
              <span className="text-gray-500 ml-1">
                ({((gobletSamples.length / layout.capacityPerLevel.unitsPerGoblet) * 100).toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        {gobletSamples.length > 0 ? (
          <div className="space-y-2">
            <h5 className="font-medium text-gray-900">Stored Samples</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {gobletSamples.map((sample, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setSelectedUnit(sample.unit);
                    if (onSampleClick) onSampleClick(sample.unit);
                  }}
                  className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{sample.unit.unitId}</div>
                      <div className="text-xs text-gray-600">
                        {sample.unit.sampleType} - {sample.unit.species}
                      </div>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${getUnitStatusColor(sample.unit)}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Package className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>No samples stored in this goblet</p>
          </div>
        )}
      </div>
    );
  };

  const renderLegend = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mt-4">
      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
        <Info className="h-4 w-4 mr-2" />
        Legend
      </h4>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="w-6 h-6 bg-green-500 rounded mx-auto mb-1"></div>
          <div className="text-xs text-gray-600">Available</div>
          <div className="text-xs text-gray-500">{'<'}50%</div>
        </div>
        <div className="text-center">
          <div className="w-6 h-6 bg-blue-500 rounded mx-auto mb-1"></div>
          <div className="text-xs text-gray-600">Moderate</div>
          <div className="text-xs text-gray-500">50-70%</div>
        </div>
        <div className="text-center">
          <div className="w-6 h-6 bg-yellow-500 rounded mx-auto mb-1"></div>
          <div className="text-xs text-gray-600">High</div>
          <div className="text-xs text-gray-500">70-90%</div>
        </div>
        <div className="text-center">
          <div className="w-6 h-6 bg-red-500 rounded mx-auto mb-1"></div>
          <div className="text-xs text-gray-600">Critical</div>
          <div className="text-xs text-gray-500">{'>'}90%</div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin text-gray-600" />
        <span className="ml-2 text-gray-600">Loading storage map...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Storage Map</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={loadStorageData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${isFullscreen ? 'fixed inset-0 bg-white z-50 p-4 overflow-auto' : ''}`}>
      {renderControls()}
      {renderStorageMap()}
      {renderSampleDetails()}
      {renderLegend()}
    </div>
  );
}; 