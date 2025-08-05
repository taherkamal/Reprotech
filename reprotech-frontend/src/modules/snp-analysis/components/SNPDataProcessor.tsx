import React, { useState, useEffect } from 'react';
import { Upload, FileText, Play, Pause, Check, X, AlertCircle, BarChart3, Download, Settings, RefreshCw, Database, TrendingUp, Filter } from 'lucide-react';

interface SNPDataFile {
  id: string;
  filename: string;
  size: number;
  uploadDate: Date;
  format: 'VCF' | 'PLINK' | 'ILLUMINA' | 'CUSTOM';
  species: 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'PORCINE';
  sampleCount: number;
  snpCount: number;
  processingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR' | 'CANCELLED';
  qualityScore: number;
  metadata: FileMetadata;
  processingLogs: ProcessingLog[];
}

interface FileMetadata {
  genomeAssembly: string;
  platform: string;
  sequencingDate: Date;
  laboratoryId: string;
  contactInfo: string;
  notes?: string;
}

interface ProcessingLog {
  id: string;
  timestamp: Date;
  level: 'INFO' | 'WARNING' | 'ERROR';
  message: string;
  details?: string;
}

interface ProcessingJob {
  id: string;
  fileId: string;
  jobType: 'QUALITY_CONTROL' | 'GENOTYPE_CALLING' | 'ANNOTATION' | 'ASSOCIATION' | 'KINSHIP' | 'POPULATION_STRUCTURE';
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  startTime?: Date;
  endTime?: Date;
  progress: number;
  parameters: ProcessingParameters;
  results?: ProcessingResults;
  error?: string;
}

interface ProcessingParameters {
  qualityThreshold: number;
  mafThreshold: number;
  callRateThreshold: number;
  hwePvalue: number;
  ldPruning: boolean;
  populationStructure: boolean;
  kinshipAnalysis: boolean;
  annotateVariants: boolean;
  customFilters: string[];
}

interface ProcessingResults {
  qualityMetrics: QualityMetrics;
  filteredSNPs: number;
  passedSNPs: number;
  sampleStats: SampleStatistics[];
  variantAnnotations?: VariantAnnotation[];
  populationStats?: PopulationStatistics;
  kinshipMatrix?: KinshipMatrix;
}

interface QualityMetrics {
  totalSNPs: number;
  passedSNPs: number;
  failedSNPs: number;
  averageCallRate: number;
  averageQualityScore: number;
  transitionTransversionRatio: number;
  heterozygosityRate: number;
  inbreedingCoefficient: number;
}

interface SampleStatistics {
  sampleId: string;
  callRate: number;
  qualityScore: number;
  heterozygosityRate: number;
  inbreedingCoefficient: number;
  sex: 'MALE' | 'FEMALE' | 'UNKNOWN';
  breed?: string;
  outlier: boolean;
}

interface VariantAnnotation {
  snpId: string;
  chromosome: string;
  position: number;
  referenceAllele: string;
  alternateAllele: string;
  geneSymbol?: string;
  consequence: string;
  impact: 'HIGH' | 'MODERATE' | 'LOW' | 'MODIFIER';
  clinicalSignificance?: string;
  functionalClass: string;
}

interface PopulationStatistics {
  principalComponents: number[][];
  eigenvalues: number[];
  varianceExplained: number[];
  clusters: PopulationCluster[];
  fstValues: number[][];
}

interface PopulationCluster {
  id: string;
  name: string;
  samples: string[];
  centroid: number[];
  withinClusterVariance: number;
}

interface KinshipMatrix {
  sampleIds: string[];
  matrix: number[][];
  averageKinship: number;
  relationships: RelationshipPair[];
}

interface RelationshipPair {
  sample1: string;
  sample2: string;
  kinshipCoefficient: number;
  relationship: 'IDENTICAL' | 'PARENT_OFFSPRING' | 'FULL_SIBLING' | 'HALF_SIBLING' | 'COUSIN' | 'UNRELATED';
}

interface ProcessingStats {
  totalFiles: number;
  processingFiles: number;
  completedFiles: number;
  failedFiles: number;
  totalSNPs: number;
  totalSamples: number;
  averageProcessingTime: number;
  storageUsed: number;
}

const SNPDataProcessor: React.FC = () => {
  const [files, setFiles] = useState<SNPDataFile[]>([]);
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [selectedFile, setSelectedFile] = useState<SNPDataFile | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [processingParams, setProcessingParams] = useState<ProcessingParameters>({
    qualityThreshold: 20,
    mafThreshold: 0.05,
    callRateThreshold: 0.95,
    hwePvalue: 0.001,
    ldPruning: true,
    populationStructure: true,
    kinshipAnalysis: true,
    annotateVariants: true,
    customFilters: []
  });
  const [stats, setStats] = useState<ProcessingStats>({
    totalFiles: 0,
    processingFiles: 0,
    completedFiles: 0,
    failedFiles: 0,
    totalSNPs: 0,
    totalSamples: 0,
    averageProcessingTime: 0,
    storageUsed: 0
  });
  const [filter, setFilter] = useState({
    status: 'ALL',
    species: 'ALL',
    format: 'ALL'
  });

  // Mock data for demonstration
  const mockFiles: SNPDataFile[] = [
    {
      id: 'F001',
      filename: 'bovine_panel_v3.vcf',
      size: 1048576000, // 1GB
      uploadDate: new Date('2024-01-10'),
      format: 'VCF',
      species: 'BOVINE',
      sampleCount: 500,
      snpCount: 777962,
      processingStatus: 'COMPLETED',
      qualityScore: 92.5,
      metadata: {
        genomeAssembly: 'ARS-UCD1.2',
        platform: 'Illumina BovineSNP50',
        sequencingDate: new Date('2024-01-05'),
        laboratoryId: 'LAB001',
        contactInfo: 'genomics@lab.com'
      },
      processingLogs: [
        {
          id: 'LOG001',
          timestamp: new Date('2024-01-10T10:00:00'),
          level: 'INFO',
          message: 'File uploaded successfully'
        },
        {
          id: 'LOG002',
          timestamp: new Date('2024-01-10T10:15:00'),
          level: 'INFO',
          message: 'Quality control completed'
        },
        {
          id: 'LOG003',
          timestamp: new Date('2024-01-10T10:30:00'),
          level: 'WARNING',
          message: '15 samples failed quality thresholds'
        }
      ]
    },
    {
      id: 'F002',
      filename: 'equine_genomes_batch1.plink',
      size: 524288000, // 500MB
      uploadDate: new Date('2024-01-12'),
      format: 'PLINK',
      species: 'EQUINE',
      sampleCount: 200,
      snpCount: 54602,
      processingStatus: 'PROCESSING',
      qualityScore: 0,
      metadata: {
        genomeAssembly: 'EquCab3.0',
        platform: 'Illumina EquineSNP50',
        sequencingDate: new Date('2024-01-08'),
        laboratoryId: 'LAB002',
        contactInfo: 'equine@lab.com'
      },
      processingLogs: [
        {
          id: 'LOG004',
          timestamp: new Date('2024-01-12T14:00:00'),
          level: 'INFO',
          message: 'Processing started'
        },
        {
          id: 'LOG005',
          timestamp: new Date('2024-01-12T14:30:00'),
          level: 'INFO',
          message: 'Quality control in progress - 45% complete'
        }
      ]
    }
  ];

  useEffect(() => {
    setFiles(mockFiles);
    calculateStats();
  }, []);

  const calculateStats = () => {
    const totalFiles = mockFiles.length;
    const processingFiles = mockFiles.filter(f => f.processingStatus === 'PROCESSING').length;
    const completedFiles = mockFiles.filter(f => f.processingStatus === 'COMPLETED').length;
    const failedFiles = mockFiles.filter(f => f.processingStatus === 'ERROR').length;
    const totalSNPs = mockFiles.reduce((sum, f) => sum + f.snpCount, 0);
    const totalSamples = mockFiles.reduce((sum, f) => sum + f.sampleCount, 0);
    const storageUsed = mockFiles.reduce((sum, f) => sum + f.size, 0);

    setStats({
      totalFiles,
      processingFiles,
      completedFiles,
      failedFiles,
      totalSNPs,
      totalSamples,
      averageProcessingTime: 45, // minutes
      storageUsed
    });
  };

  const startProcessing = (fileId: string, jobType: ProcessingJob['jobType']) => {
    const newJob: ProcessingJob = {
      id: `JOB${Date.now()}`,
      fileId,
      jobType,
      status: 'QUEUED',
      progress: 0,
      parameters: processingParams
    };

    setJobs([...jobs, newJob]);
    
    // Simulate processing
    setTimeout(() => {
      setJobs(prev => prev.map(job => 
        job.id === newJob.id 
          ? { ...job, status: 'RUNNING', startTime: new Date() }
          : job
      ));
    }, 1000);
  };

  const cancelJob = (jobId: string) => {
    setJobs(jobs.map(job => 
      job.id === jobId 
        ? { ...job, status: 'CANCELLED' }
        : job
    ));
  };

  const downloadResults = (fileId: string) => {
    console.log(`Downloading results for file ${fileId}`);
    // In real implementation, this would trigger a download
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'PROCESSING': return 'bg-blue-100 text-blue-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'ERROR': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <AlertCircle className="w-4 h-4" />;
      case 'PROCESSING': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'COMPLETED': return <Check className="w-4 h-4" />;
      case 'ERROR': return <X className="w-4 h-4" />;
      case 'CANCELLED': return <X className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const StatCard: React.FC<{ title: string; value: string | number; subtitle?: string; icon: React.ReactNode; color: string }> = ({ 
    title, value, subtitle, icon, color 
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className="p-3 rounded-full" style={{ backgroundColor: color + '20' }}>
          {icon}
        </div>
      </div>
    </div>
  );

  const ProcessingModal: React.FC = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Configure Processing Parameters</h2>
          <button
            onClick={() => setShowJobModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quality Threshold</label>
              <input
                type="number"
                value={processingParams.qualityThreshold}
                onChange={(e) => setProcessingParams({...processingParams, qualityThreshold: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">MAF Threshold</label>
              <input
                type="number"
                step="0.01"
                value={processingParams.mafThreshold}
                onChange={(e) => setProcessingParams({...processingParams, mafThreshold: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Call Rate Threshold</label>
              <input
                type="number"
                step="0.01"
                value={processingParams.callRateThreshold}
                onChange={(e) => setProcessingParams({...processingParams, callRateThreshold: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">HWE P-value</label>
              <input
                type="number"
                step="0.001"
                value={processingParams.hwePvalue}
                onChange={(e) => setProcessingParams({...processingParams, hwePvalue: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Analysis Options</h3>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={processingParams.ldPruning}
                  onChange={(e) => setProcessingParams({...processingParams, ldPruning: e.target.checked})}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Linkage Disequilibrium Pruning</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={processingParams.populationStructure}
                  onChange={(e) => setProcessingParams({...processingParams, populationStructure: e.target.checked})}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Population Structure Analysis</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={processingParams.kinshipAnalysis}
                  onChange={(e) => setProcessingParams({...processingParams, kinshipAnalysis: e.target.checked})}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Kinship Analysis</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={processingParams.annotateVariants}
                  onChange={(e) => setProcessingParams({...processingParams, annotateVariants: e.target.checked})}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Annotate Variants</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowJobModal(false)}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (selectedFile) {
                  startProcessing(selectedFile.id, 'QUALITY_CONTROL');
                  setShowJobModal(false);
                }
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Start Processing
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SNP Data Processor</h1>
            <p className="text-gray-600">Process and analyze genomic SNP data for livestock breeding</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Data
            </button>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Configure
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Files"
          value={stats.totalFiles}
          icon={<FileText className="w-6 h-6" />}
          color="#3B82F6"
        />
        <StatCard
          title="Processing"
          value={stats.processingFiles}
          icon={<RefreshCw className="w-6 h-6" />}
          color="#F59E0B"
        />
        <StatCard
          title="Completed"
          value={stats.completedFiles}
          icon={<Check className="w-6 h-6" />}
          color="#10B981"
        />
        <StatCard
          title="Storage Used"
          value={formatFileSize(stats.storageUsed)}
          icon={<Database className="w-6 h-6" />}
          color="#8B5CF6"
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total SNPs"
          value={stats.totalSNPs.toLocaleString()}
          subtitle="Across all files"
          icon={<BarChart3 className="w-6 h-6" />}
          color="#EF4444"
        />
        <StatCard
          title="Total Samples"
          value={stats.totalSamples.toLocaleString()}
          subtitle="Unique animals"
          icon={<TrendingUp className="w-6 h-6" />}
          color="#06B6D4"
        />
        <StatCard
          title="Avg Processing Time"
          value={`${stats.averageProcessingTime} min`}
          subtitle="Per file"
          icon={<RefreshCw className="w-6 h-6" />}
          color="#84CC16"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filter.status}
              onChange={(e) => setFilter({...filter, status: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="COMPLETED">Completed</option>
              <option value="ERROR">Error</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Species</label>
            <select
              value={filter.species}
              onChange={(e) => setFilter({...filter, species: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Species</option>
              <option value="BOVINE">Bovine</option>
              <option value="EQUINE">Equine</option>
              <option value="CAMEL">Camel</option>
              <option value="OVINE">Ovine</option>
              <option value="CAPRINE">Caprine</option>
              <option value="PORCINE">Porcine</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
            <select
              value={filter.format}
              onChange={(e) => setFilter({...filter, format: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Formats</option>
              <option value="VCF">VCF</option>
              <option value="PLINK">PLINK</option>
              <option value="ILLUMINA">Illumina</option>
              <option value="CUSTOM">Custom</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setFilter({ status: 'ALL', species: 'ALL', format: 'ALL' })}
              className="w-full px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Files Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  File
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Species
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Samples/SNPs
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quality Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Upload Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {files.map((file) => (
                <tr key={file.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <FileText className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{file.filename}</div>
                        <div className="text-sm text-gray-500">{file.format} • {formatFileSize(file.size)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{file.species}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{file.sampleCount.toLocaleString()}</div>
                    <div className="text-sm text-gray-500">{file.snpCount.toLocaleString()} SNPs</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(file.processingStatus)}`}>
                      {getStatusIcon(file.processingStatus)}
                      <span className="ml-1">{file.processingStatus}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {file.qualityScore > 0 ? `${file.qualityScore.toFixed(1)}%` : 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{file.uploadDate.toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedFile(file);
                          setShowJobModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="Process File"
                        disabled={file.processingStatus === 'PROCESSING'}
                      >
                        <Play className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => downloadResults(file.id)}
                        className="text-green-600 hover:text-green-900 p-1 rounded"
                        title="Download Results"
                        disabled={file.processingStatus !== 'COMPLETED'}
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        className="text-purple-600 hover:text-purple-900 p-1 rounded"
                        title="View Analysis"
                        disabled={file.processingStatus !== 'COMPLETED'}
                      >
                        <BarChart3 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Processing Jobs Queue */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Processing Queue</h3>
        <div className="space-y-3">
          {jobs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No processing jobs queued</p>
          ) : (
            jobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    job.status === 'RUNNING' ? 'bg-blue-500' :
                    job.status === 'COMPLETED' ? 'bg-green-500' :
                    job.status === 'FAILED' ? 'bg-red-500' :
                    'bg-yellow-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{job.jobType}</p>
                    <p className="text-sm text-gray-500">File: {files.find(f => f.id === job.fileId)?.filename}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${job.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600">{job.progress}%</span>
                  {job.status === 'RUNNING' && (
                    <button
                      onClick={() => cancelJob(job.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded"
                      title="Cancel Job"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modals */}
      {showJobModal && <ProcessingModal />}
    </div>
  );
};

export default SNPDataProcessor; 