import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Cloud, 
  Database, 
  FileText, 
  Download, 
  Play, 
  Pause, 
  CheckCircle, 
  AlertCircle, 
  Trash2, 
  Eye, 
  Filter,
  Search,
  BarChart3,
  RefreshCw,
  Settings,
  Globe,
  HardDrive,
  Activity
} from 'lucide-react';

interface SNPDataset {
  id: string;
  name: string;
  description: string;
  species: string;
  samples: number;
  markers: number;
  fileSize: string;
  uploadDate: string;
  status: 'Uploading' | 'Processing' | 'Completed' | 'Failed';
  storageLocation: 'Local' | 'Cloud' | 'Hybrid';
  quality: {
    callRate: number;
    maf: number;
    hwePvalue: number;
    missingRate: number;
  };
  processing: {
    stage: string;
    progress: number;
    estimatedTime: string;
  };
}

const SNPPanelDatasets: React.FC = () => {
  const [datasets, setDatasets] = useState<SNPDataset[]>([
    {
      id: 'ds001',
      name: 'Holstein Dairy Cattle 50K',
      description: 'High-density SNP panel for Holstein dairy cattle with production traits',
      species: 'Bovine',
      samples: 2847,
      markers: 54609,
      fileSize: '1.2 GB',
      uploadDate: '2024-01-15',
      status: 'Completed',
      storageLocation: 'Cloud',
      quality: {
        callRate: 0.985,
        maf: 0.05,
        hwePvalue: 1e-6,
        missingRate: 0.015
      },
      processing: {
        stage: 'Complete',
        progress: 100,
        estimatedTime: '0 min'
      }
    },
    {
      id: 'ds002',
      name: 'Arabian Camel Genetics Panel',
      description: 'Custom SNP panel for Arabian camel breeding and adaptation studies',
      species: 'Camel',
      samples: 1256,
      markers: 32847,
      fileSize: '875 MB',
      uploadDate: '2024-01-18',
      status: 'Processing',
      storageLocation: 'Hybrid',
      quality: {
        callRate: 0.978,
        maf: 0.03,
        hwePvalue: 1e-5,
        missingRate: 0.022
      },
      processing: {
        stage: 'Quality Control',
        progress: 65,
        estimatedTime: '45 min'
      }
    },
    {
      id: 'ds003',
      name: 'Merino Sheep 15K',
      description: 'Woolmark certified SNP panel for Merino sheep wool quality traits',
      species: 'Ovine',
      samples: 892,
      markers: 15678,
      fileSize: '432 MB',
      uploadDate: '2024-01-20',
      status: 'Uploading',
      storageLocation: 'Local',
      quality: {
        callRate: 0.0,
        maf: 0.0,
        hwePvalue: 0.0,
        missingRate: 0.0
      },
      processing: {
        stage: 'Upload',
        progress: 25,
        estimatedTime: '12 min'
      }
    }
  ]);

  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [filterSpecies, setFilterSpecies] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const species = ['All', 'Bovine', 'Camel', 'Ovine', 'Caprine', 'Equine'];
  const statuses = ['All', 'Uploading', 'Processing', 'Completed', 'Failed'];

  const filteredDatasets = datasets.filter(dataset => {
    const matchesSpecies = filterSpecies === 'All' || dataset.species === filterSpecies;
    const matchesStatus = filterStatus === 'All' || dataset.status === filterStatus;
    const matchesSearch = dataset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dataset.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSpecies && matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-green-600 bg-green-100';
      case 'Processing': return 'text-blue-600 bg-blue-100';
      case 'Uploading': return 'text-yellow-600 bg-yellow-100';
      case 'Failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStorageIcon = (location: string) => {
    switch (location) {
      case 'Cloud': return <Cloud className="h-4 w-4 text-blue-600" />;
      case 'Local': return <HardDrive className="h-4 w-4 text-gray-600" />;
      case 'Hybrid': return <Globe className="h-4 w-4 text-purple-600" />;
      default: return <Database className="h-4 w-4 text-gray-600" />;
    }
  };

  const handleFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const processUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      // Simulate file upload process
      const newDataset: SNPDataset = {
        id: `ds${Date.now()}`,
        name: files[0].name.replace(/\.[^/.]+$/, ""),
        description: 'User uploaded dataset',
        species: 'Unknown',
        samples: 0,
        markers: 0,
        fileSize: `${(files[0].size / (1024 * 1024)).toFixed(1)} MB`,
        uploadDate: new Date().toISOString().split('T')[0],
        status: 'Uploading',
        storageLocation: 'Local',
        quality: {
          callRate: 0,
          maf: 0,
          hwePvalue: 0,
          missingRate: 0
        },
        processing: {
          stage: 'Upload',
          progress: 0,
          estimatedTime: '15 min'
        }
      };
      setDatasets([...datasets, newDataset]);
      setShowUploadModal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">SNP Panel Datasets</h2>
            <p className="text-gray-600 mt-1">Manage and analyze large-scale SNP datasets with cloud integration</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Dataset</span>
          </button>
        </div>

        {/* Filters and Search */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search datasets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={filterSpecies}
            onChange={(e) => setFilterSpecies(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {species.map(spec => (
              <option key={spec} value={spec}>{spec} Species</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status === 'All' ? 'All Status' : status}</option>
            ))}
          </select>

          <button className="flex items-center justify-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="h-4 w-4" />
            <span>Advanced</span>
          </button>
        </div>
      </div>

      {/* Datasets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDatasets.map(dataset => (
          <div key={dataset.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Dataset Header */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{dataset.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{dataset.description}</p>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(dataset.status)}`}>
                      {dataset.status}
                    </span>
                    <span className="text-xs text-gray-500">{dataset.species}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  {getStorageIcon(dataset.storageLocation)}
                </div>
              </div>
            </div>

            {/* Dataset Stats */}
            <div className="p-4 bg-gray-50">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Samples:</span>
                  <span className="ml-1 font-medium">{dataset.samples.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-500">Markers:</span>
                  <span className="ml-1 font-medium">{dataset.markers.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-500">Size:</span>
                  <span className="ml-1 font-medium">{dataset.fileSize}</span>
                </div>
                <div>
                  <span className="text-gray-500">Uploaded:</span>
                  <span className="ml-1 font-medium">{dataset.uploadDate}</span>
                </div>
              </div>
            </div>

            {/* Processing Status */}
            {dataset.status !== 'Completed' && (
              <div className="p-4 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">{dataset.processing.stage}</span>
                  <span className="text-gray-500">{dataset.processing.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${dataset.processing.progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">ETA: {dataset.processing.estimatedTime}</p>
              </div>
            )}

            {/* Quality Metrics (for completed datasets) */}
            {dataset.status === 'Completed' && (
              <div className="p-4 border-t border-gray-100">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Quality Metrics</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Call Rate:</span>
                    <span className="font-medium">{(dataset.quality.callRate * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">MAF:</span>
                    <span className="font-medium">{dataset.quality.maf.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Missing:</span>
                    <span className="font-medium">{(dataset.quality.missingRate * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">HWE p-val:</span>
                    <span className="font-medium">{dataset.quality.hwePvalue.toExponential(1)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="p-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-green-600 transition-colors">
                    <Download className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                    <BarChart3 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                    <Settings className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload SNP Dataset</h3>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Drop your files here or click to browse</p>
                <p className="text-sm text-gray-500 mb-4">Supports: .bed, .bim, .fam, .vcf, .txt</p>
                
                <button
                  onClick={handleFileUpload}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Select Files
                </button>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".bed,.bim,.fam,.vcf,.txt"
                  onChange={processUpload}
                  className="hidden"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{datasets.length}</div>
            <div className="text-sm text-gray-500">Total Datasets</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {datasets.reduce((sum, d) => sum + d.samples, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Total Samples</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {datasets.reduce((sum, d) => sum + d.markers, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Total SNPs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {datasets.filter(d => d.status === 'Completed').length}
            </div>
            <div className="text-sm text-gray-500">Ready for Analysis</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SNPPanelDatasets; 