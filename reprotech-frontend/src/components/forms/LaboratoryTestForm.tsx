import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { UniversalSelector } from '../selectors/UniversalSelector';
import { toast } from 'react-hot-toast';
import { X, Save, FlaskConical, Calendar, User, Package } from 'lucide-react';

interface LaboratoryTestFormData {
  test_name: string;
  test_type: 'BLOOD' | 'URINE' | 'SEMEN' | 'EMBRYO' | 'TISSUE' | 'GENETIC' | 'OTHER';
  animal_id?: number;
  technician_id?: number;
  equipment_id?: number;
  test_date: string;
  collection_date: string;
  sample_id: string;
  sample_type: 'BLOOD' | 'URINE' | 'SEMEN' | 'EMBRYO' | 'TISSUE' | 'OTHER';
  sample_volume: number;
  sample_units: 'ML' | 'UL' | 'CC' | 'DROPS';
  test_status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  expected_completion_date: string;
  actual_completion_date?: string;
  results_summary: string;
  detailed_results: string;
  reference_range_min: number;
  reference_range_max: number;
  units: string;
  interpretation: 'NORMAL' | 'HIGH' | 'LOW' | 'ABNORMAL' | 'INCONCLUSIVE';
  notes: string;
  quality_control_passed: boolean;
  validated_by?: number;
  validation_date?: string;
  cost: number;
  billing_status: 'PENDING' | 'BILLED' | 'PAID' | 'CANCELLED';
}

interface LaboratoryTestFormProps {
  test?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const LaboratoryTestForm: React.FC<LaboratoryTestFormProps> = ({ test, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<LaboratoryTestFormData>({
    test_name: test?.test_name || '',
    test_type: test?.test_type || 'BLOOD',
    animal_id: test?.animal_id || undefined,
    technician_id: test?.technician_id || undefined,
    equipment_id: test?.equipment_id || undefined,
    test_date: test?.test_date ? test.test_date.split('T')[0] : new Date().toISOString().split('T')[0],
    collection_date: test?.collection_date ? test.collection_date.split('T')[0] : new Date().toISOString().split('T')[0],
    sample_id: test?.sample_id || '',
    sample_type: test?.sample_type || 'BLOOD',
    sample_volume: test?.sample_volume || 0,
    sample_units: test?.sample_units || 'ML',
    test_status: test?.test_status || 'PENDING',
    priority: test?.priority || 'MEDIUM',
    expected_completion_date: test?.expected_completion_date ? test.expected_completion_date.split('T')[0] : '',
    actual_completion_date: test?.actual_completion_date ? test.actual_completion_date.split('T')[0] : undefined,
    results_summary: test?.results_summary || '',
    detailed_results: test?.detailed_results || '',
    reference_range_min: test?.reference_range_min || 0,
    reference_range_max: test?.reference_range_max || 0,
    units: test?.units || '',
    interpretation: test?.interpretation || 'NORMAL',
    notes: test?.notes || '',
    quality_control_passed: test?.quality_control_passed || false,
    validated_by: test?.validated_by || undefined,
    validation_date: test?.validation_date ? test.validation_date.split('T')[0] : undefined,
    cost: test?.cost || 0,
    billing_status: test?.billing_status || 'PENDING',
  });

  const [selectedAnimal, setSelectedAnimal] = useState<any>(test?.animal || null);
  const [selectedTechnician, setSelectedTechnician] = useState<any>(test?.technician || null);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(test?.equipment || null);
  const [selectedValidator, setSelectedValidator] = useState<any>(test?.validator || null);

  const queryClient = useQueryClient();

  // Create/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: LaboratoryTestFormData) => {
      if (test) {
        return api.put(`/v1/laboratory/tests/${test.id}`, data);
      } else {
        return api.post('/v1/laboratory/tests', data);
      }
    },
    onSuccess: () => {
      toast.success(test ? 'Test updated successfully!' : 'Test created successfully!');
      queryClient.invalidateQueries({ queryKey: ['laboratory-tests'] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to save test');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const handleInputChange = (field: keyof LaboratoryTestFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAnimalChange = (animal: any) => {
    setSelectedAnimal(animal);
    handleInputChange('animal_id', animal?.id);
  };

  const handleTechnicianChange = (technician: any) => {
    setSelectedTechnician(technician);
    handleInputChange('technician_id', technician?.id);
  };

  const handleEquipmentChange = (equipment: any) => {
    setSelectedEquipment(equipment);
    handleInputChange('equipment_id', equipment?.id);
  };

  const handleValidatorChange = (validator: any) => {
    setSelectedValidator(validator);
    handleInputChange('validated_by', validator?.id);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          {test ? 'Edit Laboratory Test' : 'Add New Laboratory Test'}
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
        {/* Test Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Name *
            </label>
            <input
              type="text"
              value={formData.test_name}
              onChange={(e) => handleInputChange('test_name', e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Type *
            </label>
            <select
              value={formData.test_type}
              onChange={(e) => handleInputChange('test_type', e.target.value)}
              className="input-field"
              required
            >
              <option value="BLOOD">Blood Test</option>
              <option value="URINE">Urine Test</option>
              <option value="SEMEN">Semen Analysis</option>
              <option value="EMBRYO">Embryo Analysis</option>
              <option value="TISSUE">Tissue Analysis</option>
              <option value="GENETIC">Genetic Test</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority *
            </label>
            <select
              value={formData.priority}
              onChange={(e) => handleInputChange('priority', e.target.value)}
              className="input-field"
              required
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Status *
            </label>
            <select
              value={formData.test_status}
              onChange={(e) => handleInputChange('test_status', e.target.value)}
              className="input-field"
              required
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {/* Universal Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Animal
            </label>
            <UniversalSelector
              entityType="animal"
              value={selectedAnimal}
              onChange={handleAnimalChange}
              placeholder="Select animal..."
              label=""
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Technician
            </label>
            <UniversalSelector
              entityType="employee"
              value={selectedTechnician}
              onChange={handleTechnicianChange}
              placeholder="Select technician..."
              label=""
              filters={{ role: 'TECHNICIAN' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Equipment
            </label>
            <UniversalSelector
              entityType="equipment"
              value={selectedEquipment}
              onChange={handleEquipmentChange}
              placeholder="Select equipment..."
              label=""
            />
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Date *
            </label>
            <input
              type="date"
              value={formData.test_date}
              onChange={(e) => handleInputChange('test_date', e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Collection Date
            </label>
            <input
              type="date"
              value={formData.collection_date}
              onChange={(e) => handleInputChange('collection_date', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expected Completion Date
            </label>
            <input
              type="date"
              value={formData.expected_completion_date}
              onChange={(e) => handleInputChange('expected_completion_date', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Sample Information */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sample ID
            </label>
            <input
              type="text"
              value={formData.sample_id}
              onChange={(e) => handleInputChange('sample_id', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sample Type
            </label>
            <select
              value={formData.sample_type}
              onChange={(e) => handleInputChange('sample_type', e.target.value)}
              className="input-field"
            >
              <option value="BLOOD">Blood</option>
              <option value="URINE">Urine</option>
              <option value="SEMEN">Semen</option>
              <option value="EMBRYO">Embryo</option>
              <option value="TISSUE">Tissue</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sample Volume
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.sample_volume}
              onChange={(e) => handleInputChange('sample_volume', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sample Units
            </label>
            <select
              value={formData.sample_units}
              onChange={(e) => handleInputChange('sample_units', e.target.value)}
              className="input-field"
            >
              <option value="ML">mL</option>
              <option value="UL">μL</option>
              <option value="CC">cc</option>
              <option value="DROPS">Drops</option>
            </select>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Results Summary
            </label>
            <textarea
              value={formData.results_summary}
              onChange={(e) => handleInputChange('results_summary', e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Brief summary of test results..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Results
            </label>
            <textarea
              value={formData.detailed_results}
              onChange={(e) => handleInputChange('detailed_results', e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Detailed test results and observations..."
            />
          </div>
        </div>

        {/* Reference Range and Interpretation */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference Range Min
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.reference_range_min}
              onChange={(e) => handleInputChange('reference_range_min', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference Range Max
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.reference_range_max}
              onChange={(e) => handleInputChange('reference_range_max', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Units
            </label>
            <input
              type="text"
              value={formData.units}
              onChange={(e) => handleInputChange('units', e.target.value)}
              className="input-field"
              placeholder="e.g., mg/dL, ng/mL"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interpretation
            </label>
            <select
              value={formData.interpretation}
              onChange={(e) => handleInputChange('interpretation', e.target.value)}
              className="input-field"
            >
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="LOW">Low</option>
              <option value="ABNORMAL">Abnormal</option>
              <option value="INCONCLUSIVE">Inconclusive</option>
            </select>
          </div>
        </div>

        {/* Quality Control and Validation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quality Control Passed
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.quality_control_passed}
                onChange={(e) => handleInputChange('quality_control_passed', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">QC Passed</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Validated By
            </label>
            <UniversalSelector
              entityType="employee"
              value={selectedValidator}
              onChange={handleValidatorChange}
              placeholder="Select validator..."
              label=""
              filters={{ role: 'VETERINARIAN' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Validation Date
            </label>
            <input
              type="date"
              value={formData.validation_date || ''}
              onChange={(e) => handleInputChange('validation_date', e.target.value || undefined)}
              className="input-field"
            />
          </div>
        </div>

        {/* Financial Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cost
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.cost}
              onChange={(e) => handleInputChange('cost', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Billing Status
            </label>
            <select
              value={formData.billing_status}
              onChange={(e) => handleInputChange('billing_status', e.target.value)}
              className="input-field"
            >
              <option value="PENDING">Pending</option>
              <option value="BILLED">Billed</option>
              <option value="PAID">Paid</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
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
            placeholder="Additional notes about the test..."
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
            {test ? 'Update Test' : 'Create Test'}
          </button>
        </div>
      </form>
    </div>
  );
}; 