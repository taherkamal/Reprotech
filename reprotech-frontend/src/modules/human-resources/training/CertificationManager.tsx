import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Edit, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  User,
  Building,
  ExternalLink,
  FileText,
  Save,
  AlertCircle
} from 'lucide-react';
import { trainingService } from '../services/trainingService';
import { 
  Certification, 
  CertificationFormData, 
  CertificationFilters, 
  CertificationStatus,
  CertificationCategory,
  DEFAULT_TRAINING_CATEGORIES
} from '../types/trainingTypes';

interface CertificationManagerProps {
  className?: string;
}

const CertificationManager: React.FC<CertificationManagerProps> = ({ className = "" }) => {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [filteredCertifications, setFilteredCertifications] = useState<Certification[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCertification, setSelectedCertification] = useState<Certification | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  const [filters, setFilters] = useState<CertificationFilters>({
    status: undefined,
    category: undefined,
    employee: '',
    search: ''
  });

  const [formData, setFormData] = useState<CertificationFormData>({
    employeeId: '',
    title: '',
    issueDate: '',
    expiryDate: '',
    authority: '',
    certificateNumber: '',
    credentialUrl: '',
    category: 'Technical Skills',
    attachments: []
  });

  const [validation, setValidation] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [certifications, filters]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [certificationsData, employeesData] = await Promise.all([
        trainingService.getAllCertifications(),
        trainingService.getEmployeeOptions()
      ]);

      setCertifications(certificationsData);
      setEmployees(employeesData);
    } catch (err) {
      setError('Failed to load certifications');
      console.error('Error loading certifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = certifications;

    if (filters.status) {
      filtered = filtered.filter(cert => cert.status === filters.status);
    }

    if (filters.category) {
      filtered = filtered.filter(cert => cert.category === filters.category);
    }

    if (filters.employee) {
      filtered = filtered.filter(cert => cert.employeeId === filters.employee);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(cert => 
        cert.title.toLowerCase().includes(searchLower) ||
        cert.employeeName.toLowerCase().includes(searchLower) ||
        cert.authority.toLowerCase().includes(searchLower)
      );
    }

    setFilteredCertifications(filtered);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      status: undefined,
      category: undefined,
      employee: '',
      search: ''
    });
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      title: '',
      issueDate: '',
      expiryDate: '',
      authority: '',
      certificateNumber: '',
      credentialUrl: '',
      category: 'Technical Skills',
      attachments: []
    });
    setValidation({});
    setSelectedCertification(null);
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    if (!formData.employeeId) {
      errors.employeeId = 'Please select an employee';
    }

    if (!formData.title.trim()) {
      errors.title = 'Certification title is required';
    }

    if (!formData.issueDate) {
      errors.issueDate = 'Issue date is required';
    }

    if (!formData.authority.trim()) {
      errors.authority = 'Issuing authority is required';
    }

    if (formData.expiryDate && formData.issueDate) {
      const issueDate = new Date(formData.issueDate);
      const expiryDate = new Date(formData.expiryDate);
      if (expiryDate <= issueDate) {
        errors.expiryDate = 'Expiry date must be after issue date';
      }
    }

    if (formData.credentialUrl && !isValidUrl(formData.credentialUrl)) {
      errors.credentialUrl = 'Please enter a valid URL';
    }

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (validation[name]) {
      setValidation(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (selectedCertification) {
        // Update existing certification
        const updatedCertification = await trainingService.updateCertification(
          selectedCertification.id, 
          formData
        );
        setCertifications(prev => 
          prev.map(cert => cert.id === selectedCertification.id ? updatedCertification : cert)
        );
        setShowEditForm(false);
      } else {
        // Add new certification
        const newCertification = await trainingService.addCertification(formData);
        setCertifications(prev => [...prev, newCertification]);
        setShowAddForm(false);
      }
      
      resetForm();
    } catch (err) {
      setError('Failed to save certification. Please try again.');
      console.error('Error saving certification:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (certification: Certification) => {
    setSelectedCertification(certification);
    setFormData({
      employeeId: certification.employeeId,
      title: certification.title,
      issueDate: certification.issueDate,
      expiryDate: certification.expiryDate || '',
      authority: certification.authority,
      certificateNumber: certification.certificateNumber || '',
      credentialUrl: certification.credentialUrl || '',
      category: certification.category,
      attachments: certification.attachments || []
    });
    setShowEditForm(true);
  };

  const handleDelete = async (certificationId: string) => {
    if (window.confirm('Are you sure you want to delete this certification?')) {
      try {
        await trainingService.deleteCertification(certificationId);
        setCertifications(prev => prev.filter(cert => cert.id !== certificationId));
      } catch (err) {
        console.error('Error deleting certification:', err);
      }
    }
  };

  const getStatusColor = (status: CertificationStatus) => {
    switch (status) {
      case 'Valid': return 'text-green-600 bg-green-100';
      case 'Expired': return 'text-red-600 bg-red-100';
      case 'Pending': return 'text-yellow-600 bg-yellow-100';
      case 'Revoked': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: CertificationStatus) => {
    switch (status) {
      case 'Valid': return CheckCircle;
      case 'Expired': return AlertTriangle;
      case 'Pending': return Clock;
      case 'Revoked': return X;
      default: return AlertCircle;
    }
  };

  const exportCertifications = () => {
    const csvContent = [
      ['Employee Name', 'Title', 'Category', 'Issue Date', 'Expiry Date', 'Status', 'Authority', 'Certificate Number'].join(','),
      ...filteredCertifications.map(cert => [
        cert.employeeName,
        cert.title,
        cert.category,
        cert.issueDate,
        cert.expiryDate || '',
        cert.status,
        cert.authority,
        cert.certificateNumber || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `certifications-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading certifications...</span>
        </div>
      </div>
    );
  }

  const statusCounts = {
    valid: certifications.filter(c => c.status === 'Valid').length,
    expired: certifications.filter(c => c.status === 'Expired').length,
    pending: certifications.filter(c => c.status === 'Pending').length,
    total: certifications.length
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Award className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Certification Management</h2>
              <p className="text-gray-600">Manage employee certifications and track validity</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Certification</span>
          </button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Certifications</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.total}</p>
            </div>
            <Award className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valid</p>
              <p className="text-2xl font-bold text-green-600">{statusCounts.valid}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Expired</p>
              <p className="text-2xl font-bold text-red-600">{statusCounts.expired}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear All
            </button>
            <button
              onClick={exportCertifications}
              className="flex items-center space-x-2 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search certifications..."
            />
          </div>
          
          <select
            value={filters.status || ''}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="Valid">Valid</option>
            <option value="Expired">Expired</option>
            <option value="Pending">Pending</option>
            <option value="Revoked">Revoked</option>
          </select>
          
          <select
            value={filters.category || ''}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {DEFAULT_TRAINING_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          
          <select
            value={filters.employee}
            onChange={(e) => handleFilterChange('employee', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Employees</option>
            {employees.map(employee => (
              <option key={employee.id} value={employee.id}>{employee.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Certifications Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Certification
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Issue Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry Date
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
              {filteredCertifications.map(certification => {
                const StatusIcon = getStatusIcon(certification.status);
                return (
                  <tr key={certification.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="font-medium text-gray-900">{certification.employeeName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{certification.title}</div>
                        <div className="text-sm text-gray-500">{certification.authority}</div>
                        {certification.certificateNumber && (
                          <div className="text-xs text-gray-400">#{certification.certificateNumber}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                        {certification.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(certification.issueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {certification.expiryDate 
                        ? new Date(certification.expiryDate).toLocaleDateString()
                        : 'No expiry'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(certification.status)}`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {certification.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {certification.credentialUrl && (
                        <a
                          href={certification.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <button
                        onClick={() => handleEdit(certification)}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(certification.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Certification Form Modal */}
      {(showAddForm || showEditForm) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedCertification ? 'Edit Certification' : 'Add New Certification'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setShowEditForm(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.employeeId ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select employee</option>
                    {employees.map(employee => (
                      <option key={employee.id} value={employee.id}>{employee.name}</option>
                    ))}
                  </select>
                  {validation.employeeId && (
                    <p className="mt-1 text-sm text-red-600">{validation.employeeId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certification Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.title ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter certification title"
                  />
                  {validation.title && (
                    <p className="mt-1 text-sm text-red-600">{validation.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {DEFAULT_TRAINING_CATEGORIES.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issuing Authority <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="authority"
                    value={formData.authority}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.authority ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter issuing authority"
                  />
                  {validation.authority && (
                    <p className="mt-1 text-sm text-red-600">{validation.authority}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issue Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="issueDate"
                    value={formData.issueDate}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.issueDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validation.issueDate && (
                    <p className="mt-1 text-sm text-red-600">{validation.issueDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.expiryDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validation.expiryDate && (
                    <p className="mt-1 text-sm text-red-600">{validation.expiryDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certificate Number
                  </label>
                  <input
                    type="text"
                    name="certificateNumber"
                    value={formData.certificateNumber}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter certificate number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Credential URL
                  </label>
                  <input
                    type="url"
                    name="credentialUrl"
                    value={formData.credentialUrl}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.credentialUrl ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="https://example.com/certificate"
                  />
                  {validation.credentialUrl && (
                    <p className="mt-1 text-sm text-red-600">{validation.credentialUrl}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setShowEditForm(false);
                    resetForm();
                  }}
                  className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>{selectedCertification ? 'Update' : 'Add'} Certification</span>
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

export default CertificationManager; 