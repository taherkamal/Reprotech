import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Dna, Upload, Database, BarChart3, Users, FileText, Search, Filter, 
  Play, Activity, Download, Trash2, Eye, Plus, RefreshCw, TrendingUp,
  Zap, GitBranch, Target, Brain, Settings, X, CheckCircle, AlertCircle,
  Clock, HardDrive, Server, MemoryStick, Cpu, Hash, MapPin, Gauge,
  Layers, PieChart, LineChart, TreePine, Network,
  Microscope, FlaskConical, TestTube, Beaker, Monitor, Shield,
  Award, Star, ThermometerSun, Droplets, Wind, Building, Globe,
  Calendar, Bell, Info, Wifi, Battery, Power, Bluetooth, Smartphone,
  ExternalLink, ArrowRight, Link
} from 'lucide-react';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import SNPImportWizard from '../../../components/advanced/SNPImportWizard';
import { useNavigate } from 'react-router-dom';
import { snpAnalysisApiService, SNPAnalysis } from '../services/snpAnalysisApiService';
import { animalApiService, Animal } from '../../animals/services/animalApiService';
import './SNPAnalysisPage.css';

// The SNPIndex can be removed as we will now use the SNPAnalysis type from the service
// and fetch related animal data.
interface SNPIndex extends SNPAnalysis {
  animalName?: string;
  animalID?: string;
  customerName?: string;
  fileSizeMB?: string;
  sex?: string;
  farm?: string;
  species?: string;
  breed?: string;
  heterozygosity?: number;
  lastAccessed?: string;
  beadChipId?: string;
  snpCount?: number;
  uploadDate?: string;
  qualityScore?: number;
  callRate?: number;
}

interface SNPStatistics {
  totalAnimals: number;
  totalSNPs: number;
  averageSNPsPerAnimal: number;
  totalFileSize: string;
  qualityDistribution: Record<string, number>;
  speciesDistribution: Record<string, number>;
  breedDistribution: Record<string, number>;
  averageQuality: number;
  averageCallRate: number;
  processingTime: number;
  storageEfficiency: number;
}

interface QualityControlMetrics {
  overallQuality: number;
  averageCallRate: number;
  missingDataRate: number;
  heterozygosityRate: number;
  alleleFrequency: number;
  hardyWeinbergEquilibrium: number;
  snpDensity: number;
  duplicateRate: number;
  contaminationRate: number;
  inbreedingCoefficient: number;
  // Enhanced bioinformatics metrics
  mendelianErrors: number;
  linkageDisequilibrium: number;
  populationStructure: number;
  genotypingErrors: number;
  sampleRelatedness: number;
  batchEffects: number;
  sexChromosomeConsistency: number;
  mitochondrialHeteroplasmy: number;
}

interface SNPAnalysisResults {
  id: string;
  animalId: string;
  analysisType: 'GWAS' | 'PCA' | 'Kinship' | 'PopulationStructure' | 'SelectionScan' | 'Phylogenetic';
  status: 'Running' | 'Completed' | 'Failed' | 'Queued';
  progress: number;
  startTime: string;
  endTime?: string;
  parameters: Record<string, any>;
  results: {
    summary: string;
    files: string[];
    plots: string[];
    statistics: Record<string, number>;
  };
}

interface SNPReport {
  id: string;
  title: string;
  type: 'QualityReport' | 'AnalysisReport' | 'BreedingReport' | 'ResearchReport';
  generatedDate: string;
  animals: string[];
  parameters: Record<string, any>;
  summary: string;
  recommendations: string[];
  attachments: string[];
}

const SNPAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const [snpIndexes, setSNPIndexes] = useState<SNPIndex[]>([]);
  const [statistics, setStatistics] = useState<SNPStatistics | null>(null);
  const [qcMetrics, setQcMetrics] = useState<QualityControlMetrics | null>(null);
  const [analysisResults, setAnalysisResults] = useState<SNPAnalysisResults[]>([]);
  const [reports, setReports] = useState<SNPReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // States for data management
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isImportWizardOpen, setIsImportWizardOpen] = useState(false);
  const [selectedAnimals, setSelectedAnimals] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<'overview' | 'quality' | 'animals' | 'processing' | 'upload' | 'analysis' | 'reports'>('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [showAnimalModal, setShowAnimalModal] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<SNPIndex | null>(null);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [newJobData, setNewJobData] = useState({
    name: '',
    type: 'batch_processing',
    species: 'ALL',
    animals: [] as string[],
    parameters: {
      qualityThreshold: 90,
      callRateThreshold: 95,
      missingDataThreshold: 5,
      format: 'PLINK',
      includeQualityControl: true,
      includeValidation: true,
      parallelProcessing: true,
      maxThreads: 4
    },
    priority: 'normal',
    description: ''
  });
  
  // Pagination and filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const itemsPerPage = 20;

  // Mock data is being removed to use live data from the API.
  // const mockSNPIndexes: SNPIndex[] = ...

  const mockStatistics: SNPStatistics = {
    totalAnimals: 1247,
    totalSNPs: 54609,
    averageSNPsPerAnimal: 52847,
    totalFileSize: '2.89 GB',
    qualityDistribution: {
      'HIGH': 785,
      'MEDIUM': 389,
      'LOW': 73
    },
    speciesDistribution: {
      'Bovine': 847,
      'Equine': 234,
      'Ovine': 123,
      'Caprine': 43
    },
    breedDistribution: {
      'Holstein': 456,
      'Angus': 234,
      'Thoroughbred': 189,
      'Arabian': 123,
      'Dorper': 89,
      'Other': 156
    },
    averageQuality: 94.2,
    averageCallRate: 96.8,
    processingTime: 3.4,
    storageEfficiency: 87.2
  };

  useEffect(() => {
    loadDashboardData();
    // The interval can be re-enabled if auto-refresh is needed.
    // const interval = setInterval(loadDashboardData, 30000);
    // return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const analyses = await snpAnalysisApiService.getAnalyses();
      const animals = await animalApiService.getAll();

      const animalMap = new Map<string, Animal>();
      animals.forEach(animal => {
        if (animal.id) {
          animalMap.set(String(animal.id), animal);
        }
      });

      const mappedData: SNPIndex[] = analyses.map(analysis => {
        const animal = animals.find(a => a.id.toString() === analysis.animal_id);
        return {
          ...analysis,
          animalID: animal?.internal_number || `ID-${analysis.sample_id}`,
          customerName: 'N/A', // Placeholder for now
          sex: animal?.gender || 'N/A',
          farm: 'N/A', // Placeholder
          species: animal?.species || 'N/A',
          breed: animal?.breed || 'N/A',
        };
      });

      let filteredData = mappedData;
      
      if (statusFilter) {
        filteredData = filteredData.filter(item => item.status === statusFilter);
      }
      
      if (speciesFilter) {
        filteredData = filteredData.filter(item => item.species === speciesFilter);
      }
      
      if (searchTerm) {
        filteredData = filteredData.filter(item => 
          (item.animalName && item.animalName.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.animalID && item.animalID.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      }

      setSNPIndexes(filteredData);
      setStatistics(mockStatistics); // Statistics are still mocked
      
      // Mock analysis results
      setAnalysisResults([
        {
          id: 'analysis-1',
          animalId: 'animal-1',
          analysisType: 'GWAS',
          status: 'Completed',
          progress: 100,
          startTime: '2024-01-15T10:00:00Z',
          endTime: '2024-01-15T14:30:00Z',
          parameters: { method: 'MLM', kinship: true, population: 'Bovine' },
          results: {
            summary: 'Genome-wide association study completed with 5 significant SNPs identified',
            files: ['gwas_results.csv', 'manhattan_plot.png', 'qq_plot.png'],
            plots: ['manhattan_plot.png', 'qq_plot.png', 'ld_plot.png'],
            statistics: { significantSNPs: 5, pValueThreshold: 0.0001, lambda: 1.02 }
          }
        },
        {
          id: 'analysis-2',
          animalId: 'animal-2',
          analysisType: 'PCA',
          status: 'Running',
          progress: 65,
          startTime: '2024-01-16T09:00:00Z',
          parameters: { components: 10, scaling: 'standard' },
          results: {
            summary: 'Principal Component Analysis in progress',
            files: [],
            plots: [],
            statistics: {}
          }
        }
      ]);
      
      // Mock reports
      setReports([
        {
          id: 'report-1',
          title: 'Bovine Population Quality Assessment',
          type: 'QualityReport',
          generatedDate: '2024-01-15T16:00:00Z',
          animals: ['animal-1', 'animal-2', 'animal-3'],
          parameters: { qualityThreshold: 90, callRateThreshold: 95 },
          summary: 'Comprehensive quality assessment of bovine SNP data with recommendations for improvement',
          recommendations: [
            'Remove samples with call rate < 95%',
            'Filter SNPs with minor allele frequency < 0.01',
            'Check for batch effects in samples processed on 2024-01-10'
          ],
          attachments: ['quality_report.pdf', 'qc_plots.zip']
        }
      ]);
      
      setQcMetrics({
        overallQuality: 94.2,
        averageCallRate: 96.8,
        missingDataRate: 3.2,
        heterozygosityRate: 0.32,
        alleleFrequency: 0.45,
        hardyWeinbergEquilibrium: 0.89,
        snpDensity: 1.2,
        duplicateRate: 0.1,
        contaminationRate: 0.05,
        inbreedingCoefficient: 0.12,
        // Enhanced bioinformatics metrics
        mendelianErrors: 0.02,
        linkageDisequilibrium: 0.78,
        populationStructure: 0.15,
        genotypingErrors: 0.03,
        sampleRelatedness: 0.08,
        batchEffects: 0.06,
        sexChromosomeConsistency: 0.98,
        mitochondrialHeteroplasmy: 0.01
      });
      
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  // Action handlers for Animals table
  const handleViewAnimal = (animal: SNPIndex) => {
    setSelectedAnimal(animal);
    setShowAnimalModal(true);
  };

  const handleDownloadAnimal = (animal: SNPIndex) => {
    // Mock download functionality
    const link = document.createElement('a');
    link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`Animal ID,Name,Species,Breed,SNP Count,Quality Score\n${animal.animalID},${animal.animalName},${animal.species},${animal.breed},${animal.snpCount},${animal.qualityScore}%`)}`;
    link.download = `snp_data_${animal.animalID}.csv`;
    link.click();
  };

  const handleReprocessAnimal = (animal: SNPIndex) => {
    // Mock reprocessing functionality
    // In a real implementation, this would likely call a specific API endpoint.
    alert(`Reprocessing started for ${animal.animalName} (${animal.animalID})`);
  };

  const handleDeleteAnimal = async (animal: SNPIndex) => {
    if (window.confirm(`Are you sure you want to delete the analysis for ${animal.animalName} (${animal.animalID})?`)) {
      try {
        await snpAnalysisApiService.deleteAnalysis(animal.id);
        setSNPIndexes(prev => prev.filter(a => a.id !== animal.id));
      } catch (err) {
        setError(`Failed to delete analysis for ${animal.animalName}.`);
      }
    }
  };

  // Action handlers for Processing jobs
  const handleViewJobLogs = (job: any) => {
    setSelectedJob(job);
    setShowProcessingModal(true);
  };

  const handleViewJobDetails = (job: any) => {
    alert(`Job Details for: ${job.name}\nStatus: ${job.status}\nProgress: ${job.progress}%\nAnimals: ${job.animals}`);
  };

  const handleStopJob = (job: any) => {
    if (window.confirm(`Are you sure you want to stop ${job.name}?`)) {
      alert(`Job ${job.name} has been stopped.`);
    }
  };

  const handleNewJob = () => {
    setShowNewJobModal(true);
  };

  const handleCreateJob = () => {
    // Mock job creation
    const newJob = {
      id: Date.now(),
      name: newJobData.name,
      status: 'Queued',
      progress: 0,
      animals: newJobData.animals.length,
      startTime: 'Pending',
      estimatedTime: 'Calculating...',
      type: newJobData.type,
      priority: newJobData.priority
    };
    
    // In a real implementation, this would be sent to the backend
    console.log('Creating new job:', newJob);
    
    // Show success message
    alert(`Job "${newJobData.name}" has been created and queued for processing.`);
    
    // Reset form and close modal
    setNewJobData({
      name: '',
      type: 'batch_processing',
      species: 'ALL',
      animals: [],
      parameters: {
        qualityThreshold: 90,
        callRateThreshold: 95,
        missingDataThreshold: 5,
        format: 'PLINK',
        includeQualityControl: true,
        includeValidation: true,
        parallelProcessing: true,
        maxThreads: 4
      },
      priority: 'normal',
      description: ''
    });
    setShowNewJobModal(false);
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    subtitle: string;
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, subtitle, icon, color }) => (
    <div className={`${color} rounded-lg p-6`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className="text-gray-400">{icon}</div>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Animals"
          value={statistics?.totalAnimals.toLocaleString() || '0'}
          subtitle="With SNP data"
          icon={<Users className="h-8 w-8" />}
          color="bg-blue-50"
        />
        <StatCard
          title="Total SNPs"
          value={`${((statistics?.totalSNPs || 0) / 1000).toFixed(1)}K`}
          subtitle="Unique markers"
          icon={<Dna className="h-8 w-8" />}
          color="bg-green-50"
        />
        <StatCard
          title="Average Quality"
          value={`${statistics?.averageQuality || 0}%`}
          subtitle="Overall data quality"
          icon={<Shield className="h-8 w-8" />}
          color="bg-purple-50"
        />
        <StatCard
          title="Storage Used"
          value={statistics?.totalFileSize || '0 GB'}
          subtitle={`${statistics?.storageEfficiency || 0}% efficiency`}
          icon={<HardDrive className="h-8 w-8" />}
          color="bg-yellow-50"
        />
      </div>

      {/* Genomic Analysis Links */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Brain className="h-5 w-5 mr-2 text-blue-600" />
            Advanced Genomic Analysis
          </h3>
          <span className="text-sm text-blue-600 font-medium">
            Available in Genomic Intelligence Module
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <button
            onClick={() => navigate('/genomic-intelligence/kinship-analysis')}
            className="flex items-center justify-between p-4 bg-white rounded-lg border border-blue-200 hover:border-blue-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center space-x-3">
              <Network className="h-6 w-6 text-blue-600" />
              <div className="text-left">
                <h4 className="font-medium text-gray-900">Kinship Analysis</h4>
                <p className="text-sm text-gray-600">Calculate genetic relationships</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </button>

          <button
            onClick={() => navigate('/genomic-intelligence/population-pca')}
            className="flex items-center justify-between p-4 bg-white rounded-lg border border-blue-200 hover:border-blue-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center space-x-3">
              <TreePine className="h-6 w-6 text-green-600" />
              <div className="text-left">
                <h4 className="font-medium text-gray-900">Population PCA</h4>
                <p className="text-sm text-gray-600">Visualize population structure</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </button>

          <button
            onClick={() => navigate('/genomic-intelligence/gwas-analysis')}
            className="flex items-center justify-between p-4 bg-white rounded-lg border border-blue-200 hover:border-blue-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center space-x-3">
              <BarChart3 className="h-6 w-6 text-purple-600" />
              <div className="text-left">
                <h4 className="font-medium text-gray-900">GWAS Analysis</h4>
                <p className="text-sm text-gray-600">Genome-wide associations</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </button>
        </div>

        <button
          onClick={() => navigate('/genomic-intelligence')}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <span>Go to Genomic Intelligence Module</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Quality Distribution */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Distribution</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">High Quality (≥90%)</span>
            </div>
            <span className="text-sm text-gray-600">{statistics?.qualityDistribution.HIGH || 0} animals</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">Medium Quality (70-89%)</span>
            </div>
            <span className="text-sm text-gray-600">{statistics?.qualityDistribution.MEDIUM || 0} animals</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">Low Quality (&lt;70%)</span>
            </div>
            <span className="text-sm text-gray-600">{statistics?.qualityDistribution.LOW || 0} animals</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderQualityControl = () => (
    <div className="space-y-6">
      {/* QC Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          title="Overall Quality"
          value={`${qcMetrics?.overallQuality || 0}%`}
          subtitle="Data quality score"
          icon={<Shield className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          title="Call Rate"
          value={`${qcMetrics?.averageCallRate || 0}%`}
          subtitle="Successful genotype calls"
          icon={<Target className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          title="Missing Data"
          value={`${qcMetrics?.missingDataRate || 0}%`}
          subtitle="Missing genotypes"
          icon={<AlertCircle className="h-6 w-6 text-yellow-600" />}
          color="bg-yellow-50"
        />
        <StatCard
          title="Heterozygosity"
          value={qcMetrics?.heterozygosityRate.toFixed(3) || '0.000'}
          subtitle="Average heterozygosity"
          icon={<Dna className="h-6 w-6 text-purple-600" />}
          color="bg-purple-50"
        />
        <StatCard
          title="Inbreeding Coeff"
          value={qcMetrics?.inbreedingCoefficient.toFixed(3) || '0.000'}
          subtitle="Population inbreeding"
          icon={<Network className="h-6 w-6 text-indigo-600" />}
          color="bg-indigo-50"
        />
      </div>

      {/* Enhanced Bioinformatics QC Metrics */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Bioinformatics Quality Control</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center">
              <Dna className="h-4 w-4 mr-2 text-blue-600" />
              Genetic Quality Metrics
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm text-gray-600">Mendelian Errors</span>
                <span className="text-sm font-medium">{qcMetrics?.mendelianErrors.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm text-gray-600">Linkage Disequilibrium</span>
                <span className="text-sm font-medium">{qcMetrics?.linkageDisequilibrium.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm text-gray-600">Population Structure</span>
                <span className="text-sm font-medium">{qcMetrics?.populationStructure.toFixed(3)}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center">
              <Shield className="h-4 w-4 mr-2 text-green-600" />
              Sample Integrity
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm text-gray-600">Genotyping Errors</span>
                <span className="text-sm font-medium">{qcMetrics?.genotypingErrors.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm text-gray-600">Sample Relatedness</span>
                <span className="text-sm font-medium">{qcMetrics?.sampleRelatedness.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm text-gray-600">Batch Effects</span>
                <span className="text-sm font-medium">{qcMetrics?.batchEffects.toFixed(3)}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center">
              <Target className="h-4 w-4 mr-2 text-purple-600" />
              Chromosomal Consistency
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                <span className="text-sm text-gray-600">Sex Chromosome Consistency</span>
                <span className="text-sm font-medium">{qcMetrics?.sexChromosomeConsistency.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                <span className="text-sm text-gray-600">Mitochondrial Heteroplasmy</span>
                <span className="text-sm font-medium">{qcMetrics?.mitochondrialHeteroplasmy.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                <span className="text-sm text-gray-600">Duplication Rate</span>
                <span className="text-sm font-medium">{qcMetrics?.duplicateRate.toFixed(2)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QC Recommendations */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Brain className="h-5 w-5 mr-2 text-blue-600" />
          Quality Control Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-blue-200">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Data Quality</h4>
                <p className="text-sm text-gray-600">Overall quality score of {qcMetrics?.overallQuality}% indicates good data integrity</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-blue-200">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Attention Required</h4>
                <p className="text-sm text-gray-600">Consider filtering samples with call rate &lt; 95% for downstream analysis</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-blue-200">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Population Structure</h4>
                <p className="text-sm text-gray-600">Population structure detected (Fst = {qcMetrics?.populationStructure.toFixed(3)})</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-blue-200">
              <Star className="h-5 w-5 text-purple-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Breeding Value</h4>
                <p className="text-sm text-gray-600">Data suitable for genomic selection and breeding value estimation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnimals = () => {
    const filteredAnimals = snpIndexes.filter(animal => {
      const matchesSearch = !searchTerm || 
        animal.animalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.animalID.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.beadChipId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !statusFilter || animal.status === statusFilter;
      const matchesSpecies = !speciesFilter || animal.species === speciesFilter;
      return matchesSearch && matchesStatus && matchesSpecies;
    });
    
    const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedAnimals = filteredAnimals.slice(startIndex, startIndex + itemsPerPage);

    return (
      <div className="space-y-6">
        {/* Enhanced Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search by ID, name, or BeadChip..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                  aria-label="Search by ID, name, or BeadChip"
                />
              </div>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="Processed">Processed</option>
                <option value="Processing">Processing</option>
                <option value="Queued">Queued</option>
                <option value="Failed">Failed</option>
              </select>
              <select
                aria-label="Filter by species"
                value={speciesFilter}
                onChange={(e) => setSpeciesFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Species</option>
                <option value="Bovine">Bovine</option>
                <option value="Equine">Equine</option>
                <option value="Ovine">Ovine</option>
                <option value="Caprine">Caprine</option>
              </select>
            </div>
            <div className="flex items-center space-x-3">
              {selectedAnimals.size > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{selectedAnimals.size} selected</span>
                  <button className="text-red-600 hover:text-red-800 text-sm font-medium" aria-label="Delete selected animals">
                    Delete Selected
                  </button>
                </div>
              )}
              <button
                onClick={() => setIsImportWizardOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                aria-label="Import SNP data"
              >
                <Upload className="h-4 w-4" />
                <span>Import SNP Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Animals</p>
                <p className="text-2xl font-bold text-gray-900">{filteredAnimals.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Processed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredAnimals.filter(a => a.status === 'Processed').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-yellow-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Processing</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredAnimals.filter(a => a.status === 'Processing').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Quality</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredAnimals.length > 0 
                    ? Math.round(filteredAnimals.reduce((sum, a) => sum + a.qualityScore, 0) / filteredAnimals.length)
                    : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Animals Table */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300"
                      checked={paginatedAnimals.length > 0 && selectedAnimals.size === paginatedAnimals.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAnimals(new Set(paginatedAnimals.map(a => a.id)));
                        } else {
                          setSelectedAnimals(new Set());
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Animal ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name / Breed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    BeadChip ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SNPs / Call Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quality Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedAnimals.map((animal) => (
                  <tr key={animal.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedAnimals.has(animal.id)}
                        onChange={(e) => {
                          const newSelected = new Set(selectedAnimals);
                          if (e.target.checked) {
                            newSelected.add(animal.id);
                          } else {
                            newSelected.delete(animal.id);
                          }
                          setSelectedAnimals(newSelected);
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{animal.animalID}</div>
                        <div className="text-xs text-gray-500">{animal.species}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{animal.animalName}</div>
                        <div className="text-xs text-gray-500">{animal.breed}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                      {animal.beadChipId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{animal.snpCount?.toLocaleString() || 'N/A'} SNPs</div>
                        <div className="text-xs text-gray-500">{animal.callRate || 'N/A'}% call rate</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full progress-bar ${
                              (animal.qualityScore || 0) >= 90 ? 'bg-green-500' :
                              (animal.qualityScore || 0) >= 70 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ '--progress-width': `${animal.qualityScore || 0}%` } as React.CSSProperties}
                          />
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          (animal.qualityScore || 0) >= 90 ? 'bg-green-100 text-green-800' :
                          (animal.qualityScore || 0) >= 70 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {animal.qualityScore || 'N/A'}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          animal.status === 'Processed' ? 'bg-green-500' :
                          animal.status === 'Processing' ? 'bg-blue-500' :
                          animal.status === 'Queued' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`} />
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          animal.status === 'Processed' ? 'bg-green-100 text-green-800' :
                          animal.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                          animal.status === 'Queued' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {animal.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(animal.uploadDate || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleViewAnimal(animal)}
                          className="text-blue-600 hover:text-blue-900 transition-colors duration-200" 
                          title="View Details"
                          aria-label={`View details for ${animal.animalName}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDownloadAnimal(animal)}
                          className="text-green-600 hover:text-green-900 transition-colors duration-200" 
                          title="Download Data"
                          aria-label={`Download data for ${animal.animalName}`}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleReprocessAnimal(animal)}
                          className="text-purple-600 hover:text-purple-900 transition-colors duration-200" 
                          title="Re-process"
                          aria-label={`Re-process data for ${animal.animalName}`}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteAnimal(animal)}
                          className="text-red-600 hover:text-red-900 transition-colors duration-200" 
                          title="Delete"
                          aria-label={`Delete analysis for ${animal.animalName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Enhanced Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredAnimals.length)} of {filteredAnimals.length} results
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">Page</span>
                <select
                  aria-label="Select page number"
                  value={currentPage}
                  onChange={(e) => setCurrentPage(Number(e.target.value))}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <option key={page} value={page}>{page}</option>
                  ))}
                </select>
                <span className="text-sm text-gray-700">of {totalPages}</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 hover:bg-gray-50"
                  aria-label="Go to previous page"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 hover:bg-gray-50"
                  aria-label="Go to next page"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProcessing = () => {
    const processingJobs = [
      { id: 1, name: 'Batch Processing - Bovine SNPs', status: 'Running', progress: 75, animals: 1247, startTime: '2024-01-15 09:30', estimatedTime: '2h 15m' },
      { id: 2, name: 'Quality Control - Equine Panel', status: 'Completed', progress: 100, animals: 234, startTime: '2024-01-15 08:00', estimatedTime: 'Completed' },
      { id: 3, name: 'Format Conversion - VCF to PLINK', status: 'Queued', progress: 0, animals: 89, startTime: 'Pending', estimatedTime: '45m' },
      { id: 4, name: 'Data Validation - Ovine Samples', status: 'Failed', progress: 45, animals: 156, startTime: '2024-01-15 07:15', estimatedTime: 'Failed' }
    ];

    const processingStats = {
      totalJobs: 24,
      runningJobs: 3,
      completedJobs: 18,
      failedJobs: 3,
      averageProcessingTime: '1h 23m',
      totalAnimalsProcessed: 2847
    };

    return (
      <div className="space-y-6">
        {/* Processing Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <Cpu className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{processingStats.totalJobs}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Running</p>
                <p className="text-2xl font-bold text-gray-900">{processingStats.runningJobs}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{processingStats.completedJobs}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-purple-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Time</p>
                <p className="text-2xl font-bold text-gray-900">{processingStats.averageProcessingTime}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Processing Jobs */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Active Processing Jobs</h3>
              <p className="text-gray-600">Monitor real-time processing status and performance</p>
            </div>
            <button 
              onClick={handleNewJob}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <Plus className="h-4 w-4" />
              <span>New Job</span>
            </button>
          </div>

          <div className="space-y-4">
            {processingJobs.map((job) => (
              <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      job.status === 'Running' ? 'bg-green-500 animate-pulse' :
                      job.status === 'Completed' ? 'bg-green-500' :
                      job.status === 'Queued' ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`} />
                    <h4 className="font-medium text-gray-900">{job.name}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      job.status === 'Running' ? 'bg-green-100 text-green-800' :
                      job.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      job.status === 'Queued' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{job.animals} animals</p>
                    <p className="text-xs text-gray-500">{job.estimatedTime}</p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{job.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full progress-bar ${
                        job.status === 'Running' ? 'bg-green-500' :
                        job.status === 'Completed' ? 'bg-green-500' :
                        job.status === 'Queued' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ '--progress-width': `${job.progress}%` } as React.CSSProperties}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Started: {job.startTime}</span>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => handleViewJobLogs(job)}
                      className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
                    >
                      View Logs
                    </button>
                    <button 
                      onClick={() => handleViewJobDetails(job)}
                      className="text-purple-600 hover:text-purple-800 transition-colors duration-200"
                    >
                      Details
                    </button>
                    {job.status === 'Running' && (
                      <button 
                        onClick={() => handleStopJob(job)}
                        className="text-red-600 hover:text-red-800 transition-colors duration-200"
                      >
                        Stop
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Processing Tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Batch Processing */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <Cpu className="h-8 w-8 text-blue-600" />
              <h4 className="text-lg font-semibold text-gray-900">Batch Processing</h4>
            </div>
            <p className="text-gray-600 mb-4">
              Process multiple SNP files simultaneously with advanced quality control
            </p>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">Format Conversion</span>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Quality Control</span>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <Database className="h-5 w-5 text-purple-600" />
                  <span className="font-medium">Data Validation</span>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Processing Settings */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <Settings className="h-8 w-8 text-purple-600" />
              <h4 className="text-lg font-semibold text-gray-900">Processing Settings</h4>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quality Threshold
                </label>
                <select aria-label="Quality Threshold" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>High (≥95%)</option>
                  <option>Medium (≥90%)</option>
                  <option>Low (≥85%)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Call Rate Minimum
                </label>
                <select aria-label="Call Rate Minimum" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>95%</option>
                  <option>90%</option>
                  <option>85%</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parallel Processing
                </label>
                <select aria-label="Parallel Processing" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>4 cores</option>
                  <option>8 cores</option>
                  <option>16 cores</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Processing History */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Processing History</h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Animals</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {processingJobs.slice(0, 3).map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{job.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        job.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        job.status === 'Running' ? 'bg-blue-100 text-blue-800' :
                        job.status === 'Queued' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{job.animals}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{job.estimatedTime}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{job.startTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Advanced Analysis Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-yellow-800">
                Advanced Analysis Features
              </h4>
              <p className="text-sm text-yellow-700 mt-1">
                For comprehensive genomic analysis including Kinship, PCA, and GWAS, please use the{' '}
                <button
                  onClick={() => navigate('/genomic-intelligence')}
                  className="font-medium text-yellow-800 underline hover:text-yellow-900"
                >
                  Genomic Intelligence Module
                </button>
                . This module focuses on data processing and quality control.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderUpload = () => (
    <div className="space-y-6">
      {/* Smart Import Section */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Smart SNP Import</h3>
            <p className="text-gray-600">Upload SNP data with automatic BeadChip ID linkage and quality control</p>
          </div>
          <button
            onClick={() => setIsImportWizardOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Upload className="h-4 w-4" />
            <span>Start Import</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
            <div className="flex items-center space-x-3 mb-3">
              <Link className="h-6 w-6 text-blue-600" />
              <h4 className="font-medium text-blue-900">BeadChip Linkage</h4>
            </div>
            <p className="text-sm text-blue-700">
              Automatic linking of SNP samples to animals via BeadChip IDs with confidence scoring
            </p>
          </div>

          <div className="p-4 border border-green-200 rounded-lg bg-green-50">
            <div className="flex items-center space-x-3 mb-3">
              <Shield className="h-6 w-6 text-green-600" />
              <h4 className="font-medium text-green-900">Quality Control</h4>
            </div>
            <p className="text-sm text-green-700">
              Comprehensive quality assessment including call rate, heterozygosity, and data validation
            </p>
          </div>

          <div className="p-4 border border-purple-200 rounded-lg bg-purple-50">
            <div className="flex items-center space-x-3 mb-3">
              <Zap className="h-6 w-6 text-purple-600" />
              <h4 className="font-medium text-purple-900">Smart Processing</h4>
            </div>
            <p className="text-sm text-purple-700">
              Intelligent format detection and batch processing with real-time progress tracking
            </p>
          </div>
        </div>
      </div>

      {/* Supported Formats */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Supported File Formats</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">VCF</span>
            </div>
            <p className="text-xs text-gray-600">Variant Call Format</p>
          </div>
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-5 w-5 text-green-600" />
              <span className="font-medium text-gray-900">PLINK</span>
            </div>
            <p className="text-xs text-gray-600">PED/MAP format</p>
          </div>
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-5 w-5 text-purple-600" />
              <span className="font-medium text-gray-900">Illumina</span>
            </div>
            <p className="text-xs text-gray-600">BeadChip format</p>
          </div>
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-5 w-5 text-orange-600" />
              <span className="font-medium text-gray-900">CSV</span>
            </div>
            <p className="text-xs text-gray-600">Custom format</p>
          </div>
        </div>
      </div>

      {/* Import History */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Imports</h4>
        <div className="space-y-3">
          {snpIndexes.slice(0, 5).map((snp) => (
            <div key={snp.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  snp.status === 'Processed' ? 'bg-green-500' :
                  snp.status === 'Processing' ? 'bg-yellow-500' :
                  snp.status === 'Failed' ? 'bg-red-500' : 'bg-gray-500'
                }`} />
                <div>
                  <p className="font-medium text-gray-900">{snp.animalName}</p>
                  <p className="text-sm text-gray-600">BeadChip: {snp.beadChipId} • {snp.snpCount.toLocaleString()} SNPs</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{snp.status}</p>
                <p className="text-xs text-gray-500">{snp.uploadDate}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAnalysis = () => (
    <div className="space-y-6">
      {/* Analysis Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Analyses"
          value={analysisResults.filter(a => a.status === 'Running').length}
          subtitle="Currently processing"
          icon={<Activity className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          title="Completed"
          value={analysisResults.filter(a => a.status === 'Completed').length}
          subtitle="Successfully finished"
          icon={<CheckCircle className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          title="Failed"
          value={analysisResults.filter(a => a.status === 'Failed').length}
          subtitle="Requires attention"
          icon={<AlertCircle className="h-6 w-6 text-red-600" />}
          color="bg-red-50"
        />
        <StatCard
          title="Queued"
          value={analysisResults.filter(a => a.status === 'Queued').length}
          subtitle="Waiting to start"
          icon={<Clock className="h-6 w-6 text-yellow-600" />}
          color="bg-yellow-50"
        />
      </div>

      {/* Analysis Types */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Analysis Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 border border-blue-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all">
            <div className="flex items-center space-x-3 mb-3">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div>
                <h4 className="font-medium text-gray-900">GWAS Analysis</h4>
                <p className="text-sm text-gray-600">Genome-wide association studies</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Identify genetic variants associated with traits using mixed linear models
            </p>
            <button className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
              Start Analysis
            </button>
          </div>

          <div className="p-4 border border-green-200 rounded-lg hover:border-green-400 hover:shadow-md transition-all">
            <div className="flex items-center space-x-3 mb-3">
              <TreePine className="h-8 w-8 text-green-600" />
              <div>
                <h4 className="font-medium text-gray-900">PCA Analysis</h4>
                <p className="text-sm text-gray-600">Principal component analysis</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Visualize population structure and genetic diversity patterns
            </p>
            <button className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700">
              Start Analysis
            </button>
          </div>

          <div className="p-4 border border-purple-200 rounded-lg hover:border-purple-400 hover:shadow-md transition-all">
            <div className="flex items-center space-x-3 mb-3">
              <Network className="h-8 w-8 text-purple-600" />
              <div>
                <h4 className="font-medium text-gray-900">Kinship Analysis</h4>
                <p className="text-sm text-gray-600">Genetic relationship estimation</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Calculate genetic relatedness and construct pedigree relationships
            </p>
            <button className="w-full px-3 py-2 bg-purple-600 text-white text-sm rounded hover:bg-purple-700">
              Start Analysis
            </button>
          </div>

          <div className="p-4 border border-orange-200 rounded-lg hover:border-orange-400 hover:shadow-md transition-all">
            <div className="flex items-center space-x-3 mb-3">
              <Target className="h-8 w-8 text-orange-600" />
              <div>
                <h4 className="font-medium text-gray-900">Selection Scan</h4>
                <p className="text-sm text-gray-600">Detect selection signatures</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Identify genomic regions under selection using haplotype-based methods
            </p>
            <button className="w-full px-3 py-2 bg-orange-600 text-white text-sm rounded hover:bg-orange-700">
              Start Analysis
            </button>
          </div>

          <div className="p-4 border border-indigo-200 rounded-lg hover:border-indigo-400 hover:shadow-md transition-all">
            <div className="flex items-center space-x-3 mb-3">
              <Layers className="h-8 w-8 text-indigo-600" />
              <div>
                <h4 className="font-medium text-gray-900">Population Structure</h4>
                <p className="text-sm text-gray-600">Structure analysis</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Infer population structure using Bayesian clustering methods
            </p>
            <button className="w-full px-3 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700">
              Start Analysis
            </button>
          </div>

          <div className="p-4 border border-pink-200 rounded-lg hover:border-pink-400 hover:shadow-md transition-all">
            <div className="flex items-center space-x-3 mb-3">
              <GitBranch className="h-8 w-8 text-pink-600" />
              <div>
                <h4 className="font-medium text-gray-900">Phylogenetic Analysis</h4>
                <p className="text-sm text-gray-600">Evolutionary relationships</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Construct phylogenetic trees and estimate evolutionary distances
            </p>
            <button className="w-full px-3 py-2 bg-pink-600 text-white text-sm rounded hover:bg-pink-700">
              Start Analysis
            </button>
          </div>
        </div>
      </div>

      {/* Recent Analysis Results */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Analysis Results</h3>
        <div className="space-y-4">
          {analysisResults.map((analysis) => (
            <div key={analysis.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    analysis.status === 'Completed' ? 'bg-green-500' :
                    analysis.status === 'Running' ? 'bg-blue-500' :
                    analysis.status === 'Failed' ? 'bg-red-500' : 'bg-gray-500'
                  }`} />
                  <div>
                    <h4 className="font-medium text-gray-900">{analysis.analysisType} Analysis</h4>
                    <p className="text-sm text-gray-600">Animal: {analysis.animalId}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-medium ${
                    analysis.status === 'Completed' ? 'text-green-600' :
                    analysis.status === 'Running' ? 'text-blue-600' :
                    analysis.status === 'Failed' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {analysis.status}
                  </span>
                  {analysis.status === 'Running' && (
                    <div className="text-xs text-gray-500 mt-1">
                      {analysis.progress}% complete
                    </div>
                  )}
                </div>
              </div>
              
              {analysis.status === 'Completed' && (
                <div className="bg-gray-50 rounded p-3">
                  <p className="text-sm text-gray-700 mb-2">{analysis.results.summary}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-600">
                    <span>Files: {analysis.results.files.length}</span>
                    <span>Plots: {analysis.results.plots.length}</span>
                    <span>Started: {new Date(analysis.startTime).toLocaleDateString()}</span>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-2 mt-3">
                <button className="text-blue-600 hover:text-blue-800 text-sm">View Details</button>
                {analysis.status === 'Completed' && (
                  <>
                    <button className="text-green-600 hover:text-green-800 text-sm">Download Results</button>
                    <button className="text-purple-600 hover:text-purple-800 text-sm">View Plots</button>
                  </>
                )}
                {analysis.status === 'Running' && (
                  <button className="text-red-600 hover:text-red-800 text-sm">Stop Analysis</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-6">
      {/* Reports Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Reports"
          value={reports.length}
          subtitle="Generated reports"
          icon={<FileText className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          title="Quality Reports"
          value={reports.filter(r => r.type === 'QualityReport').length}
          subtitle="Data quality assessments"
          icon={<Shield className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          title="Analysis Reports"
          value={reports.filter(r => r.type === 'AnalysisReport').length}
          subtitle="Analysis summaries"
          icon={<Brain className="h-6 w-6 text-purple-600" />}
          color="bg-purple-50"
        />
        <StatCard
          title="Breeding Reports"
          value={reports.filter(r => r.type === 'BreedingReport').length}
          subtitle="Breeding recommendations"
          icon={<Target className="h-6 w-6 text-orange-600" />}
          color="bg-orange-50"
        />
      </div>

      {/* Report Generation */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate New Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="p-4 border border-blue-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all text-left">
            <div className="flex items-center space-x-3 mb-2">
              <Shield className="h-6 w-6 text-blue-600" />
              <span className="font-medium text-gray-900">Quality Report</span>
            </div>
            <p className="text-xs text-gray-600 mb-3">
              Comprehensive data quality assessment
            </p>
          </button>
          
          <button className="p-4 border border-green-200 rounded-lg hover:border-green-400 hover:shadow-md transition-all text-left">
            <div className="flex items-center space-x-3 mb-2">
              <Brain className="h-6 w-6 text-green-600" />
              <span className="font-medium text-gray-900">Analysis Report</span>
            </div>
            <p className="text-xs text-gray-600 mb-3">
              Statistical analysis summaries
            </p>
          </button>
          
          <button className="p-4 border border-purple-200 rounded-lg hover:border-purple-400 hover:shadow-md transition-all text-left">
            <div className="flex items-center space-x-3 mb-2">
              <Target className="h-6 w-6 text-purple-600" />
              <span className="font-medium text-gray-900">Breeding Report</span>
            </div>
            <p className="text-xs text-gray-600 mb-3">
              Breeding value and selection recommendations
            </p>
          </button>
          
          <button className="p-4 border border-orange-200 rounded-lg hover:border-orange-400 hover:shadow-md transition-all text-left">
            <div className="flex items-center space-x-3 mb-2">
              <BarChart3 className="h-6 w-6 text-orange-600" />
              <span className="font-medium text-gray-900">Research Report</span>
            </div>
            <p className="text-xs text-gray-600 mb-3">
              Research findings and publications
            </p>
          </button>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reports</h3>
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">{report.title}</h4>
                  <p className="text-sm text-gray-600">
                    {report.type} • {report.animals.length} animals • {new Date(report.generatedDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-blue-600 hover:text-blue-800 text-sm">View</button>
                  <button className="text-green-600 hover:text-green-800 text-sm">Download</button>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded p-3 mb-3">
                <p className="text-sm text-gray-700 mb-2">{report.summary}</p>
              </div>
              
              {report.recommendations.length > 0 && (
                <div className="mb-3">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Recommendations:</h5>
                  <ul className="space-y-1">
                    {report.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {report.attachments.length > 0 && (
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <span>Attachments:</span>
                  {report.attachments.map((attachment, index) => (
                    <span key={index} className="bg-gray-200 px-2 py-1 rounded">
                      {attachment}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Dna className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">SNP Data Management</h1>
            <p className="text-gray-600">Quality control, data processing, and storage management</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            aria-label="Refresh data"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Gauge className="h-4 w-4" />
              <span>Overview</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('quality')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'quality'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Quality Control</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('animals')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'animals'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Animals</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('processing')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'processing'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Cpu className="h-4 w-4" />
              <span>Processing</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'upload'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Upload className="h-4 w-4" />
              <span>SNP Upload</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'analysis'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Brain className="h-4 w-4" />
              <span>Analysis</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`py-2 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'reports'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Reports</span>
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'quality' && renderQualityControl()}
        {activeTab === 'animals' && renderAnimals()}
        {activeTab === 'processing' && renderProcessing()}
        {activeTab === 'upload' && renderUpload()}
        {activeTab === 'analysis' && renderAnalysis()}
        {activeTab === 'reports' && renderReports()}
      </div>

      {/* New Job Creation Modal */}
      {showNewJobModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Create New Processing Job</h3>
              <button
                onClick={() => setShowNewJobModal(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close new job modal"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Job Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Name *
                  </label>
                  <input
                    type="text"
                    value={newJobData.name}
                    onChange={(e) => setNewJobData({...newJobData, name: e.target.value})}
                    placeholder="Enter job name (e.g., Bovine SNP Batch Processing)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Job Name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Type *
                  </label>
                  <select
                    value={newJobData.type}
                    onChange={(e) => setNewJobData({...newJobData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Job Type"
                  >
                    <option value="batch_processing">Batch Processing</option>
                    <option value="quality_control">Quality Control</option>
                    <option value="format_conversion">Format Conversion</option>
                    <option value="data_validation">Data Validation</option>
                    <option value="statistical_analysis">Statistical Analysis</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Species Filter
                  </label>
                  <select
                    value={newJobData.species}
                    onChange={(e) => setNewJobData({...newJobData, species: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Species Filter"
                  >
                    <option value="ALL">All Species</option>
                    <option value="BOVINE">Bovine</option>
                    <option value="EQUINE">Equine</option>
                    <option value="OVINE">Ovine</option>
                    <option value="CAPRINE">Caprine</option>
                    <option value="CAMEL">Camel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={newJobData.priority}
                    onChange={(e) => setNewJobData({...newJobData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Priority"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Processing Parameters */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Processing Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quality Threshold (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={newJobData.parameters.qualityThreshold}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, qualityThreshold: parseInt(e.target.value)}
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Quality Threshold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Call Rate Threshold (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={newJobData.parameters.callRateThreshold}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, callRateThreshold: parseInt(e.target.value)}
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Call Rate Threshold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Missing Data Threshold (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={newJobData.parameters.missingDataThreshold}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, missingDataThreshold: parseInt(e.target.value)}
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Missing Data Threshold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Output Format
                    </label>
                    <select
                      value={newJobData.parameters.format}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, format: e.target.value}
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Output Format"
                    >
                      <option value="PLINK">PLINK (.ped/.map)</option>
                      <option value="VCF">VCF (.vcf)</option>
                      <option value="GENO">GENO (.geno)</option>
                      <option value="CSV">CSV (.csv)</option>
                      <option value="JSON">JSON (.json)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Threads
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="16"
                      value={newJobData.parameters.maxThreads}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, maxThreads: parseInt(e.target.value)}
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Max Threads"
                    />
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="includeQualityControl"
                      checked={newJobData.parameters.includeQualityControl}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, includeQualityControl: e.target.checked}
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="includeQualityControl" className="ml-2 text-sm text-gray-700">
                      Include Quality Control Analysis
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="includeValidation"
                      checked={newJobData.parameters.includeValidation}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, includeValidation: e.target.checked}
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="includeValidation" className="ml-2 text-sm text-gray-700">
                      Include Data Validation
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="parallelProcessing"
                      checked={newJobData.parameters.parallelProcessing}
                      onChange={(e) => setNewJobData({
                        ...newJobData, 
                        parameters: {...newJobData.parameters, parallelProcessing: e.target.checked}
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="parallelProcessing" className="ml-2 text-sm text-gray-700">
                      Enable Parallel Processing
                    </label>
                  </div>
                </div>
              </div>

              {/* Animal Selection */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Animal Selection</h4>
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Selected animals: {newJobData.animals.length} animals
                  </p>
                  <button
                    onClick={() => {
                      // Mock animal selection - in real implementation this would open an animal picker
                      const mockAnimals = snpIndexes.slice(0, 5).map(animal => animal.animalID);
                      setNewJobData({...newJobData, animals: mockAnimals});
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    aria-label="Select animals for the job"
                  >
                    Select Animals
                  </button>
                </div>
                {newJobData.animals.length > 0 && (
                  <div className="bg-white p-3 rounded border">
                    <p className="text-sm text-gray-600 mb-2">Selected Animal IDs:</p>
                    <div className="flex flex-wrap gap-2">
                      {newJobData.animals.map((animalId, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {animalId}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Job Description
                </label>
                <textarea
                  value={newJobData.description}
                  onChange={(e) => setNewJobData({...newJobData, description: e.target.value})}
                  placeholder="Optional description of the processing job..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Job Description"
                />
              </div>

              {/* Job Summary */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="text-lg font-medium text-gray-900 mb-3">Job Summary</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Job Type:</span> {newJobData.type.replace('_', ' ').toUpperCase()}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Species:</span> {newJobData.species}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Animals:</span> {newJobData.animals.length} selected
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Priority:</span> {newJobData.priority.toUpperCase()}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Output Format:</span> {newJobData.parameters.format}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Quality Threshold:</span> {newJobData.parameters.qualityThreshold}%
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setShowNewJobModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                aria-label="Cancel new job creation"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateJob}
                disabled={!newJobData.name.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Create new job"
              >
                Create Job
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animal Details Modal */}
      {showAnimalModal && selectedAnimal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Animal Details</h3>
              <button
                onClick={() => setShowAnimalModal(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close animal details"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Animal ID</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.animalID}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Name</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.animalName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Species</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.species}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Breed</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.breed}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">BeadChip ID</label>
                  <p className="text-sm text-gray-900 font-mono">{selectedAnimal.beadChipId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">SNP Count</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.snpCount.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Quality Score</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.qualityScore}%</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Call Rate</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.callRate}%</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    selectedAnimal.status === 'Processed' ? 'bg-green-100 text-green-800' :
                    selectedAnimal.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                    selectedAnimal.status === 'Queued' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {selectedAnimal.status}
                  </span>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Upload Date</label>
                  <p className="text-sm text-gray-900">{selectedAnimal.uploadDate}</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => handleDownloadAnimal(selectedAnimal)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Download Data
              </button>
              <button
                onClick={() => setShowAnimalModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Processing Job Modal */}
      {showProcessingModal && selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Job Logs</h3>
              <button
                onClick={() => setShowProcessingModal(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close job logs"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Job Name</label>
                <p className="text-sm text-gray-900">{selectedJob.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  selectedJob.status === 'Running' ? 'bg-green-100 text-green-800' :
                  selectedJob.status === 'Completed' ? 'bg-green-100 text-green-800' :
                  selectedJob.status === 'Queued' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {selectedJob.status}
                </span>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Progress</label>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className={`h-2 rounded-full progress-bar ${
                      selectedJob.status === 'Running' ? 'bg-green-500' :
                      selectedJob.status === 'Completed' ? 'bg-green-500' :
                      selectedJob.status === 'Queued' ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ '--progress-width': `${selectedJob.progress}%` } as React.CSSProperties}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{selectedJob.progress}% complete</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="text-sm font-medium text-gray-500">Processing Logs</label>
                <div className="mt-2 text-xs font-mono text-gray-700 space-y-1">
                  <div>[{new Date().toLocaleTimeString()}] Starting SNP analysis...</div>
                  <div>[{new Date().toLocaleTimeString()}] Loading {selectedJob.animals} animal records...</div>
                  <div>[{new Date().toLocaleTimeString()}] Quality control checks in progress...</div>
                  <div>[{new Date().toLocaleTimeString()}] Data validation completed...</div>
                  <div>[{new Date().toLocaleTimeString()}] Results being compiled...</div>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowProcessingModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Wizard Modal */}
      {isImportWizardOpen && (
        <SNPImportWizard
          isOpen={isImportWizardOpen}
          onClose={() => setIsImportWizardOpen(false)}
          onComplete={() => {
            setIsImportWizardOpen(false);
            loadDashboardData();
          }}
        />
      )}
    </div>
  );
};

export default SNPAnalysisPage;