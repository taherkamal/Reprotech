import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Download, 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  FolderOpen,
  Calendar,
  User,
  FileCheck,
  Shield,
  Tag,
  Clock,
  AlertCircle,
  CheckCircle,
  X,
  Save,
  Paperclip,
  Archive,
  Share2,
  History,
  Star,
  Lock,
  Globe,
  File,
  Image,
  Video,
  Music,
  Code,
  Zap,
  List,
  Grid,
  Mail,
  Receipt,
  BarChart3
} from 'lucide-react';
import { DocumentRepository, CRMDocument, DocumentCategory } from '../types/crmTypes';
import { crmApiService } from '../services/crmApiService';

interface DocumentCenterProps {
  customerId: string;
  customerName?: string;
}

interface DocumentFilter {
  category: string;
  type: string;
  dateRange: string;
  securityLevel: string;
  searchTerm: string;
}

export const DocumentCenter: React.FC<DocumentCenterProps> = ({ customerId, customerName }) => {
  const [repository, setRepository] = useState<DocumentRepository | null>(null);
  const [documents, setDocuments] = useState<CRMDocument[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  
  const [filters, setFilters] = useState<DocumentFilter>({
    category: 'all',
    type: 'all',
    dateRange: 'all',
    securityLevel: 'all',
    searchTerm: ''
  });

  const [uploadForm, setUploadForm] = useState({
    file: null as File | null,
    category: 'COMMUNICATIONS' as const,
    subcategory: '',
    description: '',
    tags: [] as string[],
    securityClassification: 'INTERNAL' as const,
    newTag: ''
  });

  useEffect(() => {
    fetchDocuments();
  }, [customerId]);

  const fetchDocuments = async () => {
    if (!customerId) return;
    
    setLoading(true);
    try {
      const response = await crmApiService.getCustomerDocuments(customerId);
      if (response.success) {
        setRepository(response.data);
        
        // Flatten documents from all categories
        const allDocs: CRMDocument[] = [];
        response.data.categories.forEach(category => {
          allDocs.push(...category.documents);
        });
        setDocuments(allDocs);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.file) return;

    setUploadLoading(true);
    try {
      const metadata = {
        category: uploadForm.category,
        subcategory: uploadForm.subcategory,
        description: uploadForm.description,
        tags: [...uploadForm.tags, `customer:${customerId}`, ...(customerName ? [`customer-name:${customerName}`] : [])],
        securityClassification: uploadForm.securityClassification,
        name: uploadForm.file.name,
        type: uploadForm.file.type || 'application/octet-stream',
        author: {
          id: 'current-user',
          name: 'Current User',
          role: 'User',
          email: 'user@reprotech.com'
        },
        version: '1.0',
        versionHistory: [],
        isLatestVersion: true,
        accessPermissions: [],
        relatedProjects: [],
        relatedAnimals: [],
        retentionPolicy: {
          retentionPeriod: 7,
          disposalMethod: 'ARCHIVE' as const,
          nextReviewDate: new Date(Date.now() + 7 * 365 * 24 * 60 * 60 * 1000).toISOString()
        },
        approvalStatus: 'DRAFT' as const
      };

      const response = await crmApiService.uploadDocument(customerId, uploadForm.file, metadata);
      if (response.success) {
        await fetchDocuments();
        setShowUploadModal(false);
        resetUploadForm();
      }
    } catch (error) {
      console.error('Error uploading document:', error);
    } finally {
      setUploadLoading(false);
    }
  };

  const resetUploadForm = () => {
    setUploadForm({
      file: null,
      category: 'COMMUNICATIONS',
      subcategory: '',
      description: '',
      tags: [],
      securityClassification: 'INTERNAL',
      newTag: ''
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadForm(prev => ({ ...prev, file }));
    }
  };

  const addTag = () => {
    if (uploadForm.newTag.trim() && !uploadForm.tags.includes(uploadForm.newTag.trim())) {
      setUploadForm(prev => ({
        ...prev,
        tags: [...prev.tags, uploadForm.newTag.trim()],
        newTag: ''
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setUploadForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleDocumentSelect = (documentId: string) => {
    const newSelected = new Set(selectedDocuments);
    if (newSelected.has(documentId)) {
      newSelected.delete(documentId);
    } else {
      newSelected.add(documentId);
    }
    setSelectedDocuments(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedDocuments.size === filteredDocuments.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(filteredDocuments.map(d => d.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDocuments.size === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedDocuments.size} document(s)?`)) {
      try {
        await Promise.all(
          Array.from(selectedDocuments).map(documentId =>
            crmApiService.deleteDocument(customerId, documentId)
          )
        );
        await fetchDocuments();
        setSelectedDocuments(new Set());
      } catch (error) {
        console.error('Error deleting documents:', error);
      }
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('image')) return <Image className="h-5 w-5 text-blue-600" />;
    if (mimeType.includes('video')) return <Video className="h-5 w-5 text-red-600" />;
    if (mimeType.includes('audio')) return <Music className="h-5 w-5 text-green-600" />;
    if (mimeType.includes('code') || mimeType.includes('script')) return <Code className="h-5 w-5 text-purple-600" />;
    if (mimeType.includes('pdf')) return <FileText className="h-5 w-5 text-red-600" />;
    return <File className="h-5 w-5 text-gray-600" />;
  };

  const getSecurityIcon = (level: string) => {
    switch (level) {
      case 'PUBLIC': return <Globe className="h-4 w-4 text-green-600" />;
      case 'INTERNAL': return <Shield className="h-4 w-4 text-blue-600" />;
      case 'CONFIDENTIAL': return <Lock className="h-4 w-4 text-orange-600" />;
      case 'RESTRICTED': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Shield className="h-4 w-4 text-gray-600" />;
    }
  };

  const getApprovalIcon = (status: string) => {
    switch (status) {
      case 'APPROVED': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'PENDING_APPROVAL': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'REJECTED': return <X className="h-4 w-4 text-red-600" />;
      case 'DRAFT': return <Edit className="h-4 w-4 text-gray-600" />;
      default: return <FileCheck className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredDocuments = documents.filter(doc => {
    if (filters.searchTerm && !doc.name.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
      return false;
    }
    if (filters.category !== 'all' && doc.category !== filters.category) {
      return false;
    }
    if (filters.securityLevel !== 'all' && doc.securityClassification !== filters.securityLevel) {
      return false;
    }
    return true;
  });

  const categories = [
    { id: 'all', name: 'All Documents', icon: FileText },
    { id: 'COMMUNICATIONS', name: 'Communications', icon: Mail },
    { id: 'CONTRACTS_LEGAL', name: 'Contracts & Legal', icon: FileCheck },
    { id: 'FINANCIAL_DOCUMENTS', name: 'Financial', icon: Receipt },
    { id: 'TECHNICAL_REPORTS', name: 'Technical Reports', icon: BarChart3 },
    { id: 'MARKETING_MATERIALS', name: 'Marketing', icon: Zap }
  ];

  return (
    <div className="space-y-6">
      {/* Customer Context Header */}
      {customerName && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h4 className="text-lg font-medium text-blue-900">
                Document Center for {customerName}
              </h4>
              <p className="text-sm text-blue-700">
                Customer ID: {customerId} • All documents are linked to this customer
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">
            {customerName ? 'Customer Documents' : 'Document Center'}
          </h3>
          <p className="text-sm text-gray-600">
            {repository ? `${repository.totalDocuments} documents • ${formatFileSize(repository.storageUsed * 1024 * 1024)} used` : 'Loading...'}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-md"
          >
            {viewMode === 'grid' ? <List className="h-5 w-5" /> : <Grid className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-3 py-2 border rounded-md transition-colors ${
              showFilters ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white border rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                value={filters.searchTerm}
                onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search documents..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="COMMUNICATIONS">Communications</option>
                <option value="CONTRACTS_LEGAL">Contracts & Legal</option>
                <option value="FINANCIAL_DOCUMENTS">Financial</option>
                <option value="TECHNICAL_REPORTS">Technical Reports</option>
                <option value="MARKETING_MATERIALS">Marketing</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Security Level</label>
              <select
                value={filters.securityLevel}
                onChange={(e) => setFilters(prev => ({ ...prev, securityLevel: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Levels</option>
                <option value="PUBLIC">Public</option>
                <option value="INTERNAL">Internal</option>
                <option value="CONFIDENTIAL">Confidential</option>
                <option value="RESTRICTED">Restricted</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Actions */}
      {selectedDocuments.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-blue-900">
                {selectedDocuments.size} document(s) selected
              </span>
              <button
                onClick={handleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                {selectedDocuments.size === filteredDocuments.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBulkDelete}
                className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
              <button className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200">
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
              <button className="flex items-center space-x-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200">
                <Archive className="h-4 w-4" />
                <span>Archive</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Documents List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredDocuments.length > 0 ? (
        <div className="bg-white border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedDocuments.size === filteredDocuments.length && filteredDocuments.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Document
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Security
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Modified
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDocuments.map((document) => (
                  <tr key={document.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedDocuments.has(document.id)}
                        onChange={() => handleDocumentSelect(document.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 mr-3">
                          {getFileIcon(document.mimeType)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{document.name}</div>
                          <div className="text-sm text-gray-500">{document.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {document.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatFileSize(document.size)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        {getSecurityIcon(document.securityClassification)}
                        <span className="text-sm text-gray-600">{document.securityClassification}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        {getApprovalIcon(document.approvalStatus)}
                        <span className="text-sm text-gray-600">{document.approvalStatus}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(document.modifiedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button className="text-blue-600 hover:text-blue-900" title="View">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-indigo-600 hover:text-indigo-900" title="Download">
                        <Download className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900" title="Share">
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-900" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-lg p-12 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
          <p className="text-gray-600 mb-6">
            {filters.searchTerm || filters.category !== 'all' || filters.securityLevel !== 'all' 
              ? 'No documents match your current filters' 
              : 'Upload your first document to get started'}
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Document</span>
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Upload Document</h2>
                {customerName && (
                  <p className="text-sm text-gray-600 mt-1">
                    Uploading to: {customerName} ({customerId})
                  </p>
                )}
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFileUpload} className="p-6 space-y-6">
              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    required
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                  >
                    <Upload className="h-8 w-8 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      Click to upload or drag and drop
                    </span>
                  </label>
                  {uploadForm.file && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">{uploadForm.file.name}</p>
                      <p className="text-sm text-blue-600">
                        {formatFileSize(uploadForm.file.size)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Category and Security */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="COMMUNICATIONS">Communications</option>
                    <option value="CONTRACTS_LEGAL">Contracts & Legal</option>
                    <option value="FINANCIAL_DOCUMENTS">Financial Documents</option>
                    <option value="TECHNICAL_REPORTS">Technical Reports</option>
                    <option value="MARKETING_MATERIALS">Marketing Materials</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Security Level
                  </label>
                  <select
                    value={uploadForm.securityClassification}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, securityClassification: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="INTERNAL">Internal</option>
                    <option value="CONFIDENTIAL">Confidential</option>
                    <option value="RESTRICTED">Restricted</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter document description..."
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {uploadForm.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={uploadForm.newTag}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, newTag: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a tag"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadLoading || !uploadForm.file}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {uploadLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Document</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}; 