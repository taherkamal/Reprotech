import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  User, 
  Tag, 
  DollarSign,
  Calendar,
  Settings,
  Star,
  CreditCard,
  Globe,
  Clock,
  Shield,
  Plus,
  Trash2
} from 'lucide-react';
// Updated imports to use shared types
import { CustomerStatus } from '@/shared/types';
import { Customer } from '../services/customerApiService';
import { ContactMethod, CustomerAddress } from '../types/crmTypes';
import { customerApiService } from '../services/customerApiService';
import { EnhancedSelectWithCustom } from '../../../components/ui/EnhancedSelectWithCustom';

// Status mapping function for API compatibility
const mapStatusToApi = (frontendStatus: string): string => {
  const statusMap: Record<string, string> = {
    'Active': 'ACTIVE',
    'Inactive': 'INACTIVE',
    'Suspended': 'INACTIVE',
    'Prospect': 'PROSPECT',
    'Archived': 'FORMER'
  };
  return statusMap[frontendStatus] || 'ACTIVE';
};

interface CustomerFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  customer?: Customer;
  mode: 'add' | 'edit';
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  isOpen,
  onClose,
  onSave,
  customer,
  mode
}) => {
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    email: '',
    phone: '',
    type: 'Farm',
    category: 'Standard',
    status: 'ACTIVE',
    businessInfo: {
      businessType: 'Farm',
      industry: 'Agriculture',
      companySize: 'Small',
      yearEstablished: new Date().getFullYear(),
      website: '',
      socialMedia: []
    },
    financialInfo: {
      creditLimit: 10000,
      currentBalance: 0,
      totalRevenue: 0,
      averageOrderValue: 0,
      paymentTerms: {
        days: 30,
        description: 'Net 30'
      },
      preferredPaymentMethod: 'Bank Transfer',
      taxExempt: false,
      vatNumber: ''
    },
    relationshipInfo: {
      acquisitionDate: new Date().toISOString().split('T')[0],
      acquisitionSource: 'Direct',
      relationshipManager: '',
      accountStatus: 'Active',
      loyaltyLevel: 'Standard',
      riskLevel: 'Low',
      communicationPreferences: ['Email'],
      preferredLanguage: 'English'
    },
    tags: [] as string[],
    notes: '',
    internalNotes: ''
  });

  const [contactInfo, setContactInfo] = useState({
    primaryContact: {
      name: '',
      email: '',
      phone: '',
      position: ''
    },
    alternateContacts: []
  });

  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    country: 'Saudi Arabia',
    postalCode: ''
  });

  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (customer && mode === 'edit') {
      setFormData({
        name: customer.name || '',
        displayName: customer.displayName || customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        type: customer.type || 'Farm',
        category: customer.farmType || customer.category || 'Standard',
        status: customer.status || 'ACTIVE',
        businessInfo: (customer as any)?.businessInfo || {
          businessType: 'Farm',
          industry: 'Agriculture',
          companySize: 'Small',
          yearEstablished: new Date().getFullYear(),
          website: '',
          socialMedia: []
        },
        financialInfo: (customer as any)?.financialInfo || {
          creditLimit: 10000,
          currentBalance: 0,
          totalRevenue: 0,
          averageOrderValue: 0,
          paymentTerms: {
            days: 30,
            description: 'Net 30'
          },
          preferredPaymentMethod: 'Bank Transfer',
          taxExempt: false,
          vatNumber: ''
        },
        relationshipInfo: (customer as any)?.relationshipInfo || {
          acquisitionDate: new Date().toISOString().split('T')[0],
          acquisitionSource: 'Direct',
          relationshipManager: '',
          accountStatus: 'Active',
          loyaltyLevel: 'Standard',
          riskLevel: 'Low',
          communicationPreferences: ['Email'],
          preferredLanguage: 'English'
        },
        tags: (customer as any)?.tags || [],
        notes: customer.notes || '',
        internalNotes: (customer as any)?.internalNotes || ''
      });

      setContactInfo({
        primaryContact: {
          name: customer?.primary_contact_person || '',
          email: customer.email || '',
          phone: (customer as any)?.phone || '',
          position: customer?.primary_contact_role || ''
        },
        alternateContacts: (customer as any)?.secondaryContacts || []
      });

      setAddress({
        street: customer.addresses?.[0]?.street || '',
        city: customer.addresses?.[0]?.city || '',
        state: customer.addresses?.[0]?.state || '',
        country: customer.addresses?.[0]?.country || 'Saudi Arabia',
        postalCode: customer.addresses?.[0]?.postalCode || ''
      });
    } else {
      // Reset form for add mode
      setFormData({
        name: '',
        displayName: '',
        email: '',
        phone: '',
        type: 'Farm',
        category: 'Standard',
        status: 'ACTIVE',
        businessInfo: {
          businessType: 'Farm',
          industry: 'Agriculture',
          companySize: 'Small',
          yearEstablished: new Date().getFullYear(),
          website: '',
          socialMedia: []
        },
        financialInfo: {
          creditLimit: 10000,
          currentBalance: 0,
          totalRevenue: 0,
          averageOrderValue: 0,
          paymentTerms: {
            days: 30,
            description: 'Net 30'
          },
          preferredPaymentMethod: 'Bank Transfer',
          taxExempt: false,
          vatNumber: ''
        },
        relationshipInfo: {
          acquisitionDate: new Date().toISOString().split('T')[0],
          acquisitionSource: 'Direct',
          relationshipManager: '',
          accountStatus: 'Active',
          loyaltyLevel: 'Standard',
          riskLevel: 'Low',
          communicationPreferences: ['Email'],
          preferredLanguage: 'English'
        },
        tags: [],
        notes: '',
        internalNotes: ''
      });

      setContactInfo({
        primaryContact: {
          name: '',
          email: '',
          phone: '',
          position: ''
        },
        alternateContacts: []
      });

      setAddress({
        street: '',
        city: '',
        state: '',
        country: 'Saudi Arabia',
        postalCode: ''
      });
    }
  }, [customer, mode]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value !== undefined && value !== null ? value : ''
    }));
  };

  const handleNestedInputChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value !== undefined && value !== null ? value : ''
      }
    }));
  };

  const handleContactInfoChange = (field: string, value: any) => {
    setContactInfo(prev => ({
      ...prev,
      primaryContact: {
        ...prev.primaryContact,
        [field]: value !== undefined && value !== null ? value : ''
      }
    }));
  };

  const handleAddressChange = (field: string, value: any) => {
    setAddress(prev => ({
      ...prev,
      [field]: value !== undefined && value !== null ? value : ''
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Customer name is required
    if (!formData.name.trim()) {
      newErrors.name = 'Customer name is required';
    }

    // Phone is required (backend requirement)
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    // Email validation (optional but if provided, must be valid format)
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const customerData: any = {
        id: customer?.id || `CUST-${Date.now()}`,
        customerId: customer?.customerId || `CUST-${Date.now()}`,
        ...formData,
        contactInfo,
        address,
        complianceInfo: {
          kycCompleted: true,
          kycDate: new Date().toISOString().split('T')[0],
          documentsVerified: true,
          complianceStatus: 'Compliant',
          lastAuditDate: new Date().toISOString().split('T')[0],
          certifications: [],
          regulatoryNotes: ''
        },
        serviceHistory: {
          totalOrders: 0,
          totalSpent: 0,
          averageRating: 0,
          lastOrderDate: '',
          preferredServices: [],
          serviceFrequency: 'Monthly'
        },
        systemMetadata: {
          createdAt: customer?.systemMetadata?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: customer?.systemMetadata?.createdBy || 'current-user',
          lastModifiedBy: 'current-user',
          version: customer?.systemMetadata?.version || '1.0',
          isActive: true
        },
        customFields: customer?.customFields || {},
        // Backward compatibility fields
        region: address.city,
        contactNumber: formData.phone,
        animalsCount: 0,
        totalRevenue: formData.financialInfo.totalRevenue,
        joinDate: formData.relationshipInfo.acquisitionDate,
        status: mapStatusToApi(formData.status) as any,
        lastContactDate: undefined,
        riskScore: 5,
        creditRating: 'A'
      };

      // Mock API call - in real implementation would use actual API
      setTimeout(() => {
        onSave(customerData);
        onClose();
        setLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Error saving customer:', error);
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {mode === 'add' ? 'Add New Customer' : 'Edit Customer'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Building className="h-5 w-5 text-blue-600" />
              <span>Basic Information</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter customer name"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => handleInputChange('displayName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter display name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter phone number"
                  required
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>

              <EnhancedSelectWithCustom
                label="Customer Type"
                value={formData.type}
                onChange={(value) => handleInputChange('type', value)}
                options={[
                  { value: 'Farm', label: 'Farm' },
                  { value: 'Research Center', label: 'Research Center' },
                  { value: 'Veterinary Clinic', label: 'Veterinary Clinic' },
                  { value: 'Government Agency', label: 'Government Agency' },
                  { value: 'Individual', label: 'Individual' }
                ]}
                placeholder="Select customer type..."
                allowCustom={true}
                customPlaceholder="Add custom customer type..."
                helpText="Select from predefined types or add your own"
              />

              <EnhancedSelectWithCustom
                label="Category"
                value={formData.category}
                onChange={(value) => handleInputChange('category', value)}
                options={[
                  { value: 'Standard', label: 'Standard (Dairy)' },
                  { value: 'Premium', label: 'Premium (Beef)' },
                  { value: 'Research', label: 'Research' },
                  { value: 'Veterinary', label: 'Veterinary' },
                  { value: 'Mixed', label: 'Mixed Farm' },
                  { value: 'Other', label: 'Other' }
                ]}
                placeholder="Select category..."
                allowCustom={true}
                customPlaceholder="Add custom category..."
                helpText="Select farm type category for this customer"
              />

              <EnhancedSelectWithCustom
                label="Status"
                value={formData.status}
                onChange={(value) => handleInputChange('status', value)}
                options={[
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Inactive' },
                  { value: 'SUSPENDED', label: 'Suspended' },
                  { value: 'PENDING', label: 'Pending' }
                ]}
                placeholder="Select status..."
                allowCustom={true}
                customPlaceholder="Add custom status..."
                helpText="Select from predefined statuses or add your own"
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <User className="h-5 w-5 text-green-600" />
              <span>Primary Contact</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={contactInfo.primaryContact.name}
                  onChange={(e) => handleContactInfoChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter contact name"
                />
                {errors.primaryContactName && (
                  <p className="text-red-500 text-sm mt-1">{errors.primaryContactName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={contactInfo.primaryContact.email}
                  onChange={(e) => handleContactInfoChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter contact email"
                />
                {errors.primaryContactEmail && (
                  <p className="text-red-500 text-sm mt-1">{errors.primaryContactEmail}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={contactInfo.primaryContact.phone}
                  onChange={(e) => handleContactInfoChange('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter contact phone"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Position
                </label>
                <input
                  type="text"
                  value={contactInfo.primaryContact.position}
                  onChange={(e) => handleContactInfoChange('position', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter position"
                />
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-purple-600" />
              <span>Address</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => handleAddressChange('street', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter street address"
                />
                {errors.street && (
                  <p className="text-red-500 text-sm mt-1">{errors.street}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => handleAddressChange('city', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter city"
                />
                {errors.city && (
                  <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State/Province
                </label>
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) => handleAddressChange('state', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter state/province"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <select
                  value={address.country}
                  onChange={(e) => handleAddressChange('country', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Saudi Arabia">Saudi Arabia</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Kuwait">Kuwait</option>
                  <option value="Qatar">Qatar</option>
                  <option value="Bahrain">Bahrain</option>
                  <option value="Oman">Oman</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={address.postalCode}
                  onChange={(e) => handleAddressChange('postalCode', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter postal code"
                />
              </div>
            </div>
          </div>

          {/* Business Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Building className="h-5 w-5 text-orange-600" />
              <span>Business Information</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <EnhancedSelectWithCustom
                label="Industry"
                value={formData.businessInfo.industry}
                onChange={(value) => handleNestedInputChange('businessInfo', 'industry', value)}
                options={[
                  { value: 'Agriculture', label: 'Agriculture' },
                  { value: 'Biotechnology', label: 'Biotechnology' },
                  { value: 'Research', label: 'Research' },
                  { value: 'Veterinary', label: 'Veterinary' },
                  { value: 'Government', label: 'Government' }
                ]}
                placeholder="Select industry..."
                allowCustom={true}
                customPlaceholder="Add custom industry..."
                helpText="Select from predefined industries or add your own"
              />

              <EnhancedSelectWithCustom
                label="Company Size"
                value={formData.businessInfo.companySize}
                onChange={(value) => handleNestedInputChange('businessInfo', 'companySize', value)}
                options={[
                  { value: 'Small', label: 'Small (1-50 employees)' },
                  { value: 'Medium', label: 'Medium (51-200 employees)' },
                  { value: 'Large', label: 'Large (201+ employees)' }
                ]}
                placeholder="Select company size..."
                allowCustom={true}
                customPlaceholder="Add custom company size..."
                helpText="Select from predefined sizes or add your own"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year Established
                </label>
                <input
                  type="number"
                  min="1900"
                  max={new Date().getFullYear()}
                  value={formData.businessInfo.yearEstablished || new Date().getFullYear()}
                  onChange={(e) => handleNestedInputChange('businessInfo', 'yearEstablished', parseInt(e.target.value) || new Date().getFullYear())}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter year established"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website
                </label>
                <input
                  type="url"
                  value={formData.businessInfo.website}
                  onChange={(e) => handleNestedInputChange('businessInfo', 'website', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter website URL"
                />
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Tag className="h-5 w-5 text-red-600" />
              <span>Tags</span>
            </h3>

            <div className="flex flex-wrap gap-2 mb-4">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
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

            <div className="flex space-x-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter tag and press Enter"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Add
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Notes</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Public Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter public notes"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Internal Notes
                </label>
                <textarea
                  value={formData.internalNotes}
                  onChange={(e) => handleInputChange('internalNotes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter internal notes"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{loading ? 'Saving...' : mode === 'add' ? 'Create Customer' : 'Update Customer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}; 
