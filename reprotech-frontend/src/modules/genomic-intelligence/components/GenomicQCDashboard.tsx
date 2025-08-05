// Genomic QC Dashboard Component
// Step 3.10: Genomic Data QC Dashboard

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  XCircle, 
  CheckCircle, 
  Settings, 
  Play, 
  Download, 
  Flag,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  Database,
  Filter,
  Search,
  RefreshCw,
  FileText,
  Users,
  Activity,
  Eye,
  Edit,
  Trash2,
  Plus,
  Minus
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import GenomicQCService from '@/services/genomicQCService';
import { 
  GenomicQCMetrics, 
  QCThresholds, 
  QCFlag, 
  QCDataset, 
  QCSummaryStats, 
  QCHistogramData,
  QCExportOptions,
  QC_STATUS_CONFIG,
  QC_PERMISSIONS,
  QCPermissionRole
} from '@/shared/types/genomicQC';
import { 
  THRESHOLD_VALIDATION,
  QC_COLOR_SCHEMES,
  DEFAULT_QC_CONFIG,
  QC_REPORT_TEMPLATES
} from '@/shared/data/qcThresholds';

interface GenomicQCDashboardProps {
  className?: string;
}

const GenomicQCDashboard: React.FC<GenomicQCDashboardProps> = ({ className }) => {
  // State management
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'thresholds' | 'flags' | 'export'>('overview');
  const [datasets, setDatasets] = useState<QCDataset[]>([]);
  const [currentDataset, setCurrentDataset] = useState<QCDataset | null>(null);
  const [metrics, setMetrics] = useState<GenomicQCMetrics[]>([]);
  const [flags, setFlags] = useState<QCFlag[]>([]);
  const [thresholds, setThresholds] = useState<QCThresholds>({
    callRateMin: 98,
    missingRateMax: 2,
    heterozygosityMin: 25,
    heterozygosityMax: 55,
    allowMultiAllelic: false,
    allowDuplicates: false,
    minMAF: 0.01,
    maxProblematicLoci: 0
  });
  const [summaryStats, setSummaryStats] = useState<QCSummaryStats | null>(null);
  const [histogramData, setHistogramData] = useState<QCHistogramData | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PASS' | 'WARN' | 'FAIL'>('ALL');
  const [selectedAnimals, setSelectedAnimals] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [userRole] = useState<QCPermissionRole>('genomics_manager'); // Mock user role

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [datasetsData, metricsData, flagsData, statsData, histData] = await Promise.all([
        GenomicQCService.getDatasets(),
        GenomicQCService.getQCMetrics(),
        GenomicQCService.getQCFlags(),
        GenomicQCService.getSummaryStats(),
        GenomicQCService.getHistogramData()
      ]);
      
      setDatasets(datasetsData);
      setCurrentDataset(datasetsData[0] || null);
      setMetrics(metricsData);
      setFlags(flagsData);
      setSummaryStats(statsData);
      setHistogramData(histData);
    } catch (error) {
      console.error('Error loading QC data:', error);
    }
  };

  // Filter metrics based on search and status
  const filteredMetrics = useMemo(() => {
    let filtered = [...metrics];
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(metric => 
        metric.animalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        metric.animalId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        metric.internalNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(metric => metric.qcStatus === statusFilter);
    }
    
    return filtered;
  }, [metrics, searchQuery, statusFilter]);

  // Check user permissions
  const hasPermission = (action: keyof typeof QC_PERMISSIONS.admin) => {
    return QC_PERMISSIONS[userRole]?.[action] || false;
  };

  // Handle dataset change
  const handleDatasetChange = async (datasetId: string) => {
    try {
      await GenomicQCService.setCurrentDataset(datasetId);
      await loadInitialData();
    } catch (error) {
      console.error('Error changing dataset:', error);
    }
  };

  // Handle QC analysis run
  const handleRunQC = async () => {
    if (!currentDataset || !hasPermission('canRunQC')) return;
    
    setIsRunning(true);
    try {
      await GenomicQCService.runQCAnalysis(currentDataset.id, thresholds);
      await loadInitialData();
    } catch (error) {
      console.error('Error running QC analysis:', error);
    } finally {
      setIsRunning(false);
    }
  };

  // Handle threshold update
  const handleUpdateThresholds = async (newThresholds: QCThresholds) => {
    if (!hasPermission('canChangeThresholds')) return;
    
    try {
      await GenomicQCService.updateThresholds(newThresholds, userRole);
      setThresholds(newThresholds);
      await loadInitialData();
    } catch (error) {
      console.error('Error updating thresholds:', error);
    }
  };

  // Handle flag creation
  const handleCreateFlag = async (animalId: string, flagType: QCFlag['flagType'], reason: string) => {
    if (!hasPermission('canFlag')) return;
    
    try {
      await GenomicQCService.addQCFlag({
        animalId,
        flagType,
        reason,
        flaggedBy: userRole,
        resolved: false,
        notes: `Manual flag created from QC dashboard`
      });
      await loadInitialData();
    } catch (error) {
      console.error('Error creating flag:', error);
    }
  };

  // Handle export
  const handleExport = async (options: QCExportOptions) => {
    if (!hasPermission('canExport')) return;
    
    try {
      const filename = await GenomicQCService.exportQCData(options);
      // Mock download
      console.log('Export completed:', filename);
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  // Get status badge styling
  const getStatusBadge = (status: 'PASS' | 'WARN' | 'FAIL') => {
    const config = QC_STATUS_CONFIG[status];
    return (
      <Badge 
        variant="secondary" 
        className={`${config.bgColor} ${config.textColor} border-none`}
      >
        <span className="mr-1">{config.icon}</span>
        {config.label}
      </Badge>
    );
  };

  // Render QC Summary Widgets
  const renderSummaryWidgets = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Pass Rate</p>
            <p className="text-2xl font-bold text-green-600">{summaryStats?.passRate.toFixed(1)}%</p>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm text-gray-500">
            <TrendingUp className="w-4 h-4 mr-1" />
            <span>{summaryStats?.passedAnimals} passed</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Failed Animals</p>
            <p className="text-2xl font-bold text-red-600">{summaryStats?.failedAnimals}</p>
          </div>
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <XCircle className="w-6 h-6 text-red-600" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm text-gray-500">
            <TrendingDown className="w-4 h-4 mr-1" />
            <span>{summaryStats?.warnedAnimals} warned</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Avg Call Rate</p>
            <p className="text-2xl font-bold text-blue-600">{summaryStats?.avgCallRate.toFixed(1)}%</p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm text-gray-500">
            <Activity className="w-4 h-4 mr-1" />
            <span>{summaryStats?.avgHeterozygosity.toFixed(1)}% heterozygosity</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Multi-allelic SNPs</p>
            <p className="text-2xl font-bold text-orange-600">{summaryStats?.totalMultiAllelicSNPs}</p>
          </div>
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="w-4 h-4 mr-1" />
            <span>{summaryStats?.avgProcessingTime}ms avg</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Render QC Metrics Table
  const renderMetricsTable = () => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-6 border-b">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h3 className="text-lg font-semibold text-gray-900">QC Metrics</h3>
          
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search animals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Status</option>
              <option value="PASS">Pass</option>
              <option value="WARN">Warn</option>
              <option value="FAIL">Fail</option>
            </select>
            
            {/* Advanced Filters Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Filters
            </Button>
            
            {/* Run QC Button */}
            {hasPermission('canRunQC') && (
              <Button
                onClick={handleRunQC}
                disabled={isRunning}
                className="flex items-center gap-2"
              >
                {isRunning ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Run QC
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Animal
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total SNPs
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Call Rate
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Missing %
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Heterozygosity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Issues
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredMetrics.map((metric) => (
              <tr key={metric.animalId} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{metric.animalName}</div>
                      <div className="text-sm text-gray-500">{metric.animalId}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {metric.totalSNPs.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900">{metric.callRate}%</span>
                    <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${metric.callRate}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {metric.missingRate}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {metric.heterozygosity}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex flex-wrap gap-1">
                    {metric.duplicateSNPs > 0 && (
                      <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                        {metric.duplicateSNPs} dups
                      </Badge>
                    )}
                    {metric.multiAllelicLoci > 0 && (
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                        {metric.multiAllelicLoci} multi
                      </Badge>
                    )}
                    {metric.problematicLoci > 0 && (
                      <Badge variant="secondary" className="bg-red-100 text-red-800">
                        {metric.problematicLoci} problem
                      </Badge>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(metric.qcStatus)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {/* View details */}}
                      className="flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </Button>
                    {hasPermission('canFlag') && metric.qcStatus !== 'PASS' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCreateFlag(metric.animalId, 'NEEDS_REVIEW', 'Manual review requested')}
                        className="flex items-center gap-1"
                      >
                        <Flag className="w-3 h-3" />
                        Flag
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Render QC Thresholds Panel
  const renderThresholdsPanel = () => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold text-gray-900">QC Thresholds</h3>
        <p className="text-sm text-gray-500 mt-1">Configure quality control thresholds for analysis</p>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Call Rate Threshold */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Minimum Call Rate (%)
            </label>
            <input
              type="number"
              value={thresholds.callRateMin}
              onChange={(e) => setThresholds({...thresholds, callRateMin: parseFloat(e.target.value)})}
              min={THRESHOLD_VALIDATION.callRateMin.min}
              max={THRESHOLD_VALIDATION.callRateMin.max}
              step={THRESHOLD_VALIDATION.callRateMin.step}
              disabled={!hasPermission('canChangeThresholds')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500">{THRESHOLD_VALIDATION.callRateMin.description}</p>
          </div>

          {/* Missing Rate Threshold */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Maximum Missing Rate (%)
            </label>
            <input
              type="number"
              value={thresholds.missingRateMax}
              onChange={(e) => setThresholds({...thresholds, missingRateMax: parseFloat(e.target.value)})}
              min={THRESHOLD_VALIDATION.missingRateMax.min}
              max={THRESHOLD_VALIDATION.missingRateMax.max}
              step={THRESHOLD_VALIDATION.missingRateMax.step}
              disabled={!hasPermission('canChangeThresholds')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500">{THRESHOLD_VALIDATION.missingRateMax.description}</p>
          </div>

          {/* Heterozygosity Min */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Minimum Heterozygosity (%)
            </label>
            <input
              type="number"
              value={thresholds.heterozygosityMin}
              onChange={(e) => setThresholds({...thresholds, heterozygosityMin: parseFloat(e.target.value)})}
              min={THRESHOLD_VALIDATION.heterozygosityMin.min}
              max={THRESHOLD_VALIDATION.heterozygosityMin.max}
              step={THRESHOLD_VALIDATION.heterozygosityMin.step}
              disabled={!hasPermission('canChangeThresholds')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500">{THRESHOLD_VALIDATION.heterozygosityMin.description}</p>
          </div>

          {/* Heterozygosity Max */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Maximum Heterozygosity (%)
            </label>
            <input
              type="number"
              value={thresholds.heterozygosityMax}
              onChange={(e) => setThresholds({...thresholds, heterozygosityMax: parseFloat(e.target.value)})}
              min={THRESHOLD_VALIDATION.heterozygosityMax.min}
              max={THRESHOLD_VALIDATION.heterozygosityMax.max}
              step={THRESHOLD_VALIDATION.heterozygosityMax.step}
              disabled={!hasPermission('canChangeThresholds')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500">{THRESHOLD_VALIDATION.heterozygosityMax.description}</p>
          </div>

          {/* Boolean Settings */}
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="allowMultiAllelic"
                checked={thresholds.allowMultiAllelic}
                onChange={(e) => setThresholds({...thresholds, allowMultiAllelic: e.target.checked})}
                disabled={!hasPermission('canChangeThresholds')}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="allowMultiAllelic" className="ml-2 block text-sm text-gray-700">
                Allow multi-allelic loci
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="allowDuplicates"
                checked={thresholds.allowDuplicates}
                onChange={(e) => setThresholds({...thresholds, allowDuplicates: e.target.checked})}
                disabled={!hasPermission('canChangeThresholds')}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="allowDuplicates" className="ml-2 block text-sm text-gray-700">
                Allow duplicate SNPs
              </label>
            </div>
          </div>

          {/* MAF Threshold */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Minimum MAF
            </label>
            <input
              type="number"
              value={thresholds.minMAF}
              onChange={(e) => setThresholds({...thresholds, minMAF: parseFloat(e.target.value)})}
              min={THRESHOLD_VALIDATION.minMAF.min}
              max={THRESHOLD_VALIDATION.minMAF.max}
              step={THRESHOLD_VALIDATION.minMAF.step}
              disabled={!hasPermission('canChangeThresholds')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500">{THRESHOLD_VALIDATION.minMAF.description}</p>
          </div>
        </div>

        {hasPermission('canChangeThresholds') && (
          <div className="mt-6 flex justify-end">
            <Button
              onClick={() => handleUpdateThresholds(thresholds)}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Update Thresholds
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  // Render main content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {renderSummaryWidgets()}
            {renderMetricsTable()}
          </div>
        );
      case 'metrics':
        return renderMetricsTable();
      case 'thresholds':
        return renderThresholdsPanel();
      case 'flags':
        return (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">QC Flags</h3>
            <p className="text-gray-500">Flag management interface coming soon...</p>
          </div>
        );
      case 'export':
        return (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export QC Data</h3>
            <p className="text-gray-500">Export functionality coming soon...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Genomic QC Dashboard</h1>
          <p className="text-gray-500 mt-1">Monitor and manage genomic data quality control</p>
        </div>
        
        {/* Dataset Selector */}
        <div className="flex items-center gap-4 mt-4 lg:mt-0">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-gray-500" />
            <select
              value={currentDataset?.id || ''}
              onChange={(e) => handleDatasetChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {datasets.map(dataset => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name} ({dataset.species})
                </option>
              ))}
            </select>
          </div>
          
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {currentDataset?.totalAnimals || 0} animals
          </Badge>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('metrics')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'metrics'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Metrics
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('thresholds')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'thresholds'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Thresholds
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('flags')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'flags'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4" />
              Flags
              {flags.filter(f => !f.resolved).length > 0 && (
                <Badge variant="secondary" className="bg-red-100 text-red-800 ml-1">
                  {flags.filter(f => !f.resolved).length}
                </Badge>
              )}
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('export')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'export'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </div>
          </button>
        </nav>
      </div>

      {/* Content */}
      {renderContent()}
    </div>
  );
};

export default GenomicQCDashboard; 