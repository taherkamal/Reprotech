import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { UniversalSelector } from '../selectors/UniversalSelector';
import { toast } from 'react-hot-toast';
import { X, Save, Plus } from 'lucide-react';

interface AnimalFormData {
  name: string;
  tag_number: string;
  electronic_id: string;
  species_id: number;
  breed_id: number;
  sex: 'MALE' | 'FEMALE';
  birth_date: string;
  birth_weight: number;
  sire_id?: number;
  dam_id?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'DECEASED' | 'SOLD' | 'TRANSFERRED';
  reproductive_status?: 'OPEN' | 'PREGNANT' | 'LACTATING' | 'DRY' | 'HEIFER' | 'UNKNOWN';
  location: string;
  customer_id?: number;
  color_marking: string;
  notes: string;
}

interface AnimalFormProps {
  animal?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const AnimalForm: React.FC<AnimalFormProps> = ({ animal, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<AnimalFormData>({
    name: animal?.name || '',
    tag_number: animal?.tag_number || '',
    electronic_id: animal?.electronic_id || '',
    species_id: animal?.species_id || 0,
    breed_id: animal?.breed_id || 0,
    sex: animal?.sex || 'MALE',
    birth_date: animal?.birth_date ? animal.birth_date.split('T')[0] : '',
    birth_weight: animal?.birth_weight || 0,
    sire_id: animal?.sire_id || undefined,
    dam_id: animal?.dam_id || undefined,
    status: animal?.status || 'ACTIVE',
    reproductive_status: animal?.reproductive_status || undefined,
    location: animal?.location || '',
    customer_id: animal?.customer_id || undefined,
    color_marking: animal?.color_marking || '',
    notes: animal?.notes || '',
  });

  const [selectedCustomer, setSelectedCustomer] = useState<any>(animal?.customer || null);
  const [selectedSire, setSelectedSire] = useState<any>(animal?.sire || null);
  const [selectedDam, setSelectedDam] = useState<any>(animal?.dam || null);

  const queryClient = useQueryClient();

  // Species and breeds data
  const { data: speciesData } = useQuery({
    queryKey: ['species'],
    queryFn: async () => {
      const response = await api.get('/v1/animals/species');
      return response.data;
    },
  });

  const { data: breedsData } = useQuery({
    queryKey: ['breeds', formData.species_id],
    queryFn: async () => {
      const response = await api.get(`/v1/animals/breeds?species_id=${formData.species_id}`);
      return response.data;
    },
    enabled: !!formData.species_id,
  });

  // Create/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: AnimalFormData) => {
      if (animal) {
        return api.put(`/v1/animals/${animal.id}`, data);
      } else {
        return api.post('/v1/animals', data);
      }
    },
    onSuccess: () => {
      toast.success(animal ? 'Animal updated successfully!' : 'Animal created successfully!');
      queryClient.invalidateQueries({ queryKey: ['animals'] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to save animal');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const handleInputChange = (field: keyof AnimalFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCustomerChange = (customer: any) => {
    setSelectedCustomer(customer);
    handleInputChange('customer_id', customer?.id);
  };

  const handleSireChange = (sire: any) => {
    setSelectedSire(sire);
    handleInputChange('sire_id', sire?.id);
  };

  const handleDamChange = (dam: any) => {
    setSelectedDam(dam);
    handleInputChange('dam_id', dam?.id);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          {animal ? 'Edit Animal' : 'Add New Animal'}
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
              Animal Name *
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
              Tag Number
            </label>
            <input
              type="text"
              value={formData.tag_number}
              onChange={(e) => handleInputChange('tag_number', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Electronic ID (RFID)
            </label>
            <input
              type="text"
              value={formData.electronic_id}
              onChange={(e) => handleInputChange('electronic_id', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color/Markings
            </label>
            <input
              type="text"
              value={formData.color_marking}
              onChange={(e) => handleInputChange('color_marking', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Species and Breed */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Species *
            </label>
            <select
              value={formData.species_id}
              onChange={(e) => {
                handleInputChange('species_id', parseInt(e.target.value));
                handleInputChange('breed_id', 0); // Reset breed when species changes
              }}
              className="input-field"
              required
            >
              <option value="">Select Species</option>
              {speciesData?.items?.map((species: any) => (
                <option key={species.id} value={species.id}>
                  {species.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Breed *
            </label>
            <select
              value={formData.breed_id}
              onChange={(e) => handleInputChange('breed_id', parseInt(e.target.value))}
              className="input-field"
              required
              disabled={!formData.species_id}
            >
              <option value="">Select Breed</option>
              {breedsData?.items?.map((breed: any) => (
                <option key={breed.id} value={breed.id}>
                  {breed.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Demographics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sex *
            </label>
            <select
              value={formData.sex}
              onChange={(e) => handleInputChange('sex', e.target.value)}
              className="input-field"
              required
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Birth Date
            </label>
            <input
              type="date"
              value={formData.birth_date}
              onChange={(e) => handleInputChange('birth_date', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Birth Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.birth_weight}
              onChange={(e) => handleInputChange('birth_weight', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
        </div>

        {/* Universal Selectors for Parentage and Customer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer
            </label>
            <UniversalSelector
              entityType="customer"
              value={selectedCustomer}
              onChange={handleCustomerChange}
              placeholder="Select customer..."
              label=""
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sire (Father)
            </label>
            <UniversalSelector
              entityType="animal"
              value={selectedSire}
              onChange={handleSireChange}
              placeholder="Select sire..."
              label=""
              filters={{ sex: 'MALE' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dam (Mother)
            </label>
            <UniversalSelector
              entityType="animal"
              value={selectedDam}
              onChange={handleDamChange}
              placeholder="Select dam..."
              label=""
              filters={{ sex: 'FEMALE' }}
            />
          </div>
        </div>

        {/* Status and Location */}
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
              <option value="DECEASED">Deceased</option>
              <option value="SOLD">Sold</option>
              <option value="TRANSFERRED">Transferred</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reproductive Status
            </label>
            <select
              value={formData.reproductive_status || ''}
              onChange={(e) => handleInputChange('reproductive_status', e.target.value || undefined)}
              className="input-field"
            >
              <option value="">Not Specified</option>
              <option value="OPEN">Open</option>
              <option value="PREGNANT">Pregnant</option>
              <option value="LACTATING">Lactating</option>
              <option value="DRY">Dry</option>
              <option value="HEIFER">Heifer</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className="input-field"
              placeholder="Farm, pen, or facility location"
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
            placeholder="Additional notes about the animal..."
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
            {animal ? 'Update Animal' : 'Create Animal'}
          </button>
        </div>
      </form>
    </div>
  );
}; 