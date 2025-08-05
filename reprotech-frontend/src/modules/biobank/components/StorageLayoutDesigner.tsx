// StorageLayoutDesigner.tsx - Visual Hierarchical Storage Management
// Phase 3: Visual Storage Layout System

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Minus, 
  Save, 
  Download, 
  Upload, 
  Grid3x3, 
  Layers, 
  Package,
  Settings,
  Eye,
  EyeOff,
  RotateCcw,
  Copy,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Info,
  MapPin,
  Snowflake,
  Edit3,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

import { 
  StorageLayout, 
  StorageLayoutFormData,
  StorageConfiguration,
  StorageGoblet,
  StorageCanister,
  StoragePosition
} from '../types/biobankTypes';

import { storageLayoutService } from '../services/storageLayoutService';

interface StorageLayoutDesignerProps {
  isOpen: boolean;
  onClose: () => void;
  onLayoutSaved?: (layout: StorageLayout) => void;
  editingLayout?: StorageLayout | null;
}

export const StorageLayoutDesigner: React.FC<StorageLayoutDesignerProps> = ({
  isOpen,
  onClose,
  onLayoutSaved,
  editingLayout
}) => {
  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState<'builder' | 'preview' | 'settings'>('builder');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Layout configuration state
  const [layoutConfig, setLayoutConfig] = useState<StorageLayoutFormData>({
    layoutName: '',
    tankId: '',
    facilityLocation: '',
    tankType: 'LN2',
    canistersPerTank: 6,
    gobletsPerCanister: 8,
    unitsPerGoblet: 100,
    allowMixedSampleTypes: false,
    visualStyle: '2D'
  });

  // Visual state
  const [selectedCanister, setSelectedCanister] = useState<number | null>(null);
  const [selectedGoblet, setSelectedGoblet] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  // Preview data
  const [previewLayout, setPreviewLayout] = useState<StorageLayout | null>(null);

  // ===== LIFECYCLE HOOKS =====
  useEffect(() => {
    if (isOpen) {
      if (editingLayout) {
        loadEditingLayout();
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingLayout]);

  useEffect(() => {
    generatePreviewLayout();
  }, [layoutConfig]);

  // ===== DATA MANAGEMENT =====
  const loadEditingLayout = () => {
    if (editingLayout) {
      setLayoutConfig({
        layoutName: editingLayout.layoutName,
        tankId: editingLayout.tankId,
        facilityLocation: editingLayout.facilityLocation,
        tankType: editingLayout.configuration.tankType,
        canistersPerTank: editingLayout.capacityPerLevel.canistersPerTank,
        gobletsPerCanister: editingLayout.capacityPerLevel.gobletsPerCanister,
        unitsPerGoblet: editingLayout.capacityPerLevel.unitsPerGoblet,
        allowMixedSampleTypes: editingLayout.configuration.rules.allowMixedSampleTypes,
        visualStyle: editingLayout.visualMap.visualStyle
      });
    }
  };

  const resetForm = () => {
    setLayoutConfig({
      layoutName: '',
      tankId: `TANK-${Date.now()}`,
      facilityLocation: '',
      tankType: 'LN2',
      canistersPerTank: 6,
      gobletsPerCanister: 8,
      unitsPerGoblet: 100,
      allowMixedSampleTypes: false,
      visualStyle: '2D'
    });
    setSelectedCanister(null);
    setSelectedGoblet(null);
    setError(null);
    setSuccess(null);
  };

  const generatePreviewLayout = useCallback(async () => {
    try {
      const preview = await storageLayoutService.createStorageLayout(layoutConfig);
      setPreviewLayout(preview);
    } catch (error) {
      console.error('Error generating preview:', error);
    }
  }, [layoutConfig]);

  // ===== FORM HANDLERS =====
  const handleConfigChange = (field: keyof StorageLayoutFormData, value: any) => {
    setLayoutConfig(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleSaveLayout = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!layoutConfig.layoutName) {
        setError('Please provide a layout name');
        return;
      }

      if (!layoutConfig.facilityLocation) {
        setError('Please specify facility location');
        return;
      }

      let savedLayout: StorageLayout;
      
      if (editingLayout) {
        savedLayout = await storageLayoutService.updateStorageLayout(
          editingLayout.id, 
          layoutConfig
        );
      } else {
        savedLayout = await storageLayoutService.createStorageLayout(layoutConfig);
      }

      setSuccess(`Layout "${savedLayout.layoutName}" saved successfully!`);
      
      if (onLayoutSaved) {
        onLayoutSaved(savedLayout);
      }

      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (error) {
      console.error('Error saving layout:', error);
      setError('Failed to save layout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ===== VISUAL BUILDERS =====
  const renderTankBuilder = () => (
    <div className="space-y-6">
      {/* Tank Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Snowflake className="h-4 w-4 mr-2" />
          Tank Configuration
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Layout Name *
            </label>
            <input
              type="text"
              value={layoutConfig.layoutName}
              onChange={(e) => handleConfigChange('layoutName', e.target.value)}
              placeholder="e.g., Main Lab Tank A Layout"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tank ID *
            </label>
            <input
              type="text"
              value={layoutConfig.tankId}
              onChange={(e) => handleConfigChange('tankId', e.target.value)}
              placeholder="e.g., LN2-001"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Facility Location *
            </label>
            <input
              type="text"
              value={layoutConfig.facilityLocation}
              onChange={(e) => handleConfigChange('facilityLocation', e.target.value)}
              placeholder="e.g., Main Laboratory - Section A"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tank Type
            </label>
            <select
              value={layoutConfig.tankType}
              onChange={(e) => handleConfigChange('tankType', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="LN2">Liquid Nitrogen (LN2)</option>
              <option value="mechanical_freezer">Mechanical Freezer</option>
              <option value="refrigerator">Refrigerator</option>
            </select>
          </div>
        </div>
      </div>

      {/* Capacity Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Layers className="h-4 w-4 mr-2" />
          Capacity Configuration
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Canisters per Tank
            </label>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleConfigChange('canistersPerTank', Math.max(1, layoutConfig.canistersPerTank - 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min="1"
                max="20"
                value={layoutConfig.canistersPerTank}
                onChange={(e) => handleConfigChange('canistersPerTank', parseInt(e.target.value) || 1)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={() => handleConfigChange('canistersPerTank', Math.min(20, layoutConfig.canistersPerTank + 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Goblets per Canister
            </label>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleConfigChange('gobletsPerCanister', Math.max(1, layoutConfig.gobletsPerCanister - 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min="1"
                max="20"
                value={layoutConfig.gobletsPerCanister}
                onChange={(e) => handleConfigChange('gobletsPerCanister', parseInt(e.target.value) || 1)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={() => handleConfigChange('gobletsPerCanister', Math.min(20, layoutConfig.gobletsPerCanister + 1))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Units per Goblet
            </label>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleConfigChange('unitsPerGoblet', Math.max(1, layoutConfig.unitsPerGoblet - 10))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min="1"
                max="500"
                step="10"
                value={layoutConfig.unitsPerGoblet}
                onChange={(e) => handleConfigChange('unitsPerGoblet', parseInt(e.target.value) || 1)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={() => handleConfigChange('unitsPerGoblet', Math.min(500, layoutConfig.unitsPerGoblet + 10))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Total Capacity Display */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h5 className="font-medium text-blue-900 mb-2">Calculated Capacity</h5>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-blue-700">Total Capacity:</span>
              <span className="ml-2 font-medium">
                {(layoutConfig.canistersPerTank * layoutConfig.gobletsPerCanister * layoutConfig.unitsPerGoblet).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-blue-700">Canisters:</span>
              <span className="ml-2 font-medium">{layoutConfig.canistersPerTank}</span>
            </div>
            <div>
              <span className="text-blue-700">Goblets:</span>
              <span className="ml-2 font-medium">{layoutConfig.canistersPerTank * layoutConfig.gobletsPerCanister}</span>
            </div>
            <div>
              <span className="text-blue-700">Positions:</span>
              <span className="ml-2 font-medium">
                {(layoutConfig.canistersPerTank * layoutConfig.gobletsPerCanister * layoutConfig.unitsPerGoblet).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Options */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Settings className="h-4 w-4 mr-2" />
          Layout Settings
        </h4>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={layoutConfig.allowMixedSampleTypes}
                onChange={(e) => handleConfigChange('allowMixedSampleTypes', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Allow mixed sample types in same goblet</span>
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Visual Style
            </label>
            <div className="flex space-x-3">
              {['2D', '3D', 'schematic'].map((style) => (
                <button
                  key={style}
                  onClick={() => handleConfigChange('visualStyle', style)}
                  className={`px-4 py-2 border rounded-lg text-sm ${
                    layoutConfig.visualStyle === style
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderVisualPreview = () => (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900 flex items-center">
            <Eye className="h-4 w-4 mr-2" />
            Visual Preview
          </h4>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2 rounded-lg ${showGrid ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowLabels(!showLabels)}
              className={`p-2 rounded-lg ${showLabels ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}
            >
              {showLabels ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.1))}
              className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="text-sm text-gray-600">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.1))}
              className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Visual Layout */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 overflow-auto">
        <div 
          className="relative"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}
        >
          {/* Tank Container */}
          <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50 min-w-max">
            <div className="text-center mb-4">
              <h5 className="font-medium text-gray-900">{layoutConfig.tankId || 'Tank'}</h5>
              <p className="text-sm text-gray-600">{layoutConfig.facilityLocation || 'Facility Location'}</p>
            </div>
            
            {/* Canisters Grid */}
            <div 
              className="grid gap-2"
              style={{ 
                gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(layoutConfig.canistersPerTank))}, 1fr)` 
              }}
            >
              {Array.from({ length: layoutConfig.canistersPerTank }, (_, canisterIndex) => (
                <div
                  key={canisterIndex}
                  onClick={() => setSelectedCanister(canisterIndex)}
                  className={`border-2 rounded-lg p-2 cursor-pointer transition-colors ${
                    selectedCanister === canisterIndex
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {showLabels && (
                    <div className="text-xs text-center mb-2 font-medium">
                      Can-{canisterIndex + 1}
                    </div>
                  )}
                  
                  {/* Goblets Grid */}
                  <div 
                    className="grid gap-1"
                    style={{ 
                      gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(layoutConfig.gobletsPerCanister))}, 1fr)` 
                    }}
                  >
                    {Array.from({ length: layoutConfig.gobletsPerCanister }, (_, gobletIndex) => (
                      <div
                        key={gobletIndex}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedGoblet(gobletIndex);
                        }}
                        className={`w-6 h-6 rounded border cursor-pointer transition-colors ${
                          selectedGoblet === gobletIndex && selectedCanister === canisterIndex
                            ? 'bg-green-500 border-green-600'
                            : Math.random() > 0.7 // Mock occupancy
                            ? 'bg-red-200 border-red-300'
                            : Math.random() > 0.5
                            ? 'bg-yellow-200 border-yellow-300'
                            : 'bg-green-200 border-green-300'
                        }`}
                        title={`Goblet ${gobletIndex + 1} (${layoutConfig.unitsPerGoblet} units)`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Selection Info */}
      {(selectedCanister !== null || selectedGoblet !== null) && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h5 className="font-medium text-gray-900 mb-2">Selection Details</h5>
          {selectedCanister !== null && (
            <div className="text-sm text-gray-600 mb-2">
              <strong>Canister {selectedCanister + 1}:</strong> Contains {layoutConfig.gobletsPerCanister} goblets
            </div>
          )}
          {selectedGoblet !== null && selectedCanister !== null && (
            <div className="text-sm text-gray-600">
              <strong>Goblet {selectedGoblet + 1}:</strong> Capacity {layoutConfig.unitsPerGoblet} units
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Grid3x3 className="h-6 w-6" />
              <h2 className="text-xl font-semibold">
                {editingLayout ? 'Edit Storage Layout' : 'Storage Layout Designer'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'builder', name: 'Layout Builder', icon: Grid3x3 },
              { id: 'preview', name: 'Visual Preview', icon: Eye },
              { id: 'settings', name: 'Advanced Settings', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              {success}
            </div>
          )}

          {activeTab === 'builder' && renderTankBuilder()}
          {activeTab === 'preview' && renderVisualPreview()}
          {activeTab === 'settings' && (
            <div className="text-center py-12">
              <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Advanced Settings</h3>
              <p className="text-gray-600">Additional configuration options coming soon</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Total Capacity: {(layoutConfig.canistersPerTank * layoutConfig.gobletsPerCanister * layoutConfig.unitsPerGoblet).toLocaleString()} units
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveLayout}
              disabled={loading || !layoutConfig.layoutName || !layoutConfig.facilityLocation}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : editingLayout ? 'Update Layout' : 'Create Layout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}; 