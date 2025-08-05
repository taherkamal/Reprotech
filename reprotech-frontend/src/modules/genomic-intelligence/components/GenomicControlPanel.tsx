import React, { useState, useEffect } from 'react';
import {
  Settings,
  Database,
  Target,
  Filter,
  Search,
  Users,
  Microscope,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Zap,
  CheckCircle,
  AlertCircle,
  Layers,
  Activity,
  Brain,
  RefreshCw,
  Save,
  Download,
  Upload,
  Eye,
  EyeOff,
  X,
  Plus
} from 'lucide-react';
import { useGenomics } from '@/context/GenomicContext';

interface GenomicControlPanelProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

const GenomicControlPanel: React.FC<GenomicControlPanelProps> = ({
  isCollapsed = false,
  onToggleCollapse,
  className = ''
}) => {
  const {
    // Data
    genotypeData,
    phenotypeData,
    availablePanels,
    availableTraits,
    selectedAnimals,
    activePanel,
    selectedTrait,
    
    // Filters & Settings
    filters,
    analysisSettings,
    
    // Actions
    setActivePanel,
    setSelectedTrait,
    setFilters,
    setAnalysisSettings,
    loadGenomicData,
    clearData,
    
    // Status
    loading,
    errors
  } = useGenomics();

  // Local state
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [pendingChanges, setPendingChanges] = useState(false);

  // Filter state
  const [localFilters, setLocalFilters] = useState({
    species: filters?.species || 'ALL',
    animalType: filters?.animalType || 'ALL',
    breed: filters?.breed || 'ALL',
    generation: filters?.generation || 'ALL',
    gender: filters?.gender || 'ALL',
    hasPheno: filters?.hasPheno || false,
    hasGeno: filters?.hasGeno || false,
    qualityThreshold: filters?.qualityThreshold || 7.0
  });

  // Analysis settings state
  const [localSettings, setLocalSettings] = useState({
    pcaEncoding: analysisSettings?.pcaEncoding || 'additive',
    kinshipMethod: analysisSettings?.kinshipMethod || 'KING',
    gwasModel: analysisSettings?.gwasModel || 'LMM',
    predictionModel: analysisSettings?.predictionModel || 'GBLUP',
    confidenceThreshold: analysisSettings?.confidenceThreshold || 0.8,
    mafThreshold: analysisSettings?.mafThreshold || 0.05,
    missingThreshold: analysisSettings?.missingThreshold || 0.1
  });

  // Effect to detect changes
  useEffect(() => {
    const hasFilterChanges = JSON.stringify(localFilters) !== JSON.stringify(filters);
    const hasSettingsChanges = JSON.stringify(localSettings) !== JSON.stringify(analysisSettings);
    setPendingChanges(hasFilterChanges || hasSettingsChanges);
  }, [localFilters, localSettings, filters, analysisSettings]);

  // Apply filters and settings
  const handleApplyChanges = async () => {
    setFilters(localFilters);
    setAnalysisSettings(localSettings);
    
    if (activePanel) {
      await loadGenomicData(selectedAnimals, activePanel.id);
    }
    
    setPendingChanges(false);
  };

  // Reset to defaults
  const handleReset = () => {
    setLocalFilters({
      species: 'ALL',
      animalType: 'ALL',
      breed: 'ALL',
      generation: 'ALL',
      gender: 'ALL',
      hasPheno: false,
      hasGeno: false,
      qualityThreshold: 7.0
    });
    
    setLocalSettings({
      pcaEncoding: 'additive',
      kinshipMethod: 'KING',
      gwasModel: 'LMM',
      predictionModel: 'GBLUP',
      confidenceThreshold: 0.8,
      mafThreshold: 0.05,
      missingThreshold: 0.1
    });
    
    setPendingChanges(false);
  };

  // Get summary metrics
  const getSummaryMetrics = () => {
    const totalAnimals = genotypeData.length;
    const withPheno = phenotypeData.length;
    const withBoth = genotypeData.filter(g => 
      phenotypeData.some(p => p.animalId === g.animalId)
    ).length;
    
    return { totalAnimals, withPheno, withBoth };
  };

  const { totalAnimals, withPheno, withBoth } = getSummaryMetrics();

  if (isCollapsed) {
    return (
      <div className={`bg-white border rounded-lg shadow-sm p-3 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-blue-600" />
            <span className="font-medium text-gray-900">Genomic Controls</span>
            {pendingChanges && (
              <div className="h-2 w-2 bg-orange-500 rounded-full animate-pulse" />
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </button>
        </div>
        
        {/* Compact summary */}
        <div className="mt-2 text-sm text-gray-600 space-y-1">
          <div>Panel: {activePanel?.name || 'None'}</div>
          <div>Trait: {selectedTrait || 'None'}</div>
          <div>Animals: {totalAnimals} ({withBoth} complete)</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-lg shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-500 rounded-lg">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Genomic Control Panel</h3>
            <p className="text-sm text-gray-600">Manage datasets, traits, and analysis settings</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {pendingChanges && (
            <div className="flex items-center space-x-2 text-orange-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>Unsaved changes</span>
            </div>
          )}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronUp className="h-4 w-4 text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-2">
            <Database className="h-4 w-4 text-blue-600" />
            <div className="text-sm">
              <div className="font-medium text-gray-900">{totalAnimals}</div>
              <div className="text-gray-600">Total Animals</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Target className="h-4 w-4 text-purple-600" />
            <div className="text-sm">
              <div className="font-medium text-gray-900">{withPheno}</div>
              <div className="text-gray-600">With Phenotypes</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <div className="text-sm">
              <div className="font-medium text-gray-900">{withBoth}</div>
              <div className="text-gray-600">Complete Data</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Microscope className="h-4 w-4 text-indigo-600" />
            <div className="text-sm">
              <div className="font-medium text-gray-900">
                {activePanel ? `${(activePanel.totalSNPs / 1000).toFixed(0)}K` : '0'}
              </div>
              <div className="text-gray-600">SNPs Available</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b">
        <button
          onClick={() => setActiveTab('basic')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'basic'
              ? 'border-blue-500 text-blue-600 bg-blue-50'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>Basic Filters</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('advanced')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'advanced'
              ? 'border-purple-500 text-purple-600 bg-purple-50'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Brain className="h-4 w-4" />
            <span>Advanced Settings</span>
          </div>
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'basic' && (
          <div className="space-y-6">
            {/* Dataset & Panel Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SNP Panel
                </label>
                <select
                  value={activePanel?.id || ''}
                  onChange={(e) => {
                    const panel = availablePanels.find(p => p.id === e.target.value);
                    if (panel) setActivePanel(panel);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select SNP Panel...</option>
                  {availablePanels.map(panel => (
                    <option key={panel.id} value={panel.id}>
                      {panel.name} ({(panel.totalSNPs / 1000).toFixed(0)}K SNPs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Trait
                </label>
                <select
                  value={selectedTrait || ''}
                  onChange={(e) => setSelectedTrait(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Trait...</option>
                  {availableTraits.map(trait => (
                    <option key={trait} value={trait}>
                      {trait}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Animal Filters */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Animal Filters</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Species</label>
                  <select
                    value={localFilters.species}
                    onChange={(e) => setLocalFilters({...localFilters, species: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="ALL">All Species</option>
                    <option value="BOVINE">Bovine</option>
                    <option value="OVINE">Ovine</option>
                    <option value="CAPRINE">Caprine</option>
                    <option value="EQUINE">Equine</option>
                    <option value="CAMEL">Camel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Animal Type</label>
                  <select
                    value={localFilters.animalType}
                    onChange={(e) => setLocalFilters({...localFilters, animalType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="ALL">All Types</option>
                    <option value="DONOR">Donor</option>
                    <option value="SIRE">Sire</option>
                    <option value="RECIPIENT">Recipient</option>
                    <option value="BREEDING">Breeding</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select
                    value={localFilters.gender}
                    onChange={(e) => setLocalFilters({...localFilters, gender: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="ALL">All Genders</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
              </div>

              {/* Quality and Data Filters */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quality Threshold: {localFilters.qualityThreshold}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={localFilters.qualityThreshold}
                    onChange={(e) => setLocalFilters({...localFilters, qualityThreshold: parseFloat(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={localFilters.hasPheno}
                      onChange={(e) => setLocalFilters({...localFilters, hasPheno: e.target.checked})}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Has Phenotype Data</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={localFilters.hasGeno}
                      onChange={(e) => setLocalFilters({...localFilters, hasGeno: e.target.checked})}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Has Genotype Data</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Animals
              </label>
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by ID, internal number, or name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="space-y-6">
            {/* Analysis Methods */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <Brain className="h-4 w-4" />
                <span>Analysis Methods</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">PCA Encoding</label>
                  <select
                    value={localSettings.pcaEncoding}
                    onChange={(e) => setLocalSettings({...localSettings, pcaEncoding: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="additive">Additive (0,1,2)</option>
                    <option value="dominant">Dominant</option>
                    <option value="recessive">Recessive</option>
                    <option value="codominant">Co-dominant</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kinship Method</label>
                  <select
                    value={localSettings.kinshipMethod}
                    onChange={(e) => setLocalSettings({...localSettings, kinshipMethod: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="KING">KING</option>
                    <option value="PLINK_IBS">PLINK IBS</option>
                    <option value="PLINK_GRM">PLINK GRM</option>
                    <option value="AI_CLASSIFIER">AI-Based Classifier</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GWAS Model</label>
                  <select
                    value={localSettings.gwasModel}
                    onChange={(e) => setLocalSettings({...localSettings, gwasModel: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="LMM">Linear Mixed Model</option>
                    <option value="GLM">Generalized Linear Model</option>
                    <option value="FIXED">Fixed Effects Model</option>
                    <option value="BAYESIAN">Bayesian GWAS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prediction Model</label>
                  <select
                    value={localSettings.predictionModel}
                    onChange={(e) => setLocalSettings({...localSettings, predictionModel: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="GBLUP">GBLUP</option>
                    <option value="RRBLUP">RR-BLUP</option>
                    <option value="BAYES_A">BayesA</option>
                    <option value="BAYES_B">BayesB</option>
                    <option value="MACHINE_LEARNING">Machine Learning</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Threshold Settings */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Statistical Thresholds</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confidence Threshold: {localSettings.confidenceThreshold}
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="1"
                    step="0.05"
                    value={localSettings.confidenceThreshold}
                    onChange={(e) => setLocalSettings({...localSettings, confidenceThreshold: parseFloat(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    MAF Threshold: {localSettings.mafThreshold}
                  </label>
                  <input
                    type="range"
                    min="0.01"
                    max="0.2"
                    step="0.01"
                    value={localSettings.mafThreshold}
                    onChange={(e) => setLocalSettings({...localSettings, mafThreshold: parseFloat(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Missing Threshold: {localSettings.missingThreshold}
                  </label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.5"
                    step="0.05"
                    value={localSettings.missingThreshold}
                    onChange={(e) => setLocalSettings({...localSettings, missingThreshold: parseFloat(e.target.value)})}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between p-4 border-t bg-gray-50">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleReset}
            className="px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Reset
          </button>
          <button
            onClick={clearData}
            className="px-3 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
          >
            Clear Data
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleApplyChanges}
            disabled={!pendingChanges || loading.genotypes}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors"
          >
            {loading.genotypes ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Loading...</span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                <span>Apply Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenomicControlPanel; 