import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RefreshCw,
  User,
  Database,
  BarChart3,
  History,
  Settings,
  Download,
  Search,
  Plus,
  Edit,
  Trash2,
  Filter,
  Check,
  X,
  Eye,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  genotypeParserService, 
  ImportFileMetadata, 
  ParsedGenotype, 
  AnimalMatch, 
  ValidationResult, 
  QAMetrics,
  ImportResult,
  ValidationIssue
} from '@/services/genotypeParserService';

interface BulkGenotypeImporterProps {
  onImportComplete?: (result: ImportResult) => void;
  onClose?: () => void;
}

interface UploadedFile {
  file: File;
  id: string;
  metadata?: ImportFileMetadata;
  parsedData?: ParsedGenotype[];
  animalMatches?: AnimalMatch[];
  validationResults?: ValidationResult[];
  qaMetrics?: QAMetrics;
  status: 'uploaded' | 'parsing' | 'parsed' | 'validating' | 'validated' | 'ready' | 'importing' | 'imported' | 'error';
  error?: string;
}

interface NewAnimalData {
  sampleId: string;
  name: string;
  species: string;
  sex: 'Male' | 'Female';
  breed?: string;
}

const BulkGenotypeImporter: React.FC<BulkGenotypeImporterProps> = ({ 
  onImportComplete, 
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'mapping' | 'validation' | 'correction' | 'import' | 'history'>('upload');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importHistory, setImportHistory] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'valid' | 'warning' | 'error'>('all');
  const [showManualMapping, setShowManualMapping] = useState(false);
  const [newAnimalData, setNewAnimalData] = useState<NewAnimalData | null>(null);
  const [importSettings, setImportSettings] = useState({
    overwriteExisting: false,
    minQualityScore: 70,
    createNewAnimals: false,
    requireAnimalMatch: true
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropzoneRef = useRef<HTMLDivElement>(null);

  // File upload handlers
  const handleFileUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const newFiles: UploadedFile[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const uploadedFile: UploadedFile = {
        file,
        id: `file-${Date.now()}-${i}`,
        status: 'uploaded'
      };
      
      try {
        setIsProcessing(true);
        uploadedFile.status = 'parsing';
        
        // Parse metadata
        const metadata = await genotypeParserService.parseFileMetadata(file);
        uploadedFile.metadata = metadata;
        uploadedFile.status = 'parsed';
        
        newFiles.push(uploadedFile);
      } catch (error) {
        uploadedFile.status = 'error';
        uploadedFile.error = error instanceof Error ? error.message : 'Unknown error';
        newFiles.push(uploadedFile);
      }
    }
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
    setIsProcessing(false);
    
    // Auto-select first file if none selected
    if (!selectedFile && newFiles.length > 0) {
      setSelectedFile(newFiles[0].id);
    }
  }, [selectedFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  }, [handleFileUpload]);

  // Processing handlers
  const processFile = async (fileId: string) => {
    const file = uploadedFiles.find(f => f.id === fileId);
    if (!file || !file.metadata) return;
    
    setIsProcessing(true);
    
    try {
      // Parse genotype data
      file.status = 'parsing';
      setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'parsing' } : f));
      
      const parsedData = await genotypeParserService.parseGenotypeData(file.file, file.metadata);
      file.parsedData = parsedData;
      
      // Get unique sample IDs
      const sampleIds = Array.from(new Set(parsedData.map(g => g.sampleId)));
      
      // Match animals
      const animalMatches = await genotypeParserService.matchAnimals(sampleIds);
      file.animalMatches = animalMatches;
      
      // Validate genotypes
      file.status = 'validating';
      setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'validating' } : f));
      
      const validationResults = await genotypeParserService.validateGenotypes(parsedData, animalMatches);
      file.validationResults = validationResults;
      
      // Calculate QA metrics
      const qaMetrics = await genotypeParserService.calculateQAMetrics(validationResults);
      file.qaMetrics = qaMetrics;
      
      file.status = 'validated';
      setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, ...file } : f));
      
      // Auto-switch to validation tab
      setActiveTab('validation');
      
    } catch (error) {
      const updatedFile = uploadedFiles.find(f => f.id === fileId);
      if (updatedFile) {
        updatedFile.status = 'error';
        updatedFile.error = error instanceof Error ? error.message : 'Processing failed';
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? updatedFile : f));
      }
    }
    
    setIsProcessing(false);
  };

  const handleImport = async () => {
    const file = uploadedFiles.find(f => f.id === selectedFile);
    if (!file || !file.parsedData || !file.animalMatches || !file.validationResults) return;
    
    setIsProcessing(true);
    
    try {
      file.status = 'importing';
      setUploadedFiles(prev => prev.map(f => f.id === selectedFile ? { ...f, status: 'importing' } : f));
      
      const result = await genotypeParserService.importGenotypes(
        file.parsedData,
        file.animalMatches,
        file.validationResults,
        {
          overwriteExisting: importSettings.overwriteExisting,
          minQualityScore: importSettings.minQualityScore,
          userId: 'current-user-id',
          batchId: `batch-${Date.now()}`
        }
      );
      
      file.status = 'imported';
      setUploadedFiles(prev => prev.map(f => f.id === selectedFile ? { ...f, status: 'imported' } : f));
      
      // Load import history
      const history = await genotypeParserService.getImportHistory();
      setImportHistory(history);
      
      // Switch to history tab
      setActiveTab('history');
      
      // Call completion callback
      if (onImportComplete) {
        onImportComplete(result);
      }
      
    } catch (error) {
      const updatedFile = uploadedFiles.find(f => f.id === selectedFile);
      if (updatedFile) {
        updatedFile.status = 'error';
        updatedFile.error = error instanceof Error ? error.message : 'Import failed';
        setUploadedFiles(prev => prev.map(f => f.id === selectedFile ? updatedFile : f));
      }
    }
    
    setIsProcessing(false);
  };

  const handleManualMapping = (sampleId: string, animalId: string) => {
    if (!selectedFile) return;
    
    const file = uploadedFiles.find(f => f.id === selectedFile);
    if (!file || !file.animalMatches) return;
    
    const updatedMatches = file.animalMatches.map(match => {
      if (match.sampleId === sampleId) {
        return {
          ...match,
          animalId,
          matchType: 'manual' as const,
          matchConfidence: 1.0
        };
      }
      return match;
    });
    
    file.animalMatches = updatedMatches;
    setUploadedFiles(prev => prev.map(f => f.id === selectedFile ? { ...f, animalMatches: updatedMatches } : f));
  };

  const handleCreateNewAnimal = async (newAnimalData: NewAnimalData) => {
    try {
      const result = await genotypeParserService.createNewAnimal(newAnimalData.sampleId, {
        name: newAnimalData.name,
        species: newAnimalData.species,
        sex: newAnimalData.sex,
        breed: newAnimalData.breed
      });
      
      handleManualMapping(newAnimalData.sampleId, result.animalId);
      setNewAnimalData(null);
      
    } catch (error) {
      console.error('Failed to create new animal:', error);
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    if (selectedFile === fileId) {
      setSelectedFile(null);
    }
  };

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'uploaded': return <FileText className="w-4 h-4 text-blue-500" />;
      case 'parsing': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'parsed': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'validating': return <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />;
      case 'validated': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'ready': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'importing': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'imported': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  const getValidationIcon = (status: ValidationResult['status']) => {
    switch (status) {
      case 'valid': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <CheckCircle2 className="w-4 h-4 text-gray-500" />;
    }
  };

  const currentFile = uploadedFiles.find(f => f.id === selectedFile);
  const filteredValidationResults = currentFile?.validationResults?.filter(result => {
    if (filterStatus === 'all') return true;
    return result.status === filterStatus;
  }) || [];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bulk Genotype Importer</h1>
          <p className="text-sm text-gray-600">Upload and process SNP genotype files for multiple animals</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            <Upload className="w-4 h-4 mr-2" />
            Add Files
          </Button>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="w-4 h-4 mr-2" />
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'upload', label: 'Upload', icon: Upload },
            { id: 'mapping', label: 'Mapping', icon: User },
            { id: 'validation', label: 'Validation', icon: CheckCircle2 },
            { id: 'correction', label: 'Correction', icon: Edit },
            { id: 'import', label: 'Import', icon: Database },
            { id: 'history', label: 'History', icon: History }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center pb-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          {/* File Upload Zone */}
          <div
            ref={dropzoneRef}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
          >
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Upload SNP Genotype Files
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Drag and drop TXT or CSV files here, or click to browse
            </p>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
            >
              Select Files
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".txt,.csv"
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
            />
          </div>

          {/* File List */}
          {uploadedFiles.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-4 py-3 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Uploaded Files</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className={`p-4 hover:bg-gray-50 cursor-pointer ${
                      selectedFile === file.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                    onClick={() => setSelectedFile(file.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(file.status)}
                        <div>
                          <div className="font-medium text-gray-900">{file.file.name}</div>
                          <div className="text-sm text-gray-500">
                            {(file.file.size / 1024).toFixed(1)} KB
                            {file.metadata && (
                              <span className="ml-2">
                                • {file.metadata.estimatedAnimals} animals
                                • {file.metadata.estimatedSNPs} SNPs
                                • {file.metadata.format.toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {file.status === 'parsed' && (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              processFile(file.id);
                            }}
                            disabled={isProcessing}
                          >
                            Process
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(file.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    {file.error && (
                      <div className="mt-2 text-sm text-red-600">{file.error}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mapping Tab */}
      {activeTab === 'mapping' && currentFile && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Animal Mapping</h3>
              <p className="text-sm text-gray-600">Review and correct sample ID to animal mapping</p>
            </div>
            <div className="p-4">
              {currentFile.animalMatches ? (
                <div className="space-y-4">
                  {currentFile.animalMatches.map((match) => (
                    <div
                      key={match.sampleId}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="font-medium text-gray-900">{match.sampleId}</div>
                        <div className="text-sm text-gray-500">
                          {match.animalId ? (
                            <span className="flex items-center">
                              <CheckCircle2 className="w-4 h-4 text-green-500 mr-1" />
                              {match.animalName} ({match.internalNumber})
                            </span>
                          ) : (
                            <span className="flex items-center">
                              <XCircle className="w-4 h-4 text-red-500 mr-1" />
                              No match found
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {match.matchType && (
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            match.matchType === 'direct_id' ? 'bg-green-100 text-green-800' :
                            match.matchType === 'beadchip_lookup' ? 'bg-blue-100 text-blue-800' :
                            match.matchType === 'manual' ? 'bg-purple-100 text-purple-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {match.matchType.replace('_', ' ')}
                          </span>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowManualMapping(true)}
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No mapping data available. Please process the file first.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Validation Tab */}
      {activeTab === 'validation' && currentFile && (
        <div className="space-y-6">
          {/* QA Metrics Summary */}
          {currentFile.qaMetrics && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600">Total Samples</div>
                <div className="text-2xl font-bold text-gray-900">{currentFile.qaMetrics.totalSamples}</div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600">Average Call Rate</div>
                <div className="text-2xl font-bold text-gray-900">{(currentFile.qaMetrics.averageCallRate * 100).toFixed(1)}%</div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600">Passed QC</div>
                <div className="text-2xl font-bold text-green-600">{currentFile.qaMetrics.passedQC}</div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600">Failed QC</div>
                <div className="text-2xl font-bold text-red-600">{currentFile.qaMetrics.failedQC}</div>
              </div>
            </div>
          )}

          {/* Validation Results Table */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Validation Results</h3>
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="all">All Status</option>
                  <option value="valid">Valid</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sample ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Animal
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      SNPs
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Call Rate
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quality
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredValidationResults.map((result) => (
                    <tr key={result.sampleId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {result.sampleId}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {result.animalMatched ? (
                          <span className="flex items-center">
                            <CheckCircle2 className="w-4 h-4 text-green-500 mr-1" />
                            Matched
                          </span>
                        ) : (
                          <span className="flex items-center">
                            <XCircle className="w-4 h-4 text-red-500 mr-1" />
                            Not found
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {result.validSNPs.toLocaleString()} / {result.snpCount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {(result.callRate * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className={`h-2 rounded-full ${
                                result.qualityScore >= 90 ? 'bg-green-500' :
                                result.qualityScore >= 80 ? 'bg-yellow-500' :
                                result.qualityScore >= 70 ? 'bg-orange-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${result.qualityScore}%` }}
                            />
                          </div>
                          <span className="text-xs">{result.qualityScore}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <div className="flex items-center">
                          {getValidationIcon(result.status)}
                          <span className="ml-1 capitalize">{result.status}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Show detailed validation issues
                            console.log('Validation issues:', result.issues);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Correction Tab */}
      {activeTab === 'correction' && currentFile && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Data Corrections</h3>
              <p className="text-sm text-gray-600">Review and fix validation issues</p>
            </div>
            <div className="p-4">
              {currentFile.validationResults?.filter(r => r.status === 'error' || r.status === 'warning').length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900">No corrections needed</p>
                  <p className="text-sm text-gray-600">All samples passed validation</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentFile.validationResults?.filter(r => r.status === 'error' || r.status === 'warning').map((result) => (
                    <div
                      key={result.sampleId}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {getValidationIcon(result.status)}
                          <span className="font-medium text-gray-900">{result.sampleId}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {!result.animalMatched && (
                            <Button
                              size="sm"
                              onClick={() => setNewAnimalData({
                                sampleId: result.sampleId,
                                name: result.sampleId,
                                species: 'Bovine',
                                sex: 'Female'
                              })}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Create Animal
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowManualMapping(true)}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit Mapping
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {result.issues.map((issue, index) => (
                          <div
                            key={index}
                            className={`p-2 rounded text-sm ${
                              issue.severity === 'error' ? 'bg-red-50 text-red-700' :
                              issue.severity === 'warning' ? 'bg-yellow-50 text-yellow-700' :
                              'bg-blue-50 text-blue-700'
                            }`}
                          >
                            <div className="font-medium">{issue.message}</div>
                            {issue.recommendation && (
                              <div className="text-xs mt-1 opacity-75">
                                Recommendation: {issue.recommendation}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Import Tab */}
      {activeTab === 'import' && currentFile && (
        <div className="space-y-6">
          {/* Import Settings */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Import Settings</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="overwrite"
                  checked={importSettings.overwriteExisting}
                  onChange={(e) => setImportSettings(prev => ({ ...prev, overwriteExisting: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <label htmlFor="overwrite" className="text-sm text-gray-700">
                  Overwrite existing genotype data
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="createNew"
                  checked={importSettings.createNewAnimals}
                  onChange={(e) => setImportSettings(prev => ({ ...prev, createNewAnimals: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <label htmlFor="createNew" className="text-sm text-gray-700">
                  Create new animals for unmatched samples
                </label>
              </div>
              <div className="flex items-center space-x-4">
                <label className="text-sm text-gray-700">Minimum Quality Score:</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={importSettings.minQualityScore}
                  onChange={(e) => setImportSettings(prev => ({ ...prev, minQualityScore: Number(e.target.value) }))}
                  className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>
          </div>

          {/* Import Summary */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Import Summary</h3>
            </div>
            <div className="p-4">
              {currentFile.validationResults ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {currentFile.validationResults.filter(r => r.animalMatched && r.qualityScore >= importSettings.minQualityScore).length}
                    </div>
                    <div className="text-sm text-gray-600">Ready to Import</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                      {currentFile.validationResults.filter(r => !r.animalMatched || r.qualityScore < importSettings.minQualityScore).length}
                    </div>
                    <div className="text-sm text-gray-600">Need Attention</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {currentFile.validationResults.filter(r => r.status === 'error').length}
                    </div>
                    <div className="text-sm text-gray-600">Errors</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No validation data available</p>
                </div>
              )}
            </div>
          </div>

          {/* Import Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleImport}
              disabled={isProcessing || !currentFile.validationResults}
              className="px-8 py-3"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 mr-2" />
                  Import Genotypes
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Import History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      File Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Samples
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {importHistory.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {entry.fileName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(entry.importDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {entry.userName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {entry.successfulImports} / {entry.processedSamples}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          entry.status === 'completed' ? 'bg-green-100 text-green-800' :
                          entry.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Show detailed import log
                            console.log('Import details:', entry);
                          }}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* New Animal Modal */}
      {newAnimalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Animal</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sample ID
                </label>
                <input
                  type="text"
                  value={newAnimalData.sampleId}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Animal Name
                </label>
                <input
                  type="text"
                  value={newAnimalData.name}
                  onChange={(e) => setNewAnimalData(prev => prev ? { ...prev, name: e.target.value } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Species
                </label>
                <select
                  value={newAnimalData.species}
                  onChange={(e) => setNewAnimalData(prev => prev ? { ...prev, species: e.target.value } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Bovine">Bovine</option>
                  <option value="Equine">Equine</option>
                  <option value="Ovine">Ovine</option>
                  <option value="Caprine">Caprine</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sex
                </label>
                <select
                  value={newAnimalData.sex}
                  onChange={(e) => setNewAnimalData(prev => prev ? { ...prev, sex: e.target.value as 'Male' | 'Female' } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Breed (Optional)
                </label>
                <input
                  type="text"
                  value={newAnimalData.breed || ''}
                  onChange={(e) => setNewAnimalData(prev => prev ? { ...prev, breed: e.target.value } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setNewAnimalData(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleCreateNewAnimal(newAnimalData)}
              >
                Create Animal
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkGenotypeImporter; 