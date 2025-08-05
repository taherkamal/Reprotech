import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { UniversalSelector } from '../selectors/UniversalSelector';
import { toast } from 'react-hot-toast';
import { X, Save, Building2 } from 'lucide-react';

interface CustomerFormData {
  name: string;
  customer_type: 'INDIVIDUAL' | 'FARM' | 'COMPANY' | 'RESEARCH_INSTITUTE';
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  tax_id: string;
  registration_number: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  branch_id?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  notes: string;
  website: string;
  social_media: string;
  business_hours: string;
  services_required: string[];
  payment_terms: string;
  credit_limit: number;
  discount_rate: number;
}

interface CustomerFormProps {
  customer?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({ customer, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<CustomerFormData>({
    name: customer?.name || '',
    customer_type: customer?.customer_type || 'INDIVIDUAL',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
    city: customer?.city || '',
    state: customer?.state || '',
    postal_code: customer?.postal_code || '',
    country: customer?.country || '',
    tax_id: customer?.tax_id || '',
    registration_number: customer?.registration_number || '',
    contact_person: customer?.contact_person || '',
    contact_phone: customer?.contact_phone || '',
    contact_email: customer?.contact_email || '',
    branch_id: customer?.branch_id || undefined,
    status: customer?.status || 'ACTIVE',
    notes: customer?.notes || '',
    website: customer?.website || '',
    social_media: customer?.social_media || '',
    business_hours: customer?.business_hours || '',
    services_required: customer?.services_required || [],
    payment_terms: customer?.payment_terms || '',
    credit_limit: customer?.credit_limit || 0,
    discount_rate: customer?.discount_rate || 0,
  });

  const [selectedBranch, setSelectedBranch] = useState<any>(customer?.branch || null);

  const queryClient = useQueryClient();

  // Create/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      if (customer) {
        return api.put(`/v1/customers/${customer.id}`, data);
      } else {
        return api.post('/v1/customers', data);
      }
    },
    onSuccess: () => {
      toast.success(customer ? 'Customer updated successfully!' : 'Customer created successfully!');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to save customer');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const handleInputChange = (field: keyof CustomerFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBranchChange = (branch: any) => {
    setSelectedBranch(branch);
    handleInputChange('branch_id', branch?.id);
  };

  const handleServiceToggle = (service: string) => {
    const currentServices = formData.services_required;
    const updatedServices = currentServices.includes(service)
      ? currentServices.filter(s => s !== service)
      : [...currentServices, service];
    handleInputChange('services_required', updatedServices);
  };

  const availableServices = [
    'ANIMAL_BREEDING',
    'EMBRYO_TRANSFER',
    'SEMEN_COLLECTION',
    'ULTRASOUND_EXAMINATION',
    'LABORATORY_TESTING',
    'BIOBANK_STORAGE',
    'GENETIC_TESTING',
    'VETERINARY_SERVICES',
    'CONSULTATION',
    'TRAINING',
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          {customer ? 'Edit Customer' : 'Add New Customer'}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer Type *
            </label>
            <select
              value={formData.customer_type}
              onChange={(e) => handleInputChange('customer_type', e.target.value)}
              className="input-field"
              required
            >
              <option value="INDIVIDUAL">Individual</option>
              <option value="FARM">Farm</option>
              <option value="COMPANY">Company</option>
              <option value="RESEARCH_INSTITUTE">Research Institute</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Address Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State/Province
            </label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Postal Code
            </label>
            <input
              type="text"
              value={formData.postal_code}
              onChange={(e) => handleInputChange('postal_code', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country
            </label>
            <input
              type="text"
              value={formData.country}
              onChange={(e) => handleInputChange('country', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Business Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tax ID
            </label>
            <input
              type="text"
              value={formData.tax_id}
              onChange={(e) => handleInputChange('tax_id', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Registration Number
            </label>
            <input
              type="text"
              value={formData.registration_number}
              onChange={(e) => handleInputChange('registration_number', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website
            </label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => handleInputChange('website', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Social Media
            </label>
            <input
              type="text"
              value={formData.social_media}
              onChange={(e) => handleInputChange('social_media', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Contact Person */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Person
            </label>
            <input
              type="text"
              value={formData.contact_person}
              onChange={(e) => handleInputChange('contact_person', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Phone
            </label>
            <input
              type="tel"
              value={formData.contact_phone}
              onChange={(e) => handleInputChange('contact_phone', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Email
            </label>
            <input
              type="email"
              value={formData.contact_email}
              onChange={(e) => handleInputChange('contact_email', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Universal Selector for Branch */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Branch
          </label>
          <UniversalSelector
            entityType="employee"
            value={selectedBranch}
            onChange={handleBranchChange}
            placeholder="Select branch..."
            label=""
            filters={{ role: 'BRANCH_MANAGER' }}
          />
        </div>

        {/* Business Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status *
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="input-field"
              required
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Credit Limit
            </label>
            <input
              type="number"
              value={formData.credit_limit}
              onChange={(e) => handleInputChange('credit_limit', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount Rate (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.discount_rate}
              onChange={(e) => handleInputChange('discount_rate', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
        </div>

        {/* Services Required */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Services Required
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {availableServices.map((service) => (
              <label key={service} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.services_required.includes(service)}
                  onChange={() => handleServiceToggle(service)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  {service.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Additional Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Hours
            </label>
            <input
              type="text"
              value={formData.business_hours}
              onChange={(e) => handleInputChange('business_hours', e.target.value)}
              className="input-field"
              placeholder="e.g., Mon-Fri 8AM-5PM"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Terms
            </label>
            <input
              type="text"
              value={formData.payment_terms}
              onChange={(e) => handleInputChange('payment_terms', e.target.value)}
              className="input-field"
              placeholder="e.g., Net 30 days"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            className="input-field"
            rows={4}
            placeholder="Additional notes about the customer..."
          />
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end space-x-4 pt-6 border-t">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="btn-primary flex items-center"
          >
            {mutation.isPending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {customer ? 'Update Customer' : 'Create Customer'}
          </button>
        </div>
      </form>
    </div>
  );
}; 