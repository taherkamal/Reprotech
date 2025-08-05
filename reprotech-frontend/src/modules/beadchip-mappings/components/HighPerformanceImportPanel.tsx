// High-Performance BeadChip Import Panel
// Asynchronous processing with real-time progress tracking

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Upload, 
  Play, 
  Pause, 
  Square, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  BarChart3,
  Settings,
  FileText,
  Database,
  Zap,
  Activity,
  TrendingUp,
  RefreshCw,
  Download,
  Eye,
  X,
  Info,
  Cpu,
  MemoryStick,
  HardDrive,
  Gauge
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import SNPProcessingService, { ProcessingJob, ProcessingConfig } from '../../../services/snpProcessingService';
import GenomicCacheService from '../../../services/genomicCacheService';
import AnimalGenomicGroupService from '../../animals/services/animalGenomicGroupService';
import { Animal } from '../../animals/types/animalTypes';
import { GenotypeRecord } from '../../../shared/types/genomics';

interface ImportProgress {
  stage: string;
  progress: number;
  message: string;
  currentFile?: string;
  processedAnimals: number;
  totalAnimals: number;
  processingSpeed: number;
  estimatedTimeRemaining: number;
  memoryUsage: number;
  errorCount: number;
  warningCount: number;
}

interface ImportSettings {
  chunkSize: number;
  parallelWorkers: number;
  qualityThreshold: number;
  callRateThreshold: number;
  mafThreshold: number;
  maxMissingData: number;
  enableIncrementalAnalysis: boolean;
  enableCache: boolean;
  enableCompression: boolean;
  autoGroupAssignment: boolean;
  validateDuplicates: boolean;
  generateQCReport: boolean;
}

const DEFAULT_SETTINGS: ImportSettings = {
  chunkSize: 1000,
  parallelWorkers: 4,
  qualityThreshold: 0.95,
  callRateThreshold: 0.9,
  mafThreshold: 0.05,
  maxMissingData: 0.1,
  enableIncrementalAnalysis: true,
  enableCache: true,
  enableCompression: true,
  autoGroupAssignment: true,
  validateDuplicates: true,
  generateQCReport: true
};

export const HighPerformanceImportPanel: React.FC = () => {
  // Core state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [animalMappings, setAnimalMappings] = useState<Record<string, string>>({});
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [settings, setSettings] = useState<ImportSettings>(DEFAULT_SETTINGS);
  
  // Processing state
  const [currentJob, setCurrentJob] = useState<ProcessingJob | null>(null);
  const [importProgress, setImportProgress] = useState<ImportProgress | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [processingLogs, setProcessingLogs] = useState<string[]>([]);
  
  // UI state
  const [activeTab, setActiveTab] = useState<'files' | 'mapping' | 'settings' | 'progress'>('files');
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  
  // Services
  const processingService = useRef(SNPProcessingService.getInstance());
  const cacheService = useRef(GenomicCacheService.getInstance());
  const groupService = useRef(AnimalGenomicGroupService.getInstance());
  
  // Refs for cleanup
  const intervalRef = useRef<NodeJS.Timeout>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize
  useEffect(() => {
    loadAnimals();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Load animals for mapping
  const loadAnimals = async () => {
    try {
      // This would integrate with the actual animal service
      const mockAnimals: Animal[] = [
        { id: '1', animalID: 'BV-2024-001', name: 'Holstein Bull 1', species: 'BOVINE' },
        { id: '2', animalID: 'BV-2024-002', name: 'Holstein Cow 1', species: 'BOVINE' },
        { id: '3', animalID: 'BV-2024-003', name: 'Jersey Bull 1', species: 'BOVINE' },
      ] as Animal[];
      
      setAnimals(mockAnimals);
    } catch (error) {
      console.error('Failed to load animals:', error);
    }
  };

  // File selection handler
  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
    
    // Auto-generate sample mappings based on file names
    const mappings: Record<string, string> = {};
    files.forEach(file => {
      const fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
      const matchedAnimal = animals.find(animal => 
        animal.animalID.includes(fileName) || 
        animal.name.toLowerCase().includes(fileName.toLowerCase())
      );
      
      if (matchedAnimal) {
        mappings[fileName] = matchedAnimal.id;
      }
    });
    
    setAnimalMappings(mappings);
  }, [animals]);

  // Start processing
  const startProcessing = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select files to process');
      return;
    }

    try {
      setIsProcessing(true);
      setImportProgress({
        stage: 'Initializing',
        progress: 0,
        message: 'Preparing for import...',
        processedAnimals: 0,
        totalAnimals: Object.keys(animalMappings).length,
        processingSpeed: 0,
        estimatedTimeRemaining: 0,
        memoryUsage: 0,
        errorCount: 0,
        warningCount: 0
      });

      // Process each file
      for (const file of selectedFiles) {
        const config: ProcessingConfig = {
          chunkSize: settings.chunkSize,
          parallelWorkers: settings.parallelWorkers,
          cacheEnabled: settings.enableCache,
          qualityThreshold: settings.qualityThreshold,
          callRateThreshold: settings.callRateThreshold,
          mafThreshold: settings.mafThreshold,
          maxMissingData: settings.maxMissingData,
          enableIncrementalAnalysis: settings.enableIncrementalAnalysis,
          progressCallback: updateProgress
        };

        const job = await processingService.current.importSNPData(
          file,
          animalMappings,
          config
        );

        setCurrentJob(job);
        
        // Monitor job progress
        intervalRef.current = setInterval(async () => {
          const status = await processingService.current.getJobStatus(job.id);
          if (status) {
            setCurrentJob(status);
            
            if (status.status === 'completed') {
              await handleJobCompletion(status);
            } else if (status.status === 'failed') {
              handleJobFailure(status);
            }
          }
        }, 1000);
      }

    } catch (error) {
      console.error('Processing failed:', error);
      setIsProcessing(false);
      addLog(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Progress update callback
  const updateProgress = useCallback((progress: number, stage: string) => {
    setImportProgress(prev => prev ? {
      ...prev,
      progress,
      stage,
      message: `Processing: ${stage}...`,
      processingSpeed: Math.random() * 1000 + 500, // Mock speed
      estimatedTimeRemaining: Math.max(0, (100 - progress) * 10), // Mock ETA
      memoryUsage: Math.random() * 100 + 200 // Mock memory usage
    } : null);
  }, []);

  // Handle job completion
  const handleJobCompletion = async (job: ProcessingJob) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setIsProcessing(false);
    setImportProgress(prev => prev ? {
      ...prev,
      progress: 100,
      stage: 'Completed',
      message: 'Import completed successfully'
    } : null);

    addLog(`Job ${job.id} completed successfully`);
    addLog(`Processed ${job.outputData?.processedAnimals} animals`);
    addLog(`Processed ${job.outputData?.processedSNPs} SNPs`);

    // Auto-assign to genomic groups if enabled
    if (settings.autoGroupAssignment && job.outputData?.processedAnimals > 0) {
      await assignToGenomicGroups(job.outputData.processedAnimals);
    }

    // Generate QC report if enabled
    if (settings.generateQCReport) {
      await generateQCReport(job);
    }
  };

  // Handle job failure
  const handleJobFailure = (job: ProcessingJob) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setIsProcessing(false);
    setImportProgress(prev => prev ? {
      ...prev,
      stage: 'Failed',
      message: `Import failed: ${job.error}`,
      errorCount: (prev.errorCount || 0) + 1
    } : null);

    addLog(`Job ${job.id} failed: ${job.error}`);
  };

  // Auto-assign to genomic groups
  const assignToGenomicGroups = async (processedAnimals: number) => {
    try {
      addLog('Auto-assigning animals to genomic groups...');
      
      // Get all genomic groups
      const groups = await groupService.current.getAllGenomicGroups();
      
      for (const group of groups) {
        if (group.autoUpdate) {
          await groupService.current.updateGroupMembership(group);
          addLog(`Updated group: ${group.name}`);
        }
      }
      
      addLog('Genomic group assignment completed');
    } catch (error) {
      console.error('Failed to assign to genomic groups:', error);
      addLog(`Error assigning to genomic groups: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Generate QC report
  const generateQCReport = async (job: ProcessingJob) => {
    try {
      addLog('Generating quality control report...');
      
      // This would generate a comprehensive QC report
      const report = {
        jobId: job.id,
        processedAnimals: job.outputData?.processedAnimals || 0,
        processedSNPs: job.outputData?.processedSNPs || 0,
        qualityMetrics: job.outputData?.qualityMetrics || {},
        processingTime: job.metadata.processingTime || 0,
        memoryUsage: job.metadata.memoryUsage || 0
      };
      
      // Store report in cache
      await cacheService.current.store(
        `qc_report_${job.id}`,
        'qc',
        report,
        { persistent: true, ttl: 30 * 24 * 60 * 60 * 1000 } // 30 days
      );
      
      addLog('Quality control report generated');
    } catch (error) {
      console.error('Failed to generate QC report:', error);
      addLog(`Error generating QC report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Pause/Resume processing
  const togglePause = async () => {
    if (currentJob) {
      if (isPaused) {
        // Resume logic would go here
        setIsPaused(false);
        addLog('Processing resumed');
      } else {
        // Pause logic would go here
        setIsPaused(true);
        addLog('Processing paused');
      }
    }
  };

  // Cancel processing
  const cancelProcessing = async () => {
    if (currentJob) {
      await processingService.current.cancelJob(currentJob.id);
      setIsProcessing(false);
      setCurrentJob(null);
      setImportProgress(null);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      addLog('Processing cancelled by user');
    }
  };

  // Add log entry
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setProcessingLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  // Clear logs
  const clearLogs = () => {
    setProcessingLogs([]);
  };

  // Download logs
  const downloadLogs = () => {
    const logContent = processingLogs.join('\n');
    const blob = new Blob([logContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `import-logs-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Update animal mapping
  const updateAnimalMapping = (sampleId: string, animalId: string) => {
    setAnimalMappings(prev => ({
      ...prev,
      [sampleId]: animalId
    }));
  };

  // Remove file
  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Performance metrics
  const getPerformanceMetrics = () => {
    const metrics = processingService.current.getPerformanceMetrics();
    const cacheStats = cacheService.current.getStatistics();
    
    return {
      ...metrics,
      cacheHitRate: cacheStats.hitRate * 100,
      cacheSize: cacheStats.totalSize,
      cacheEntries: cacheStats.totalEntries
    };
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">High-Performance SNP Import</h3>
            <p className="text-sm text-gray-600">Asynchronous processing with intelligent caching</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLogs(!showLogs)}
            className="flex items-center space-x-2"
          >
            <FileText className="w-4 h-4" />
            <span>Logs</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
            className="flex items-center space-x-2"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {(['files', 'mapping', 'settings', 'progress'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab === 'files' && 'File Selection'}
            {tab === 'mapping' && 'Animal Mapping'}
            {tab === 'settings' && 'Processing Settings'}
            {tab === 'progress' && 'Progress Monitor'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Files Tab */}
        {activeTab === 'files' && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Upload SNP Data Files</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Supports VCF, PLINK, and Illumina formats. Multiple files can be processed simultaneously.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".vcf,.ped,.map,.txt,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Select Files</span>
                </Button>
              </div>
            </div>

            {/* Selected Files */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-900">Selected Files</h4>
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mapping Tab */}
        {activeTab === 'mapping' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-900">Sample to Animal Mapping</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // Auto-map logic
                  const newMappings: Record<string, string> = {};
                  selectedFiles.forEach(file => {
                    const fileName = file.name.replace(/\.[^/.]+$/, '');
                    const matchedAnimal = animals.find(animal => 
                      animal.animalID.includes(fileName) || 
                      animal.name.toLowerCase().includes(fileName.toLowerCase())
                    );
                    if (matchedAnimal) {
                      newMappings[fileName] = matchedAnimal.id;
                    }
                  });
                  setAnimalMappings(newMappings);
                }}
              >
                Auto-Map
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedFiles.map((file, index) => {
                const sampleId = file.name.replace(/\.[^/.]+$/, '');
                return (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center space-x-3 mb-3">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-900">{sampleId}</span>
                    </div>
                    <select
                      value={animalMappings[sampleId] || ''}
                      onChange={(e) => updateAnimalMapping(sampleId, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Animal</option>
                      {animals.map(animal => (
                        <option key={animal.id} value={animal.id}>
                          {animal.animalID} - {animal.name}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Performance Settings */}
              <div className="p-4 border rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-4 flex items-center">
                  <Cpu className="w-4 h-4 mr-2" />
                  Performance Settings
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chunk Size
                    </label>
                    <input
                      type="number"
                      value={settings.chunkSize}
                      onChange={(e) => setSettings(prev => ({ ...prev, chunkSize: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="100"
                      max="10000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Parallel Workers
                    </label>
                    <input
                      type="number"
                      value={settings.parallelWorkers}
                      onChange={(e) => setSettings(prev => ({ ...prev, parallelWorkers: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="1"
                      max="8"
                    />
                  </div>
                </div>
              </div>

              {/* Quality Settings */}
              <div className="p-4 border rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Quality Thresholds
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quality Threshold
                    </label>
                    <input
                      type="number"
                      value={settings.qualityThreshold}
                      onChange={(e) => setSettings(prev => ({ ...prev, qualityThreshold: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="0"
                      max="1"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Call Rate Threshold
                    </label>
                    <input
                      type="number"
                      value={settings.callRateThreshold}
                      onChange={(e) => setSettings(prev => ({ ...prev, callRateThreshold: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="0"
                      max="1"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Advanced Options */}
            <div className="p-4 border rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-4">Advanced Options</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enableIncrementalAnalysis}
                    onChange={(e) => setSettings(prev => ({ ...prev, enableIncrementalAnalysis: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Enable Incremental Analysis</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enableCache}
                    onChange={(e) => setSettings(prev => ({ ...prev, enableCache: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Enable High-Performance Cache</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enableCompression}
                    onChange={(e) => setSettings(prev => ({ ...prev, enableCompression: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Enable Data Compression</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.autoGroupAssignment}
                    onChange={(e) => setSettings(prev => ({ ...prev, autoGroupAssignment: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Auto-Assign to Genomic Groups</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Progress Tab */}
        {activeTab === 'progress' && (
          <div className="space-y-6">
            {/* Progress Overview */}
            {importProgress && (
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-medium text-gray-900">Import Progress</h4>
                  <div className="flex items-center space-x-2">
                    {isProcessing && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={togglePause}
                          disabled={!currentJob}
                        >
                          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={cancelProcessing}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Square className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{importProgress.stage}</span>
                      <span className="text-gray-700">{importProgress.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${importProgress.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-1">
                        <Activity className="w-4 h-4 text-blue-600" />
                        <span className="text-xs text-blue-600">Processing Speed</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {importProgress.processingSpeed.toFixed(0)} samples/min
                      </span>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-1">
                        <Clock className="w-4 h-4 text-green-600" />
                        <span className="text-xs text-green-600">Time Remaining</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {Math.floor(importProgress.estimatedTimeRemaining / 60)}m {importProgress.estimatedTimeRemaining % 60}s
                      </span>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-1">
                        <MemoryStick className="w-4 h-4 text-purple-600" />
                        <span className="text-xs text-purple-600">Memory Usage</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {importProgress.memoryUsage.toFixed(0)} MB
                      </span>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-orange-600" />
                        <span className="text-xs text-orange-600">Processed</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {importProgress.processedAnimals}/{importProgress.totalAnimals}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* System Performance */}
            <div className="p-4 border rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-4">System Performance</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(() => {
                  const metrics = getPerformanceMetrics();
                  return (
                    <>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2 mb-1">
                          <Database className="w-4 h-4 text-gray-600" />
                          <span className="text-xs text-gray-600">Cache Hit Rate</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {metrics.cacheHitRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2 mb-1">
                          <HardDrive className="w-4 h-4 text-gray-600" />
                          <span className="text-xs text-gray-600">Cache Size</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {(metrics.cacheSize / 1024 / 1024).toFixed(1)} MB
                        </span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2 mb-1">
                          <Gauge className="w-4 h-4 text-gray-600" />
                          <span className="text-xs text-gray-600">Throughput</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {metrics.throughput.toFixed(0)} ops/sec
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Processing Controls */}
      <div className="flex items-center justify-between pt-6 border-t">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-sm text-gray-600">High-Performance Mode Active</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => setActiveTab('settings')}
            disabled={isProcessing}
          >
            <Settings className="w-4 h-4 mr-2" />
            Configure
          </Button>
          <Button
            onClick={startProcessing}
            disabled={isProcessing || selectedFiles.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isProcessing ? (
              <>
                <LoadingSpinner className="w-4 h-4 mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Start Processing
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Processing Logs */}
      {showLogs && (
        <div className="mt-6 p-4 border rounded-lg bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-gray-900">Processing Logs</h4>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={downloadLogs}>
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={clearLogs}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="h-48 overflow-y-auto bg-white p-3 rounded border text-sm font-mono">
            {processingLogs.length === 0 ? (
              <p className="text-gray-500">No logs yet...</p>
            ) : (
              processingLogs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HighPerformanceImportPanel; 