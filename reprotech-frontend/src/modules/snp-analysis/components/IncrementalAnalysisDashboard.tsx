// Incremental Analysis Dashboard
// Real-time monitoring and management of incremental genomic analysis

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Activity, 
  TrendingUp, 
  RefreshCw, 
  Database, 
  Clock, 
  Zap,
  BarChart3,
  PieChart,
  Layers,
  GitBranch,
  CheckCircle,
  AlertCircle,
  XCircle,
  Play,
  Pause,
  Square,
  Settings,
  Eye,
  Download,
  Filter,
  Search,
  Calendar,
  Users,
  Hash,
  Server,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Battery
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import SNPProcessingService, { ProcessingJob } from '../../../services/snpProcessingService';
import GenomicCacheService from '../../../services/genomicCacheService';
import AnimalGenomicGroupService from '../../animals/services/animalGenomicGroupService';
import { 
  GenotypeRecord, 
  KinshipMatrix, 
  PCAResult, 
  QualityControlMetrics,
  GenomicAnalysisJob 
} from '../../../shared/types/genomics';

// Incremental analysis status
interface IncrementalAnalysisStatus {
  analysisId: string;
  type: 'kinship' | 'pca' | 'gwas' | 'parentage' | 'quality_control';
  status: 'up_to_date' | 'needs_update' | 'updating' | 'failed';
  lastUpdate: Date;
  nextScheduledUpdate: Date;
  affectedAnimals: string[];
  newAnimals: string[];
  removedAnimals: string[];
  changesSinceLastUpdate: number;
  estimatedUpdateTime: number;
  dependencies: string[];
  priority: 'high' | 'medium' | 'low';
  autoUpdate: boolean;
  errorMessage?: string;
}

// Performance metrics for incremental analysis
interface IncrementalPerformanceMetrics {
  totalAnalyses: number;
  upToDateAnalyses: number;
  needingUpdates: number;
  averageUpdateTime: number;
  dataEfficiency: number;
  cacheHitRate: number;
  incrementalSavings: number;
  systemLoad: number;
  memoryUsage: number;
  diskUsage: number;
  networkUsage: number;
  lastOptimization: Date;
}

// Analysis comparison data
interface AnalysisComparison {
  analysisType: string;
  previousVersion: {
    timestamp: Date;
    animalCount: number;
    resultsCount: number;
    processingTime: number;
    accuracy: number;
  };
  currentVersion: {
    timestamp: Date;
    animalCount: number;
    resultsCount: number;
    processingTime: number;
    accuracy: number;
  };
  changes: {
    newResults: number;
    modifiedResults: number;
    removedResults: number;
    significantChanges: number;
  };
  impact: 'high' | 'medium' | 'low';
  recommendation: string;
}

// Change detection result
interface ChangeDetectionResult {
  changeId: string;
  type: 'new_data' | 'modified_data' | 'removed_data' | 'quality_change';
  affectedAnalyses: string[];
  timestamp: Date;
  impact: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  affectedAnimals: string[];
  automaticUpdate: boolean;
  manualReview: boolean;
}

export const IncrementalAnalysisDashboard: React.FC = () => {
  // Core state
  const [analysisStatuses, setAnalysisStatuses] = useState<IncrementalAnalysisStatus[]>([]);
  const [performanceMetrics, setPerformanceMetrics] = useState<IncrementalPerformanceMetrics | null>(null);
  const [analysisComparisons, setAnalysisComparisons] = useState<AnalysisComparison[]>([]);
  const [changeDetections, setChangeDetections] = useState<ChangeDetectionResult[]>([]);
  const [activeJobs, setActiveJobs] = useState<ProcessingJob[]>([]);
  
  // UI state
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'needs_update' | 'updating' | 'failed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds
  
  // Services
  const processingService = useRef(SNPProcessingService.getInstance());
  const cacheService = useRef(GenomicCacheService.getInstance());
  const groupService = useRef(AnimalGenomicGroupService.getInstance());
  
  // Refs
  const refreshIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const statusUpdateRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Initialize dashboard
  useEffect(() => {
    loadInitialData();
    startRealTimeUpdates();
    
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
      if (statusUpdateRef.current) {
        clearInterval(statusUpdateRef.current);
      }
    };
  }, []);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh) {
      refreshIntervalRef.current = setInterval(() => {
        loadDashboardData();
      }, refreshInterval * 1000);
    } else {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    }
    
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [autoRefresh, refreshInterval]);

  // Load initial data
  const loadInitialData = async () => {
    try {
      await Promise.all([
        loadDashboardData(),
        loadPerformanceMetrics(),
        loadAnalysisComparisons(),
        loadChangeDetections()
      ]);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };

  // Load dashboard data
  const loadDashboardData = async () => {
    try {
      const statuses = await generateMockAnalysisStatuses();
      setAnalysisStatuses(statuses);
      
      const jobs = await loadActiveJobs();
      setActiveJobs(jobs);
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  // Load performance metrics
  const loadPerformanceMetrics = async () => {
    try {
      const processingMetrics = processingService.current.getPerformanceMetrics();
      const cacheStats = cacheService.current.getStatistics();
      
      const metrics: IncrementalPerformanceMetrics = {
        totalAnalyses: 12,
        upToDateAnalyses: 8,
        needingUpdates: 3,
        averageUpdateTime: 45.2,
        dataEfficiency: 0.85,
        cacheHitRate: cacheStats.hitRate || 0.92,
        incrementalSavings: 0.68,
        systemLoad: 0.45,
        memoryUsage: 0.62,
        diskUsage: 0.38,
        networkUsage: 0.25,
        lastOptimization: new Date(Date.now() - 2 * 60 * 60 * 1000)
      };
      
      setPerformanceMetrics(metrics);
    } catch (error) {
      console.error('Failed to load performance metrics:', error);
    }
  };

  // Load analysis comparisons
  const loadAnalysisComparisons = async () => {
    try {
      const comparisons: AnalysisComparison[] = [
        {
          analysisType: 'kinship',
          previousVersion: {
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
            animalCount: 1245,
            resultsCount: 775753,
            processingTime: 320.5,
            accuracy: 0.94
          },
          currentVersion: {
            timestamp: new Date(),
            animalCount: 1267,
            resultsCount: 802589,
            processingTime: 28.3,
            accuracy: 0.945
          },
          changes: {
            newResults: 26836,
            modifiedResults: 1234,
            removedResults: 0,
            significantChanges: 156
          },
          impact: 'medium',
          recommendation: 'Incremental update saved 91% processing time'
        },
        {
          analysisType: 'pca',
          previousVersion: {
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
            animalCount: 1245,
            resultsCount: 3735,
            processingTime: 185.2,
            accuracy: 0.92
          },
          currentVersion: {
            timestamp: new Date(),
            animalCount: 1267,
            resultsCount: 3801,
            processingTime: 22.1,
            accuracy: 0.925
          },
          changes: {
            newResults: 66,
            modifiedResults: 23,
            removedResults: 0,
            significantChanges: 12
          },
          impact: 'low',
          recommendation: 'Minor changes detected, update completed efficiently'
        }
      ];
      
      setAnalysisComparisons(comparisons);
    } catch (error) {
      console.error('Failed to load analysis comparisons:', error);
    }
  };

  // Load change detections
  const loadChangeDetections = async () => {
    try {
      const changes: ChangeDetectionResult[] = [
        {
          changeId: 'change_001',
          type: 'new_data',
          affectedAnalyses: ['kinship', 'pca', 'parentage'],
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          impact: 'high',
          description: '22 new animals added with high-quality SNP data',
          affectedAnimals: ['BV-2024-1245', 'BV-2024-1246', 'BV-2024-1247'],
          automaticUpdate: true,
          manualReview: false
        },
        {
          changeId: 'change_002',
          type: 'quality_change',
          affectedAnalyses: ['quality_control'],
          timestamp: new Date(Date.now() - 45 * 60 * 1000),
          impact: 'medium',
          description: 'Quality metrics improved for 15 animals after re-processing',
          affectedAnimals: ['BV-2024-1001', 'BV-2024-1002'],
          automaticUpdate: false,
          manualReview: true
        },
        {
          changeId: 'change_003',
          type: 'modified_data',
          affectedAnalyses: ['gwas'],
          timestamp: new Date(Date.now() - 60 * 60 * 1000),
          impact: 'low',
          description: 'Minor annotation updates for 5 SNP markers',
          affectedAnimals: [],
          automaticUpdate: true,
          manualReview: false
        }
      ];
      
      setChangeDetections(changes);
    } catch (error) {
      console.error('Failed to load change detections:', error);
    }
  };

  // Load active jobs
  const loadActiveJobs = async (): Promise<ProcessingJob[]> => {
    // Mock active jobs
    return [
      {
        id: 'job_001',
        type: 'analysis',
        status: 'running',
        progress: 65,
        startTime: new Date(Date.now() - 2 * 60 * 1000),
        inputData: { analysisType: 'kinship', newData: [] },
        priority: 'high',
        metadata: {
          animalCount: 1267,
          snpCount: 54609,
          fileSize: 0
        }
      },
      {
        id: 'job_002',
        type: 'analysis',
        status: 'pending',
        progress: 0,
        startTime: new Date(),
        inputData: { analysisType: 'pca', newData: [] },
        priority: 'medium',
        metadata: {
          animalCount: 1267,
          snpCount: 54609,
          fileSize: 0
        }
      }
    ];
  };

  // Generate mock analysis statuses
  const generateMockAnalysisStatuses = async (): Promise<IncrementalAnalysisStatus[]> => {
    return [
      {
        analysisId: 'kinship_analysis',
        type: 'kinship',
        status: 'updating',
        lastUpdate: new Date(Date.now() - 2 * 60 * 1000),
        nextScheduledUpdate: new Date(Date.now() + 4 * 60 * 60 * 1000),
        affectedAnimals: ['BV-2024-1245', 'BV-2024-1246', 'BV-2024-1247'],
        newAnimals: ['BV-2024-1245', 'BV-2024-1246'],
        removedAnimals: [],
        changesSinceLastUpdate: 22,
        estimatedUpdateTime: 45,
        dependencies: ['genotype_data', 'quality_control'],
        priority: 'high',
        autoUpdate: true
      },
      {
        analysisId: 'pca_analysis',
        type: 'pca',
        status: 'needs_update',
        lastUpdate: new Date(Date.now() - 12 * 60 * 60 * 1000),
        nextScheduledUpdate: new Date(Date.now() + 30 * 60 * 1000),
        affectedAnimals: ['BV-2024-1245', 'BV-2024-1246', 'BV-2024-1247'],
        newAnimals: ['BV-2024-1245', 'BV-2024-1246'],
        removedAnimals: [],
        changesSinceLastUpdate: 22,
        estimatedUpdateTime: 25,
        dependencies: ['genotype_data', 'kinship_analysis'],
        priority: 'medium',
        autoUpdate: true
      },
      {
        analysisId: 'gwas_analysis',
        type: 'gwas',
        status: 'up_to_date',
        lastUpdate: new Date(Date.now() - 30 * 60 * 1000),
        nextScheduledUpdate: new Date(Date.now() + 6 * 60 * 60 * 1000),
        affectedAnimals: [],
        newAnimals: [],
        removedAnimals: [],
        changesSinceLastUpdate: 0,
        estimatedUpdateTime: 0,
        dependencies: ['genotype_data', 'phenotype_data'],
        priority: 'low',
        autoUpdate: false
      },
      {
        analysisId: 'parentage_analysis',
        type: 'parentage',
        status: 'failed',
        lastUpdate: new Date(Date.now() - 60 * 60 * 1000),
        nextScheduledUpdate: new Date(Date.now() + 2 * 60 * 60 * 1000),
        affectedAnimals: ['BV-2024-1245'],
        newAnimals: ['BV-2024-1245'],
        removedAnimals: [],
        changesSinceLastUpdate: 1,
        estimatedUpdateTime: 15,
        dependencies: ['genotype_data', 'kinship_analysis'],
        priority: 'high',
        autoUpdate: true,
        errorMessage: 'Insufficient reference data for parentage assignment'
      },
      {
        analysisId: 'quality_control',
        type: 'quality_control',
        status: 'up_to_date',
        lastUpdate: new Date(Date.now() - 15 * 60 * 1000),
        nextScheduledUpdate: new Date(Date.now() + 2 * 60 * 60 * 1000),
        affectedAnimals: [],
        newAnimals: [],
        removedAnimals: [],
        changesSinceLastUpdate: 0,
        estimatedUpdateTime: 0,
        dependencies: ['genotype_data'],
        priority: 'high',
        autoUpdate: true
      }
    ];
  };

  // Start real-time updates
  const startRealTimeUpdates = () => {
    statusUpdateRef.current = setInterval(() => {
      // Simulate real-time status updates
      setAnalysisStatuses(prev => 
        prev.map(status => {
          if (status.status === 'updating') {
            // Simulate progress
            const now = new Date();
            const elapsed = now.getTime() - status.lastUpdate.getTime();
            const progress = Math.min(100, (elapsed / (status.estimatedUpdateTime * 1000)) * 100);
            
            if (progress >= 100) {
              return {
                ...status,
                status: 'up_to_date',
                lastUpdate: now,
                changesSinceLastUpdate: 0
              };
            }
          }
          return status;
        })
      );
    }, 5000);
  };

  // Trigger manual update
  const triggerManualUpdate = async (analysisId: string) => {
    try {
      setAnalysisStatuses(prev => 
        prev.map(status => 
          status.analysisId === analysisId 
            ? { ...status, status: 'updating', lastUpdate: new Date() }
            : status
        )
      );
      
      // This would trigger the actual incremental analysis
      const job = await processingService.current.runIncrementalAnalysis(
        analysisId.split('_')[0] as 'kinship' | 'pca' | 'gwas' | 'parentage'
      );
      
      console.log(`Started manual update for ${analysisId}:`, job);
    } catch (error) {
      console.error(`Failed to trigger manual update for ${analysisId}:`, error);
    }
  };

  // Pause/Resume auto-updates
  const toggleAutoUpdate = async (analysisId: string) => {
    setAnalysisStatuses(prev => 
      prev.map(status => 
        status.analysisId === analysisId 
          ? { ...status, autoUpdate: !status.autoUpdate }
          : status
      )
    );
  };

  // Filter analyses
  const filteredAnalyses = analysisStatuses.filter(analysis => {
    const matchesFilter = filterType === 'all' || analysis.status === filterType;
    const matchesSearch = searchTerm === '' || 
      analysis.analysisId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'up_to_date': return 'text-green-600 bg-green-50';
      case 'needs_update': return 'text-yellow-600 bg-yellow-50';
      case 'updating': return 'text-blue-600 bg-blue-50';
      case 'failed': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'up_to_date': return <CheckCircle className="w-4 h-4" />;
      case 'needs_update': return <AlertCircle className="w-4 h-4" />;
      case 'updating': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'failed': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  // Get analysis type icon
  const getAnalysisIcon = (type: string) => {
    switch (type) {
      case 'kinship': return <Users className="w-4 h-4" />;
      case 'pca': return <BarChart3 className="w-4 h-4" />;
      case 'gwas': return <Activity className="w-4 h-4" />;
      case 'parentage': return <GitBranch className="w-4 h-4" />;
      case 'quality_control': return <CheckCircle className="w-4 h-4" />;
      default: return <Database className="w-4 h-4" />;
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  // Get impact color
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Layers className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Incremental Analysis Dashboard</h2>
            <p className="text-gray-600">Real-time monitoring of genomic analysis updates</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <span className="text-sm text-gray-600">
              {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Performance Overview */}
      {performanceMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Total Analyses</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">{performanceMetrics.totalAnalyses}</span>
            </div>
            <div className="text-xs text-gray-500">
              {performanceMetrics.upToDateAnalyses} up-to-date, {performanceMetrics.needingUpdates} need updates
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-gray-700">Efficiency</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {(performanceMetrics.incrementalSavings * 100).toFixed(0)}%
              </span>
            </div>
            <div className="text-xs text-gray-500">
              Time saved vs full recomputation
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">Avg Update Time</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {performanceMetrics.averageUpdateTime.toFixed(0)}s
              </span>
            </div>
            <div className="text-xs text-gray-500">
              Per incremental analysis
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Server className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-gray-700">Cache Hit Rate</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {(performanceMetrics.cacheHitRate * 100).toFixed(0)}%
              </span>
            </div>
            <div className="text-xs text-gray-500">
              Data served from cache
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Analysis Status</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadDashboardData()}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
        
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search analyses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as typeof filterType)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="needs_update">Needs Update</option>
              <option value="updating">Updating</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Analysis List */}
        <div className="space-y-2">
          {filteredAnalyses.map((analysis) => (
            <div
              key={analysis.analysisId}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {getAnalysisIcon(analysis.type)}
                  <span className="font-medium text-gray-900">
                    {analysis.type.charAt(0).toUpperCase() + analysis.type.slice(1)} Analysis
                  </span>
                </div>
                
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs ${getStatusColor(analysis.status)}`}>
                  {getStatusIcon(analysis.status)}
                  <span>{analysis.status.replace('_', ' ')}</span>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Users className="w-3 h-3" />
                    <span>{analysis.affectedAnimals.length} animals</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(analysis.lastUpdate).toLocaleTimeString()}</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${getPriorityColor(analysis.priority)}`}>
                    <AlertCircle className="w-3 h-3" />
                    <span>{analysis.priority}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {analysis.changesSinceLastUpdate > 0 && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {analysis.changesSinceLastUpdate} changes
                  </span>
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleAutoUpdate(analysis.analysisId)}
                  className={analysis.autoUpdate ? 'text-green-600' : 'text-gray-400'}
                >
                  {analysis.autoUpdate ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => triggerManualUpdate(analysis.analysisId)}
                  disabled={analysis.status === 'updating'}
                >
                  {analysis.status === 'updating' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedAnalysis(analysis.analysisId)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Changes */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Changes</h3>
        <div className="space-y-3">
          {changeDetections.map((change) => (
            <div key={change.changeId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${getImpactColor(change.impact).split(' ')[0]}`}></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{change.description}</p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>{change.type.replace('_', ' ')}</span>
                    <span>•</span>
                    <span>{change.affectedAnalyses.length} analyses affected</span>
                    <span>•</span>
                    <span>{new Date(change.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs ${getImpactColor(change.impact)}`}>
                  {change.impact}
                </span>
                {change.manualReview && (
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-1" />
                    Review
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Jobs */}
      {activeJobs.length > 0 && (
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Jobs</h3>
          <div className="space-y-3">
            {activeJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <Activity className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">
                        {job.inputData.analysisType} Analysis
                      </span>
                      <span className="text-xs text-gray-500">({job.id})</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-900">{job.progress}%</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => processingService.current.cancelJob(job.id)}
                  >
                    <Square className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* System Resources */}
      {performanceMetrics && (
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Resources</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-3">
              <Cpu className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">CPU Usage</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${performanceMetrics.systemLoad * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {(performanceMetrics.systemLoad * 100).toFixed(0)}%
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <MemoryStick className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Memory Usage</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${performanceMetrics.memoryUsage * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {(performanceMetrics.memoryUsage * 100).toFixed(0)}%
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <HardDrive className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Disk Usage</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${performanceMetrics.diskUsage * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {(performanceMetrics.diskUsage * 100).toFixed(0)}%
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Wifi className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Network Usage</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="bg-orange-600 h-2 rounded-full"
                    style={{ width: `${performanceMetrics.networkUsage * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {(performanceMetrics.networkUsage * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncrementalAnalysisDashboard; 
