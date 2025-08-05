import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  X, 
  Search, 
  Filter, 
  Settings, 
  Globe, 
  Calendar, 
  Percent, 
  Building, 
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  Download,
  Upload
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  TaxProfile, 
  TaxType, 
  TaxApplicationScope,
  TaxConfiguration,
  TaxValidationResult
} from '../types/taxTypes';
import { taxService } from '../services/taxService';

interface TaxProfileManagerProps {
  className?: string;
}

const TaxProfileManager: React.FC<TaxProfileManagerProps> = ({ className = '' }) => {
  const [profiles, setProfiles] = useState<TaxProfile[]>([]);
  const [configuration, setConfiguration] = useState<TaxConfiguration | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTaxType, setSelectedTaxType] = useState<TaxType | 'ALL'>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<TaxProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [validationResults, setValidationResults] = useState<Record<string, TaxValidationResult>>({});

  // Form state for creating/editing profiles
  const [formData, setFormData] = useState<Partial<TaxProfile>>({
    name: '',
    country: '',
    region: '',
    taxType: TaxType.VAT,
    rate: 0,
    appliesTo: [],
    effectiveDate: new Date().toISOString().split('T')[0],
    isActive: true,
    description: '',
    taxCode: '',
    accountCode: '',
    reportingCategory: '',
    filingFrequency: 'Monthly',
    dueDate: 20,
    requiresDeclaration: true,
    minimumThreshold: 0,
    maximumThreshold: undefined,
    taxAuthority: '',
    registrationNumber: '',
    contactInfo: {
      name: '',
      phone: '',
      email: '',
      website: '',
      address: ''
    }
  });

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [profilesData, configData] = await Promise.all([
        taxService.getTaxProfiles(),
        taxService.getConfiguration()
      ]);
      
      setProfiles(profilesData);
      setConfiguration(configData);
    } catch (err) {
      console.error('Error loading tax profiles:', err);
      setError('Failed to load tax profiles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Filter profiles based on search and filters
  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         profile.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         profile.taxCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedTaxType === 'ALL' || profile.taxType === selectedTaxType;
    const matchesCountry = selectedCountry === 'ALL' || profile.country === selectedCountry;
    
    return matchesSearch && matchesType && matchesCountry;
  });

  // Get unique countries from profiles
  const getUniqueCountries = () => {
    const countries = profiles.map(p => p.country);
    return [...new Set(countries)].sort();
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setError(null);
      
      // Validate form data
      const validation = await validateForm();
      if (!validation.isValid) {
        setError(validation.errors.join(', '));
        return;
      }
      
      const profileData: TaxProfile = {
        ...formData,
        id: selectedProfile?.id || `TAX-${Date.now()}`,
        createdAt: selectedProfile?.createdAt || new Date().toISOString(),
        createdBy: selectedProfile?.createdBy || 'current-user',
        updatedAt: new Date().toISOString(),
        updatedBy: 'current-user'
      } as TaxProfile;
      
      await taxService.saveTaxProfile(profileData);
      
      // Reload data
      await loadData();
      
      // Reset form
      resetForm();
      setShowCreateModal(false);
      setShowEditModal(false);
      
    } catch (err) {
      console.error('Error saving tax profile:', err);
      setError('Failed to save tax profile. Please try again.');
    }
  };

  // Validate form
  const validateForm = async (): Promise<{ isValid: boolean; errors: string[] }> => {
    const errors: string[] = [];
    
    if (!formData.name?.trim()) {
      errors.push('Profile name is required');
    }
    
    if (!formData.country?.trim()) {
      errors.push('Country is required');
    }
    
    if (!formData.taxCode?.trim()) {
      errors.push('Tax code is required');
    }
    
    if (!formData.rate || formData.rate < 0 || formData.rate > 1) {
      errors.push('Tax rate must be between 0 and 1 (e.g., 0.15 for 15%)');
    }
    
    if (!formData.appliesTo || formData.appliesTo.length === 0) {
      errors.push('At least one application scope is required');
    }
    
    if (!formData.taxAuthority?.trim()) {
      errors.push('Tax authority is required');
    }
    
    if (!formData.effectiveDate) {
      errors.push('Effective date is required');
    }
    
    if (formData.dueDate && (formData.dueDate < 1 || formData.dueDate > 31)) {
      errors.push('Due date must be between 1 and 31');
    }
    
    return { isValid: errors.length === 0, errors };
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      country: '',
      region: '',
      taxType: TaxType.VAT,
      rate: 0,
      appliesTo: [],
      effectiveDate: new Date().toISOString().split('T')[0],
      isActive: true,
      description: '',
      taxCode: '',
      accountCode: '',
      reportingCategory: '',
      filingFrequency: 'Monthly',
      dueDate: 20,
      requiresDeclaration: true,
      minimumThreshold: 0,
      maximumThreshold: undefined,
      taxAuthority: '',
      registrationNumber: '',
      contactInfo: {
        name: '',
        phone: '',
        email: '',
        website: '',
        address: ''
      }
    });
    setSelectedProfile(null);
    setIsEditing(false);
  };

  // Handle edit
  const handleEdit = (profile: TaxProfile) => {
    setSelectedProfile(profile);
    setFormData(profile);
    setIsEditing(true);
    setShowEditModal(true);
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this tax profile?')) {
      return;
    }
    
    try {
      await taxService.deleteTaxProfile(id);
      await loadData();
    } catch (err) {
      console.error('Error deleting tax profile:', err);
      setError('Failed to delete tax profile. Please try again.');
    }
  };

  // Handle toggle active status
  const handleToggleActive = async (profile: TaxProfile) => {
    try {
      const updatedProfile = { ...profile, isActive: !profile.isActive };
      await taxService.saveTaxProfile(updatedProfile);
      await loadData();
    } catch (err) {
      console.error('Error updating tax profile:', err);
      setError('Failed to update tax profile status. Please try again.');
    }
  };

  // Handle application scope change
  const handleApplicationScopeChange = (scope: TaxApplicationScope, checked: boolean) => {
    const currentScopes = formData.appliesTo || [];
    if (checked) {
      setFormData({ ...formData, appliesTo: [...currentScopes, scope] });
    } else {
      setFormData({ ...formData, appliesTo: currentScopes.filter(s => s !== scope) });
    }
  };

  // Get status badge color
  const getStatusColor = (profile: TaxProfile) => {
    if (!profile.isActive) return 'bg-gray-100 text-gray-600';
    
    const today = new Date();
    const effectiveDate = new Date(profile.effectiveDate);
    const expiryDate = profile.expiryDate ? new Date(profile.expiryDate) : null;
    
    if (effectiveDate > today) return 'bg-yellow-100 text-yellow-700';
    if (expiryDate && expiryDate < today) return 'bg-red-100 text-red-700';
    
    return 'bg-green-100 text-green-700';
  };

  // Get status text
  const getStatusText = (profile: TaxProfile) => {
    if (!profile.isActive) return 'Inactive';
    
    const today = new Date();
    const effectiveDate = new Date(profile.effectiveDate);
    const expiryDate = profile.expiryDate ? new Date(profile.expiryDate) : null;
    
    if (effectiveDate > today) return 'Future';
    if (expiryDate && expiryDate < today) return 'Expired';
    
    return 'Active';
  };

  // Export profiles
  const handleExport = async () => {
    try {
      const dataStr = JSON.stringify(profiles, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `tax_profiles_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (err) {
      console.error('Error exporting profiles:', err);
      setError('Failed to export profiles. Please try again.');
    }
  };

  // Import profiles
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedProfiles = JSON.parse(e.target?.result as string);
        
        // Validate imported data
        if (!Array.isArray(importedProfiles)) {
          throw new Error('Invalid file format');
        }
        
        // Save imported profiles
        for (const profile of importedProfiles) {
          await taxService.saveTaxProfile(profile);
        }
        
        await loadData();
        setError(null);
      } catch (err) {
        console.error('Error importing profiles:', err);
        setError('Failed to import profiles. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Settings className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Tax Profile Manager</h2>
            <p className="text-sm text-gray-600">Configure tax rules and profiles for different countries and tax types</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
            id="import-profiles"
          />
          <Button
            variant="outline"
            onClick={() => document.getElementById('import-profiles')?.click()}
            className="flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>Import</span>
          </Button>
          <Button
            variant="outline"
            onClick={handleExport}
            className="flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </Button>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Profile</span>
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <span className="text-red-700">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-600 hover:text-red-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="h-5 w-5 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search profiles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={selectedTaxType}
            onChange={(e) => setSelectedTaxType(e.target.value as TaxType | 'ALL')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">All Tax Types</option>
            {Object.values(TaxType).map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">All Countries</option>
            {getUniqueCountries().map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Profiles List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Tax Profiles ({filteredProfiles.length})
          </h3>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredProfiles.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p>No tax profiles found</p>
              <p className="text-sm">Create your first tax profile to get started</p>
            </div>
          ) : (
            filteredProfiles.map((profile) => (
              <div key={profile.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{profile.name}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(profile)}`}>
                        {getStatusText(profile)}
                      </span>
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                        {profile.taxType}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center space-x-2">
                        <Globe className="h-4 w-4" />
                        <span>{profile.country}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Percent className="h-4 w-4" />
                        <span>{(profile.rate * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{profile.filingFrequency}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Building className="h-4 w-4" />
                        <span>{profile.taxAuthority}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Code: {profile.taxCode}</span>
                      <span>Effective: {profile.effectiveDate}</span>
                      <span>Applies to: {profile.appliesTo.join(', ')}</span>
                    </div>
                    {profile.description && (
                      <p className="text-sm text-gray-600 mt-2">{profile.description}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleActive(profile)}
                      className={`${profile.isActive ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}`}
                    >
                      {profile.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(profile)}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(profile.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {isEditing ? 'Edit Tax Profile' : 'Create Tax Profile'}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Profile Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tax Code *
                    </label>
                    <input
                      type="text"
                      value={formData.taxCode || ''}
                      onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country *
                    </label>
                    <input
                      type="text"
                      value={formData.country || ''}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Region
                    </label>
                    <input
                      type="text"
                      value={formData.region || ''}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tax Type *
                    </label>
                    <select
                      value={formData.taxType || TaxType.VAT}
                      onChange={(e) => setFormData({ ...formData, taxType: e.target.value as TaxType })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      {Object.values(TaxType).map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tax Rate (e.g., 0.15 for 15%) *
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      max="1"
                      value={formData.rate || 0}
                      onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Application Scope */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Application Scope</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.values(TaxApplicationScope).map(scope => (
                    <label key={scope} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.appliesTo?.includes(scope) || false}
                        onChange={(e) => handleApplicationScopeChange(scope, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{scope}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Dates and Thresholds */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Dates and Thresholds</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Effective Date *
                    </label>
                    <input
                      type="date"
                      value={formData.effectiveDate || ''}
                      onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      value={formData.expiryDate || ''}
                      onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Threshold
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.minimumThreshold || 0}
                      onChange={(e) => setFormData({ ...formData, minimumThreshold: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Maximum Threshold
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.maximumThreshold || ''}
                      onChange={(e) => setFormData({ ...formData, maximumThreshold: parseFloat(e.target.value) || undefined })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Compliance Settings */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Compliance Settings</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Filing Frequency *
                    </label>
                    <select
                      value={formData.filingFrequency || 'Monthly'}
                      onChange={(e) => setFormData({ ...formData, filingFrequency: e.target.value as 'Monthly' | 'Quarterly' | 'Annually' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Annually">Annually</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date (Day of Month) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={formData.dueDate || 20}
                      onChange={(e) => setFormData({ ...formData, dueDate: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Code
                    </label>
                    <input
                      type="text"
                      value={formData.accountCode || ''}
                      onChange={(e) => setFormData({ ...formData, accountCode: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formData.requiresDeclaration || false}
                      onChange={(e) => setFormData({ ...formData, requiresDeclaration: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Requires Declaration</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formData.isActive || false}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Active</span>
                  </label>
                </div>
              </div>

              {/* Tax Authority Information */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Tax Authority Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tax Authority *
                    </label>
                    <input
                      type="text"
                      value={formData.taxAuthority || ''}
                      onChange={(e) => setFormData({ ...formData, taxAuthority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Registration Number
                    </label>
                    <input
                      type="text"
                      value={formData.registrationNumber || ''}
                      onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      value={formData.contactInfo?.name || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        contactInfo: { 
                          ...formData.contactInfo, 
                          name: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.contactInfo?.phone || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        contactInfo: { 
                          ...formData.contactInfo, 
                          phone: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={formData.contactInfo?.email || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        contactInfo: { 
                          ...formData.contactInfo, 
                          email: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Website
                    </label>
                    <input
                      type="url"
                      value={formData.contactInfo?.website || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        contactInfo: { 
                          ...formData.contactInfo, 
                          website: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Optional description for this tax profile..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>{isEditing ? 'Update' : 'Create'} Profile</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaxProfileManager; 