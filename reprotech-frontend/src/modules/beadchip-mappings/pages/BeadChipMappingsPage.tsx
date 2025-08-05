import React, { useState, useEffect, useCallback } from 'react';
import { 
  Computer, 
  Upload, 
  Database, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Link, 
  CheckCircle, 
  AlertCircle,
  Plus,
  BarChart3,
  FileText,
  Settings,
  RefreshCw,
  Users,
  Activity,
  Cpu,
  HardDrive,
  Zap,
  Target,
  TrendingUp,
  X,
  Calendar,
  MapPin,
  Hash
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { 
  BeadChipDatabase, 
  BeadChipPanel, 
  BeadChipSample, 
  BeadChipImport, 
  BeadChipSearchFilters,
  SmartImportConfig,
  DEFAULT_BEADCHIP_CONFIG,
  BEADCHIP_QUALITY_THRESHOLDS
} from '@/shared/types/beadchipDatabase';
import { beadchipDatabaseService } from '@/services/beadchipDatabaseService';

interface BeadChipMappingsPageProps {
  className?: string;
}

export const BeadChipMappingsPage: React.FC<BeadChipMappingsPageProps> = ({ className = '' }) => {
  // State management
  const [activeTab, setActiveTab] = useState<'overview' | 'samples' | 'panels' | 'import' | 'linkages'>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Data state
  const [databaseOverview, setDatabaseOverview] = useState<BeadChipDatabase | null>(null);
  const [samples, setSamples] = useState<BeadChipSample[]>([]);
  const [panels, setPanels] = useState<BeadChipPanel[]>([]);
  const [imports, setImports] = useState<BeadChipImport[]>([]);
  
  // UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<BeadChipSearchFilters>({});
  const [selectedSamples, setSelectedSamples] = useState<Set<string>>(new Set());
  const [importConfig, setImportConfig] = useState<SmartImportConfig>(DEFAULT_BEADCHIP_CONFIG);
  const [currentImport, setCurrentImport] = useState<BeadChipImport | null>(null);
  
  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedSample, setSelectedSample] = useState<BeadChipSample | null>(null);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [overview, samplesData, panelsData] = await Promise.all([
        beadchipDatabaseService.getDatabaseOverview(),
        beadchipDatabaseService.getBeadChipSamples(),
        beadchipDatabaseService.getBeadChipPanels()
      ]);

      setDatabaseOverview(overview);
      setSamples(samplesData);
      setPanels(panelsData);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle smart import
  const handleSmartImport = useCallback(async (file: File) => {
    try {
      setLoading(true);
      const importRecord = await beadchipDatabaseService.createSmartImport(file, importConfig);
      setCurrentImport(importRecord);
      setImports(prev => [importRecord, ...prev]);
      setIsImportModalOpen(false);
      
      // Show import progress
      // In a real app, this would be handled by websockets or polling
      setTimeout(() => {
        loadInitialData();
      }, 5000);
    } catch (err) {
      console.error('Failed to start smart import:', err);
      setError('Failed to start import. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [importConfig, loadInitialData]);

  // Handle search and filtering
  const filteredSamples = samples.filter(sample => {
    const matchesSearch = !searchTerm || 
      sample.animalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.animalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.beadChipId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSpecies = !filters.species || filters.species.includes(sample.species);
    const matchesPanel = !filters.panels || filters.panels.includes(sample.panelId);
    const matchesStatus = !filters.status || filters.status.includes(sample.status);
    
    return matchesSearch && matchesSpecies && matchesPanel && matchesStatus;
  });

  const getQualityColor = (score: number) => {
    if (score >= BEADCHIP_QUALITY_THRESHOLDS.EXCELLENT.qualityScore) return 'text-green-600';
    if (score >= BEADCHIP_QUALITY_THRESHOLDS.GOOD.qualityScore) return 'text-blue-600';
    if (score >= BEADCHIP_QUALITY_THRESHOLDS.FAIR.qualityScore) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'text-green-600 bg-green-50';
      case 'PROCESSING': return 'text-blue-600 bg-blue-50';
      case 'PENDING': return 'text-yellow-600 bg-yellow-50';
      case 'FAILED': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading && !databaseOverview) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={loadInitialData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Computer className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">BeadChip Database</h1>
            <p className="text-gray-600">Smart import and genomic data integration platform</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            onClick={() => setIsConfigModalOpen(true)}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Configure</span>
          </Button>
          <Button
            onClick={() => setIsImportModalOpen(true)}
            className="bg-indigo-600 text-white hover:bg-indigo-700 flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>Smart Import</span>
          </Button>
        </div>
      </div>

      {/* Database Overview Cards */}
      {databaseOverview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Samples</p>
                <p className="text-3xl font-bold text-gray-900">{databaseOverview.totalSamples.toLocaleString()}</p>
              </div>
              <Database className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">+12% from last month</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Linked Animals</p>
                <p className="text-3xl font-bold text-gray-900">{databaseOverview.totalAnimals.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-4 flex items-center">
              <Activity className="h-4 w-4 text-blue-500 mr-1" />
              <span className="text-sm text-blue-600">94% linkage rate</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Panels</p>
                <p className="text-3xl font-bold text-gray-900">{databaseOverview.totalPanels}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-4 flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">All validated</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Quality Score</p>
                <p className="text-3xl font-bold text-gray-900">{databaseOverview.overallQuality.averageQualityScore.toFixed(1)}</p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-4 flex items-center">
              <Zap className="h-4 w-4 text-purple-500 mr-1" />
              <span className="text-sm text-purple-600">Excellent quality</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'samples', label: 'Samples', icon: Database },
            { id: 'panels', label: 'Panels', icon: Computer },
            { id: 'import', label: 'Import History', icon: Upload },
            { id: 'linkages', label: 'Animal Linkages', icon: Link }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && databaseOverview && (
          <div className="space-y-6">
            {/* Species Distribution */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Species Distribution</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {databaseOverview.speciesBreakdown.map(item => (
                  <div key={item.species} className="text-center">
                    <div className="bg-indigo-50 rounded-lg p-4 mb-2">
                      <div className="text-2xl font-bold text-indigo-600">{item.count}</div>
                      <div className="text-sm text-indigo-600">{item.percentage}%</div>
                    </div>
                    <div className="text-sm font-medium text-gray-900">{item.species}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel Usage */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Panel Usage Statistics</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Panel</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Samples</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Quality</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Used</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {databaseOverview.panelUsage.map(panel => (
                      <tr key={panel.panelId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">{panel.panelName}</div>
                          <div className="text-sm text-gray-500">{panel.panelId}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {panel.sampleCount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`font-medium ${getQualityColor(panel.averageQuality)}`}>
                            {panel.averageQuality.toFixed(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {panel.lastUsed}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'samples' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search samples, animals, or BeadChip IDs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Button variant="outline" className="flex items-center space-x-2">
                    <Filter className="h-4 w-4" />
                    <span>Filters</span>
                  </Button>
                  <Button variant="outline" className="flex items-center space-x-2">
                    <Download className="h-4 w-4" />
                    <span>Export</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Samples Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Animal</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">BeadChip ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Panel</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quality</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredSamples.slice(0, 20).map(sample => (
                      <tr key={sample.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div>
                              <div className="font-medium text-gray-900">{sample.animalName}</div>
                              <div className="text-sm text-gray-500">{sample.animalId}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-mono text-sm text-gray-900">{sample.beadChipId}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{sample.panelName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className={`font-medium ${getQualityColor(sample.qualityScore)}`}>
                              {sample.qualityScore.toFixed(1)}
                            </span>
                            <span className="ml-2 text-sm text-gray-500">
                              ({(sample.callRate * 100).toFixed(1)}%)
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(sample.status)}`}>
                            {sample.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedSample(sample);
                                setIsDetailsModalOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Link className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'panels' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {panels.map(panel => (
                <div key={panel.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">{panel.name}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      panel.validationStatus === 'VALIDATED' ? 'bg-green-100 text-green-800' : 
                      panel.validationStatus === 'EXPERIMENTAL' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-red-100 text-red-800'
                    }`}>
                      {panel.validationStatus}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Manufacturer:</span>
                      <span className="font-medium">{panel.manufacturer}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">SNP Count:</span>
                      <span className="font-medium">{panel.snpCount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Species:</span>
                      <span className="font-medium">{panel.species.join(', ')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Coverage:</span>
                      <span className="font-medium">{panel.coverage}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Quality Score:</span>
                      <span className={`font-medium ${getQualityColor(panel.qualityScore)}`}>
                        {panel.qualityScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Cost:</span>
                      <span className="font-medium">${panel.cost.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Last Updated:</span>
                      <span className="text-sm font-medium">{panel.lastUpdated}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'import' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Import History</h3>
              <div className="text-center py-8">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No imports yet</h4>
                <p className="text-gray-600 mb-4">Start by importing your first BeadChip dataset</p>
                <Button
                  onClick={() => setIsImportModalOpen(true)}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Start Smart Import
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'linkages' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Animal Genomic Linkages</h3>
              <div className="text-center py-8">
                <Link className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Linkage management</h4>
                <p className="text-gray-600 mb-4">Manage genomic sample to animal linkages</p>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Linkage
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Smart Import</h2>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Upload BeadChip Data</h3>
                <p className="text-gray-600 mb-4">
                  Drag and drop your files here, or click to browse
                </p>
                <input
                  type="file"
                  accept=".vcf,.ped,.map,.txt,.csv"
                  className="hidden"
                  id="file-upload"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleSmartImport(file);
                    }
                  }}
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                >
                  Select Files
                </label>
              </div>
              
              <div className="text-sm text-gray-500">
                Supported formats: VCF, PLINK, Illumina, CSV
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sample Details Modal */}
      {isDetailsModalOpen && selectedSample && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Sample Details</h2>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Animal Name</label>
                  <p className="text-sm text-gray-900">{selectedSample.animalName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Animal ID</label>
                  <p className="text-sm text-gray-900">{selectedSample.animalId}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">BeadChip ID</label>
                  <p className="text-sm text-gray-900 font-mono">{selectedSample.beadChipId}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Panel</label>
                  <p className="text-sm text-gray-900">{selectedSample.panelName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quality Score</label>
                  <p className={`text-sm font-medium ${getQualityColor(selectedSample.qualityScore)}`}>
                    {selectedSample.qualityScore.toFixed(1)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Call Rate</label>
                  <p className="text-sm text-gray-900">{(selectedSample.callRate * 100).toFixed(1)}%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 