// Marker Effect Simulator Component
// Step 3.30: Marker Effect Simulator

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Settings, Play, Download, Users, Brain, BarChart3, 
  Dna, Zap, Target, Activity, Eye, FileText, Filter,
  Plus, Minus, Edit, Save, RefreshCw, AlertTriangle,
  TrendingUp, Shuffle, Copy, Share2, CheckCircle2, 
  XCircle, Clock, Calendar, Hash, Percent, Star,
  ArrowRight, ArrowLeft, MoreHorizontal, Info,
  Beaker, FlaskConical, Microscope, TestTube,
  GitBranch, Network, Layers, Archive, BookOpen
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import {
  MarkerEffectSimulation,
  SelectedMarker,
  GenotypeScenario,
  SimulatedAnimal,
  SimulationResults,
  VirtualMating,
  VirtualMatingResults,
  MarkerSearchCriteria,
  AISimulationInsights,
  MarkerSimulatorPermissions,
  GENOTYPE_CODES,
  SIMULATION_MODELS,
  DEFAULT_SIMULATION_SETTINGS
} from '../../../shared/types/markerSimulation';
import { markerSimulatorService } from '../../../services/markerSimulatorService';

interface MarkerEffectSimulatorProps {
  userRole: 'admin' | 'researcher' | 'viewer';
}

const MarkerEffectSimulator: React.FC<MarkerEffectSimulatorProps> = ({ userRole }) => {
  // State Management
  const [activeTab, setActiveTab] = useState('selection');
  const [simulation, setSimulation] = useState<MarkerEffectSimulation | null>(null);
  const [selectedMarkers, setSelectedMarkers] = useState<SelectedMarker[]>([]);
  const [genotypeScenarios, setGenotypeScenarios] = useState<GenotypeScenario[]>([]);
  const [simulationResults, setSimulationResults] = useState<SimulationResults | null>(null);
  const [virtualMating, setVirtualMating] = useState<VirtualMating | null>(null);
  const [matingResults, setMatingResults] = useState<VirtualMatingResults | null>(null);
  const [permissions, setPermissions] = useState<MarkerSimulatorPermissions | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState<MarkerSearchCriteria>({
    searchTerm: '',
    searchFields: ['snpId', 'gene', 'trait'],
    chromosomeFilter: [],
    traitFilter: [],
    effectSizeRange: [-2, 2],
    pValueThreshold: 0.05,
    mafRange: [0.05, 0.5],
    validationStatus: 'all',
    source: 'all',
    tags: []
  });

  // UI State
  const [showMarkerDetails, setShowMarkerDetails] = useState<string | null>(null);
  const [showScenarioBuilder, setShowScenarioBuilder] = useState(false);
  const [showVirtualMating, setShowVirtualMating] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');

  // Load permissions and initial data
  useEffect(() => {
    loadUserPermissions();
    loadInitialData();
  }, [userRole]);

  const loadUserPermissions = async () => {
    try {
      const perms = await markerSimulatorService.getUserPermissions('current_user');
      setPermissions(perms);
    } catch (error) {
      console.error('Error loading permissions:', error);
    }
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      // Load available markers
      const markersResponse = await markerSimulatorService.searchMarkers(searchCriteria);
      setSelectedMarkers(markersResponse.markers.slice(0, 8)); // Pre-select first 8 markers
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Tab Configuration
  const tabs = [
    { 
      id: 'selection', 
      label: 'Marker Selection', 
      icon: Target, 
      description: 'Search and select SNPs for simulation',
      enabled: true 
    },
    { 
      id: 'scenarios', 
      label: 'Genotype Scenarios', 
      icon: Dna, 
      description: 'Build animal genotype scenarios',
      enabled: permissions?.canManageScenarios 
    },
    { 
      id: 'simulation', 
      label: 'Effect Simulation', 
      icon: Play, 
      description: 'Run genetic effect simulations',
      enabled: permissions?.canRunAnalysis 
    },
    { 
      id: 'mating', 
      label: 'Virtual Mating', 
      icon: GitBranch, 
      description: 'Simulate breeding crosses',
      enabled: permissions?.canPerformVirtualMating 
    },
    { 
      id: 'insights', 
      label: 'AI Insights', 
      icon: Brain, 
      description: 'AI-powered analysis and recommendations',
      enabled: permissions?.canAccessAIInsights 
    },
    { 
      id: 'results', 
      label: 'Results & Export', 
      icon: BarChart3, 
      description: 'View results and export data',
      enabled: permissions?.canViewResults 
    }
  ];

  // Marker Selection Panel
  const MarkerSelectionPanel = () => {
    const [availableMarkers, setAvailableMarkers] = useState<SelectedMarker[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);

    const handleMarkerSearch = useCallback(async () => {
      setSearchLoading(true);
      try {
        const response = await markerSimulatorService.searchMarkers(searchCriteria);
        setAvailableMarkers(response.markers);
      } catch (error) {
        console.error('Error searching markers:', error);
      } finally {
        setSearchLoading(false);
      }
    }, [searchCriteria]);

    useEffect(() => {
      handleMarkerSearch();
    }, [handleMarkerSearch]);

    const addMarker = (marker: SelectedMarker) => {
      if (!selectedMarkers.find(m => m.snpId === marker.snpId)) {
        setSelectedMarkers([...selectedMarkers, marker]);
      }
    };

    const removeMarker = (snpId: string) => {
      setSelectedMarkers(selectedMarkers.filter(m => m.snpId !== snpId));
    };

    const updateMarkerEffect = (snpId: string, customEffect: number) => {
      setSelectedMarkers(selectedMarkers.map(marker => 
        marker.snpId === snpId 
          ? { ...marker, customEffectSize: customEffect, useCustomEffect: true }
          : marker
      ));
    };

    return (
      <div className="space-y-6">
        {/* Search Interface */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold">Marker Search & Selection</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search Term</label>
              <input
                type="text"
                value={searchCriteria.searchTerm}
                onChange={(e) => setSearchCriteria({...searchCriteria, searchTerm: e.target.value})}
                placeholder="SNP ID, gene, trait..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trait Filter</label>
              <select
                multiple
                value={searchCriteria.traitFilter}
                onChange={(e) => setSearchCriteria({
                  ...searchCriteria, 
                  traitFilter: Array.from(e.target.selectedOptions, option => option.value)
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Milk Yield">Milk Yield</option>
                <option value="Fat Content">Fat Content</option>
                <option value="Protein Content">Protein Content</option>
                <option value="Fertility">Fertility</option>
                <option value="Health">Health</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Effect Size Range</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={searchCriteria.effectSizeRange[0]}
                  onChange={(e) => setSearchCriteria({
                    ...searchCriteria,
                    effectSizeRange: [Number(e.target.value), searchCriteria.effectSizeRange[1]]
                  })}
                  step="0.1"
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                />
                <input
                  type="number"
                  value={searchCriteria.effectSizeRange[1]}
                  onChange={(e) => setSearchCriteria({
                    ...searchCriteria,
                    effectSizeRange: [searchCriteria.effectSizeRange[0], Number(e.target.value)]
                  })}
                  step="0.1"
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>
          </div>

          <Button 
            onClick={handleMarkerSearch}
            disabled={searchLoading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {searchLoading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
            Search Markers
          </Button>
        </div>

        {/* Available Markers */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Available Markers ({availableMarkers.length})</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
            {availableMarkers.map((marker) => (
              <div key={marker.snpId} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900">{marker.snpId}</h4>
                    <p className="text-sm text-gray-600">{marker.traitAffected}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowMarkerDetails(marker.snpId)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => addMarker(marker)}
                      disabled={selectedMarkers.some(m => m.snpId === marker.snpId)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Chr:</span> {marker.chromosome}
                  </div>
                  <div>
                    <span className="text-gray-500">MAF:</span> {marker.maf.toFixed(3)}
                  </div>
                  <div>
                    <span className="text-gray-500">Effect:</span> {marker.originalEffectSize.toFixed(3)}
                  </div>
                  <div>
                    <span className="text-gray-500">P-value:</span> {marker.pValue.toExponential(2)}
                  </div>
                </div>
                {marker.validated && (
                  <div className="mt-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Validated
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Markers */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Selected Markers ({selectedMarkers.length})</h3>
            <Button
              variant="outline"
              onClick={() => setSelectedMarkers([])}
              disabled={selectedMarkers.length === 0}
            >
              Clear All
            </Button>
          </div>
          
          {selectedMarkers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>No markers selected. Search and add markers to start simulation.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedMarkers.map((marker, index) => (
                <div key={marker.snpId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium">{marker.snpId}</h4>
                        <span className="text-sm text-gray-500">#{index + 1}</span>
                        {marker.validated && (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-sm">
                        <div><span className="text-gray-500">Trait:</span> {marker.traitAffected}</div>
                        <div><span className="text-gray-500">Chr:</span> {marker.chromosome}</div>
                        <div><span className="text-gray-500">Alleles:</span> {marker.alleles.join('/')}</div>
                        <div><span className="text-gray-500">MAF:</span> {marker.maf.toFixed(3)}</div>
                      </div>
                      
                      {/* Custom Effect Override */}
                      {permissions?.canOverrideEffects && (
                        <div className="mt-3 flex items-center space-x-4">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={marker.useCustomEffect}
                              onChange={(e) => {
                                const updated = selectedMarkers.map(m =>
                                  m.snpId === marker.snpId
                                    ? { ...m, useCustomEffect: e.target.checked }
                                    : m
                                );
                                setSelectedMarkers(updated);
                              }}
                              className="mr-2"
                            />
                            <label className="text-sm text-gray-700">Custom Effect</label>
                          </div>
                          {marker.useCustomEffect && (
                            <input
                              type="number"
                              value={marker.customEffectSize || marker.originalEffectSize}
                              onChange={(e) => updateMarkerEffect(marker.snpId, Number(e.target.value))}
                              step="0.01"
                              className="px-2 py-1 border border-gray-300 rounded text-sm w-24"
                            />
                          )}
                          <div className="text-sm">
                            <span className="text-gray-500">Original:</span> {marker.originalEffectSize.toFixed(3)}
                          </div>
                        </div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeMarker(marker.snpId)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Genotype Scenario Builder
  const GenotypeScenarioBuilder = () => {
    const [newScenario, setNewScenario] = useState({
      name: '',
      description: '',
      animalCount: 50,
      baselineTraitValue: 50
    });

    const createScenario = async () => {
      if (!newScenario.name.trim()) return;
      
      setLoading(true);
      try {
        const scenario = await markerSimulatorService.createGenotypeScenario('current_sim', newScenario);
        setGenotypeScenarios([...genotypeScenarios, scenario]);
        setNewScenario({ name: '', description: '', animalCount: 50, baselineTraitValue: 50 });
      } catch (error) {
        console.error('Error creating scenario:', error);
      } finally {
        setLoading(false);
      }
    };

    const generateRandomGenotypes = (animalId: string) => {
      const genotypes: { [snpId: string]: any } = {};
      selectedMarkers.forEach(marker => {
        const options = ['AA', 'AB', 'BB'];
        const selected = options[Math.floor(Math.random() * 3)];
        genotypes[marker.snpId] = {
          genotype: selected,
          alleleDosage: selected === 'AA' ? 0 : selected === 'AB' ? 1 : 2
        };
      });
      return genotypes;
    };

    return (
      <div className="space-y-6">
        {/* Scenario Creation */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Dna className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold">Create Genotype Scenario</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scenario Name</label>
              <input
                type="text"
                value={newScenario.name}
                onChange={(e) => setNewScenario({...newScenario, name: e.target.value})}
                placeholder="High Production Scenario"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Animals</label>
              <input
                type="number"
                value={newScenario.animalCount}
                onChange={(e) => setNewScenario({...newScenario, animalCount: Number(e.target.value)})}
                min="10"
                max="1000"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={newScenario.description}
              onChange={(e) => setNewScenario({...newScenario, description: e.target.value})}
              placeholder="Describe this breeding scenario..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Baseline Trait Value</label>
            <input
              type="number"
              value={newScenario.baselineTraitValue}
              onChange={(e) => setNewScenario({...newScenario, baselineTraitValue: Number(e.target.value)})}
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <Button 
            onClick={createScenario}
            disabled={!newScenario.name.trim() || loading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
            Create Scenario
          </Button>
        </div>

        {/* Existing Scenarios */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Genotype Scenarios ({genotypeScenarios.length})</h3>
          
          {genotypeScenarios.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>No scenarios created. Create a scenario to define animal genotypes.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {genotypeScenarios.map((scenario, index) => (
                <div key={scenario.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">{scenario.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{scenario.description}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600">
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Animals:</span> {scenario.animals.length}
                    </div>
                    <div>
                      <span className="text-gray-500">Baseline:</span> {scenario.baselineTraitValue.toFixed(1)}
                    </div>
                    <div>
                      <span className="text-gray-500">Heritability:</span> {scenario.heritability.toFixed(2)}
                    </div>
                    <div>
                      <span className="text-gray-500">Created:</span> {scenario.createdAt.toLocaleDateString()}
                    </div>
                  </div>

                  {/* Genotype Configuration Preview */}
                  {selectedMarkers.length > 0 && (
                    <div className="mt-4">
                      <h5 className="font-medium text-gray-700 mb-2">Genotype Distribution Preview</h5>
                      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2">
                        {selectedMarkers.slice(0, 6).map((marker) => (
                          <div key={marker.snpId} className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-xs font-medium text-gray-600 mb-1">{marker.snpId}</div>
                            <div className="text-xs">
                              <div>AA: 25%</div>
                              <div>AB: 50%</div>
                              <div>BB: 25%</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Effect Simulation Panel
  const EffectSimulationPanel = () => {
    const [simulationSettings, setSimulationSettings] = useState(DEFAULT_SIMULATION_SETTINGS);
    const [isRunning, setIsRunning] = useState(false);

    const runSimulation = async () => {
      if (selectedMarkers.length === 0) {
        alert('Please select markers before running simulation');
        return;
      }

      setIsRunning(true);
      try {
        // Create simulation first
        const newSim = await markerSimulatorService.createSimulation({
          name: `Simulation ${Date.now()}`,
          description: 'Marker effect simulation',
          selectedMarkers: selectedMarkers.map(m => m.snpId),
          settings: simulationSettings
        });
        
        setSimulation(newSim);
        
        // Run the simulation
        const results = await markerSimulatorService.runSimulation(newSim.id);
        setSimulationResults(results);
        
        // Switch to results tab
        setActiveTab('results');
      } catch (error) {
        console.error('Error running simulation:', error);
      } finally {
        setIsRunning(false);
      }
    };

    return (
      <div className="space-y-6">
        {/* Simulation Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Settings className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold">Simulation Settings</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Genetic Model</label>
              <select
                value={simulationSettings.model.type}
                onChange={(e) => setSimulationSettings({
                  ...simulationSettings,
                  model: { ...simulationSettings.model, type: e.target.value as any }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="additive">Additive Model</option>
                <option value="dominance">Dominance Model</option>
                <option value="additive_dominance">Additive + Dominance</option>
                <option value="custom">Custom Model</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Number of Replications</label>
              <input
                type="number"
                value={simulationSettings.numberOfReplications}
                onChange={(e) => setSimulationSettings({
                  ...simulationSettings,
                  numberOfReplications: Number(e.target.value)
                })}
                min="100"
                max="10000"
                step="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Heritability</label>
              <input
                type="number"
                value={simulationSettings.populationParameters.heritability}
                onChange={(e) => setSimulationSettings({
                  ...simulationSettings,
                  populationParameters: {
                    ...simulationSettings.populationParameters,
                    heritability: Number(e.target.value)
                  }
                })}
                min="0.1"
                max="0.9"
                step="0.05"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Environmental Variance</label>
              <input
                type="number"
                value={simulationSettings.environmentalVariance}
                onChange={(e) => setSimulationSettings({
                  ...simulationSettings,
                  environmentalVariance: Number(e.target.value)
                })}
                min="0.1"
                max="5.0"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          
          <div className="mt-4 space-y-3">
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={simulationSettings.includeEnvironmentalNoise}
                onChange={(e) => setSimulationSettings({
                  ...simulationSettings,
                  includeEnvironmentalNoise: e.target.checked
                })}
                className="mr-2"
              />
              <label className="text-sm text-gray-700">Include Environmental Noise</label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={simulationSettings.includeEpistasis}
                onChange={(e) => setSimulationSettings({
                  ...simulationSettings,
                  includeEpistasis: e.target.checked
                })}
                className="mr-2"
              />
              <label className="text-sm text-gray-700">Include Epistatic Effects</label>
            </div>
          </div>
        </div>

        {/* Simulation Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Simulation Overview</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="h-5 w-5 text-blue-600" />
                <h4 className="font-medium text-blue-800">Selected Markers</h4>
              </div>
              <p className="text-2xl font-bold text-blue-900">{selectedMarkers.length}</p>
              <p className="text-sm text-blue-700">SNPs for simulation</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Users className="h-5 w-5 text-purple-600" />
                <h4 className="font-medium text-purple-800">Scenarios</h4>
              </div>
              <p className="text-2xl font-bold text-purple-900">{genotypeScenarios.length}</p>
              <p className="text-sm text-purple-700">Genotype scenarios</p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Activity className="h-5 w-5 text-green-600" />
                <h4 className="font-medium text-green-800">Model</h4>
              </div>
              <p className="text-xl font-bold text-green-900 capitalize">{simulationSettings.model.type}</p>
              <p className="text-sm text-green-700">Genetic model</p>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={runSimulation}
              disabled={selectedMarkers.length === 0 || isRunning}
              size="lg"
              className="bg-green-600 hover:bg-green-700 px-8"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                  Running Simulation...
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2" />
                  Run Genetic Simulation
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Virtual Mating Panel
  const VirtualMatingPanel = () => {
    const [parent1, setParent1] = useState<any>(null);
    const [parent2, setParent2] = useState<any>(null);
    const [availableAnimals, setAvailableAnimals] = useState<any[]>([]);
    const [matingSettings, setMatingSettings] = useState({
      expectedOffspring: 100,
      matingType: 'single_cross',
      includeInbreeding: true
    });

    useEffect(() => {
      loadAvailableAnimals();
    }, []);

    const loadAvailableAnimals = async () => {
      try {
        const animals = await markerSimulatorService.getAvailableAnimals();
        setAvailableAnimals(animals);
      } catch (error) {
        console.error('Error loading animals:', error);
      }
    };

    const performMating = async () => {
      if (!parent1 || !parent2) {
        alert('Please select both parents');
        return;
      }

      setLoading(true);
      try {
        const mating: VirtualMating = {
          id: `mating_${Date.now()}`,
          name: `${parent1.animalName} × ${parent2.animalName}`,
          parent1,
          parent2,
          matingType: matingSettings.matingType as any,
          expectedOffspring: matingSettings.expectedOffspring,
          simulationParameters: {
            mendelianInheritance: true,
            recombinationRates: {},
            mutationRates: {},
            selectionPressure: 0,
            environmentalEffects: true,
            maternalEffects: false,
            genomicSelection: false
          },
          createdAt: new Date()
        };

        const results = await markerSimulatorService.performVirtualMating(mating);
        setVirtualMating(mating);
        setMatingResults(results);
      } catch (error) {
        console.error('Error performing mating:', error);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="space-y-6">
        {/* Parent Selection */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <GitBranch className="h-5 w-5 text-indigo-600" />
            <h3 className="text-lg font-semibold">Virtual Mating Setup</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Parent 1 (Sire)</label>
              <select
                value={parent1?.animalId || ''}
                onChange={(e) => {
                  const animal = availableAnimals.find(a => a.animalId === e.target.value);
                  setParent1(animal);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Male Parent</option>
                {availableAnimals.filter(a => a.sex === 'male').map((animal) => (
                  <option key={animal.animalId} value={animal.animalId}>
                    {animal.animalName} (BV: {animal.breedingValue.toFixed(2)})
                  </option>
                ))}
              </select>
              {parent1 && (
                <div className="mt-2 p-3 bg-blue-50 rounded">
                  <div className="text-sm">
                    <div><strong>Name:</strong> {parent1.animalName}</div>
                    <div><strong>Breeding Value:</strong> {parent1.breedingValue.toFixed(2)}</div>
                    <div><strong>Generation:</strong> {parent1.generation}</div>
                  </div>
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Parent 2 (Dam)</label>
              <select
                value={parent2?.animalId || ''}
                onChange={(e) => {
                  const animal = availableAnimals.find(a => a.animalId === e.target.value);
                  setParent2(animal);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Female Parent</option>
                {availableAnimals.filter(a => a.sex === 'female').map((animal) => (
                  <option key={animal.animalId} value={animal.animalId}>
                    {animal.animalName} (BV: {animal.breedingValue.toFixed(2)})
                  </option>
                ))}
              </select>
              {parent2 && (
                <div className="mt-2 p-3 bg-pink-50 rounded">
                  <div className="text-sm">
                    <div><strong>Name:</strong> {parent2.animalName}</div>
                    <div><strong>Breeding Value:</strong> {parent2.breedingValue.toFixed(2)}</div>
                    <div><strong>Generation:</strong> {parent2.generation}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mating Settings */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mating Type</label>
              <select
                value={matingSettings.matingType}
                onChange={(e) => setMatingSettings({...matingSettings, matingType: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="single_cross">Single Cross</option>
                <option value="reciprocal_cross">Reciprocal Cross</option>
                <option value="test_cross">Test Cross</option>
                <option value="back_cross">Back Cross</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Expected Offspring</label>
              <input
                type="number"
                value={matingSettings.expectedOffspring}
                onChange={(e) => setMatingSettings({...matingSettings, expectedOffspring: Number(e.target.value)})}
                min="10"
                max="1000"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            
            <div className="flex items-center justify-center">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={matingSettings.includeInbreeding}
                  onChange={(e) => setMatingSettings({...matingSettings, includeInbreeding: e.target.checked})}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Include Inbreeding Analysis</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <Button
              onClick={performMating}
              disabled={!parent1 || !parent2 || loading}
              className="bg-indigo-600 hover:bg-indigo-700 px-8"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                  Simulating Mating...
                </>
              ) : (
                <>
                  <Shuffle className="h-5 w-5 mr-2" />
                  Perform Virtual Mating
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Mating Results */}
        {matingResults && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Mating Results</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-800">Mean Offspring Value</h4>
                <p className="text-2xl font-bold text-green-900">
                  {matingResults.expectedPhenotypes[0]?.mean.toFixed(2) || '0.00'}
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800">Genetic Variance</h4>
                <p className="text-2xl font-bold text-blue-900">
                  {matingResults.geneticParameters.geneticVariance.toFixed(2)}
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-medium text-purple-800">Heterozygosity</h4>
                <p className="text-2xl font-bold text-purple-900">
                  {(matingResults.geneticParameters.expectedHeterozygosity * 100).toFixed(1)}%
                </p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-medium text-orange-800">Selection Response</h4>
                <p className="text-2xl font-bold text-orange-900">
                  {matingResults.selectionResponse.expectedResponse.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Offspring Distribution */}
            <div className="mt-6">
              <h4 className="font-medium text-gray-800 mb-3">Offspring Genotype Distribution</h4>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(matingResults.segregationRatios).map(([genotype, ratio]) => (
                  <div key={genotype} className="text-center p-3 bg-gray-50 rounded">
                    <div className="font-medium text-gray-700">{genotype}</div>
                    <div className="text-xl font-bold text-gray-900">{(ratio * 100).toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // AI Insights Panel
  const AIInsightsPanel = () => {
    const [aiInsights, setAiInsights] = useState<AISimulationInsights | null>(null);
    const [insightTab, setInsightTab] = useState('overview');

    useEffect(() => {
      if (simulationResults?.aiInsights) {
        setAiInsights(simulationResults.aiInsights);
      }
    }, [simulationResults]);

    if (!aiInsights) {
      return (
        <div className="text-center py-12">
          <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No AI Insights Available</h3>
          <p className="text-gray-500">Run a simulation first to generate AI insights.</p>
        </div>
      );
    }

    const insightTabs = [
      { id: 'overview', label: 'Overview', icon: Eye },
      { id: 'markers', label: 'Marker Analysis', icon: Target },
      { id: 'breeding', label: 'Breeding Recommendations', icon: GitBranch },
      { id: 'risks', label: 'Risk Assessment', icon: AlertTriangle }
    ];

    return (
      <div className="space-y-6">
        {/* Insight Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {insightTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setInsightTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      insightTab === tab.id
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4 inline mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {insightTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Overall Assessment</h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-medium text-green-800">Simulation Quality</h4>
                      <p className="text-xl font-bold text-green-900 capitalize">
                        {aiInsights.overallAssessment.simulationQuality}
                      </p>
                      <p className="text-sm text-green-700">
                        Confidence: {(aiInsights.overallAssessment.confidenceLevel * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-800">Reliability</h4>
                      <p className="text-xl font-bold text-blue-900">
                        {(aiInsights.overallAssessment.reliability * 100).toFixed(0)}%
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-800 mb-3">Key Findings</h4>
                  <ul className="space-y-2">
                    {aiInsights.overallAssessment.keyFindings.map((finding, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {aiInsights.overallAssessment.majorConcerns.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Major Concerns</h4>
                    <ul className="space-y-2">
                      {aiInsights.overallAssessment.majorConcerns.map((concern, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{concern}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {insightTab === 'markers' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Top Contributing Markers</h3>
                  <div className="space-y-3">
                    {aiInsights.markerAnalysis.topContributingMarkers.map((marker, index) => (
                      <div key={marker.snpId} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-medium text-gray-900">{marker.snpId}</h4>
                            <p className="text-sm text-gray-600">{marker.biologicalRelevance}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500">Importance</div>
                            <div className="text-lg font-bold text-purple-600">
                              {marker.importance.toFixed(1)}
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Effect:</span> {marker.effect.toFixed(3)}
                          </div>
                          <div>
                            <span className="text-gray-500">Confidence:</span> {(marker.confidence * 100).toFixed(0)}%
                          </div>
                          <div>
                            <span className="text-gray-500">Status:</span> 
                            <span className={`ml-1 ${
                              marker.validationStatus === 'validated' ? 'text-green-600' : 'text-orange-600'
                            }`}>
                              {marker.validationStatus}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-700">
                          <strong>Action:</strong> {marker.recommendedAction}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {aiInsights.markerAnalysis.validationPriority.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Validation Priorities</h3>
                    <div className="space-y-3">
                      {aiInsights.markerAnalysis.validationPriority.map((priority, index) => (
                        <div key={priority.snpId} className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-orange-900">{priority.snpId}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              priority.priority === 'immediate' ? 'bg-red-100 text-red-800' :
                              priority.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {priority.priority.toUpperCase()} PRIORITY
                            </span>
                          </div>
                          <p className="text-sm text-orange-800 mb-2">{priority.rationale}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-orange-700">Method:</span> {priority.validationMethod}</div>
                            <div><span className="text-orange-700">Timeline:</span> {priority.timeline}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {insightTab === 'breeding' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Optimal Matings</h3>
                  <div className="space-y-3">
                    {aiInsights.breedingRecommendations.optimalMatings.map((mating, index) => (
                      <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-green-900">
                            {mating.parent1} × {mating.parent2}
                          </h4>
                          <div className="text-right">
                            <div className="text-sm text-green-700">Expected Gain</div>
                            <div className="text-lg font-bold text-green-800">+{mating.expectedGain.toFixed(1)}</div>
                          </div>
                        </div>
                        <p className="text-sm text-green-800 mb-2">{mating.rationale}</p>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-green-700">Complementarity:</span> {(mating.complementarity * 100).toFixed(0)}%
                          </div>
                          <div>
                            <span className="text-green-700">Risk Level:</span> 
                            <span className={`ml-1 ${
                              mating.riskLevel === 'low' ? 'text-green-600' : 
                              mating.riskLevel === 'medium' ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {mating.riskLevel.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Selection Strategies</h3>
                  <div className="space-y-3">
                    {aiInsights.breedingRecommendations.selectionStrategies.map((strategy, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900 capitalize">
                            {strategy.strategy.replace('_', ' ')}
                          </h4>
                          <div className="text-right">
                            <div className="text-sm text-gray-500">Expected Gain</div>
                            <div className="text-lg font-bold text-blue-600">{strategy.expectedGain.toFixed(1)}</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{strategy.implementation}</p>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div><span className="text-gray-500">Intensity:</span> {(strategy.intensity * 100).toFixed(0)}%</div>
                          <div><span className="text-gray-500">Timeframe:</span> {strategy.timeframe}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {insightTab === 'risks' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Inbreeding Risks</h3>
                  <div className="space-y-3">
                    {aiInsights.riskAssessment.inbreedingRisks.map((risk, index) => (
                      <div key={index} className={`border rounded-lg p-4 ${
                        risk.riskLevel === 'critical' ? 'bg-red-50 border-red-200' :
                        risk.riskLevel === 'high' ? 'bg-orange-50 border-orange-200' :
                        risk.riskLevel === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                        'bg-green-50 border-green-200'
                      }`}>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium">Inbreeding Assessment</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            risk.riskLevel === 'critical' ? 'bg-red-100 text-red-800' :
                            risk.riskLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                            risk.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {risk.riskLevel.toUpperCase()} RISK
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div>
                            <strong>Affected Animals:</strong> {risk.affectedAnimals.length} animals
                          </div>
                          <div>
                            <strong>Consequences:</strong> {risk.consequences.join(', ')}
                          </div>
                          <div>
                            <strong>Mitigation:</strong> {risk.mitigation.join(', ')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Economic Implications</h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {aiInsights.riskAssessment.economicImplications.map((implication, index) => (
                      <div key={implication.marker} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-medium text-blue-900 mb-2">{implication.marker}</h4>
                        <div className="space-y-1 text-sm">
                          <div>
                            <span className="text-blue-700">Economic Value:</span> ${implication.economicValue.toLocaleString()}
                          </div>
                          <div>
                            <span className="text-blue-700">ROI:</span> {implication.roi.toFixed(1)}x
                          </div>
                          <div>
                            <span className="text-blue-700">Payback Period:</span> {implication.paybackPeriod.toFixed(1)} years
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Results and Export Panel
  const ResultsExportPanel = () => {
    const handleExport = async (format: string) => {
      if (!simulation) return;
      
      setLoading(true);
      try {
        const blob = await markerSimulatorService.exportSimulationData(simulation.id, format, {});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `simulation_${simulation.id}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error exporting data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!simulationResults) {
      return (
        <div className="text-center py-12">
          <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No Results Available</h3>
          <p className="text-gray-500">Run a simulation to view results and export data.</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Summary Statistics */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Simulation Summary</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-800">Animals Simulated</h4>
              <p className="text-2xl font-bold text-blue-900">{simulationResults.summary.totalAnimals}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-medium text-green-800">Mean Value</h4>
              <p className="text-2xl font-bold text-green-900">
                {simulationResults.summary.meanPredictedValue.toFixed(2)}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-medium text-purple-800">Heritability</h4>
              <p className="text-2xl font-bold text-purple-900">
                {(simulationResults.summary.heritability * 100).toFixed(0)}%
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="font-medium text-orange-800">Genetic Variance</h4>
              <p className="text-2xl font-bold text-orange-900">
                {simulationResults.summary.geneticVariance.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Top Performing Animals</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-green-800 mb-3">Top Performers</h4>
              <div className="space-y-2">
                {simulationResults.summary.topPerformers.slice(0, 5).map((animalId, index) => (
                  <div key={animalId} className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <span className="font-medium">#{index + 1} {animalId}</span>
                    <span className="text-green-600">Top {((index + 1) / simulationResults.summary.totalAnimals * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-red-800 mb-3">Bottom Performers</h4>
              <div className="space-y-2">
                {simulationResults.summary.bottomPerformers.slice(0, 5).map((animalId, index) => (
                  <div key={animalId} className="flex items-center justify-between p-2 bg-red-50 rounded">
                    <span className="font-medium">{animalId}</span>
                    <span className="text-red-600">Bottom {((index + 1) / simulationResults.summary.totalAnimals * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Export Results</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {simulationResults.exportOptions.map((option) => (
              <div key={option.format} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900 uppercase">{option.format}</h4>
                    <p className="text-sm text-gray-600">{option.description}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleExport(option.format)}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-sm text-gray-500">
                  <div>Use case: {option.useCase}</div>
                  <div>Size: {option.fileSize}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Integration Actions */}
        {permissions?.canIntegrateModules && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Module Integration</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Button
                onClick={() => markerSimulatorService.integratWithGenomicPrediction(simulation?.id || '')}
                className="bg-green-600 hover:bg-green-700"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Send to Genomic Prediction
              </Button>
              <Button
                onClick={() => markerSimulatorService.addToSNPPanel(simulation?.id || '', selectedMarkers.map(m => m.snpId))}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Target className="h-4 w-4 mr-2" />
                Add to SNP Panel
              </Button>
              <Button
                onClick={() => markerSimulatorService.createBreedingPlan(simulation?.id || '')}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <GitBranch className="h-4 w-4 mr-2" />
                Create Breeding Plan
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Main Render
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Beaker className="h-8 w-8 text-purple-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Marker Effect Simulator</h1>
                <p className="text-gray-600">
                  Simulate genetic effects and evaluate breeding scenarios
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                userRole === 'admin' ? 'bg-red-100 text-red-800' :
                userRole === 'researcher' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
              </span>
              {simulation && (
                <div className="text-sm text-gray-600">
                  Simulation: {simulation.name}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  disabled={!tab.enabled}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : tab.enabled
                      ? 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      : 'border-transparent text-gray-300 cursor-not-allowed'
                  }`}
                >
                  <Icon className="h-4 w-4 inline mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'selection' && <MarkerSelectionPanel />}
        {activeTab === 'scenarios' && <GenotypeScenarioBuilder />}
        {activeTab === 'simulation' && <EffectSimulationPanel />}
        {activeTab === 'mating' && <VirtualMatingPanel />}
        {activeTab === 'insights' && <AIInsightsPanel />}
        {activeTab === 'results' && <ResultsExportPanel />}
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <RefreshCw className="h-6 w-6 animate-spin text-purple-600" />
            <span className="text-lg font-medium">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkerEffectSimulator; 