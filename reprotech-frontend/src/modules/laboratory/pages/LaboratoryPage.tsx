import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, TestTube } from 'lucide-react';
import laboratoryApiService, { LabSample, CreateLabSample, UpdateLabSample } from '../services/laboratoryApi';
import { AnimalSelector } from '@/shared/components/selectors/AnimalSelector';
import { UnifiedAnimal } from '@/shared/types/unifiedAnimalTypes';

export const LaboratoryPage: React.FC = () => {
  const [samples, setSamples] = useState<LabSample[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSample, setCurrentSample] = useState<Partial<LabSample> | null>(null);

  const fetchSamples = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await laboratoryApiService.getSamples(selectedAnimalId);
      setSamples(data);
    } catch (err) {
      console.error('Error fetching lab samples:', err);
      setError('Failed to fetch lab samples.');
    } finally {
      setLoading(false);
    }
  }, [selectedAnimalId]);

  useEffect(() => {
    fetchSamples();
  }, [fetchSamples]);

  const handleAnimalSelect = (animal: UnifiedAnimal) => {
    setSelectedAnimalId(animal.id);
  };

  const handleAddNew = () => {
    if (!selectedAnimalId) {
      alert("Please select an animal first.");
      return;
    }
    setCurrentSample({ animalId: selectedAnimalId });
    setIsModalOpen(true);
  };

  const handleEdit = (sample: LabSample) => {
    setCurrentSample(sample);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this sample?')) {
      try {
        await laboratoryApiService.deleteSample(id);
        fetchSamples();
      } catch (err) {
        console.error('Error deleting sample:', err);
        setError('Failed to delete sample.');
      }
    }
  };

  const handleSave = async (formData: Partial<LabSample>) => {
    try {
      if (formData.id) {
        await laboratoryApiService.updateSample(formData as UpdateLabSample);
      } else {
        await laboratoryApiService.createSample(formData as CreateLabSample);
      }
      fetchSamples();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving sample:', err);
      setError('Failed to save sample.');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TestTube className="h-7 w-7 text-purple-600" />
          Laboratory Samples
        </h1>
        <button
          onClick={handleAddNew}
          disabled={!selectedAnimalId}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center disabled:bg-gray-400"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Sample
        </button>
      </div>

      <div className="mb-4">
        {/* Fix: Use correct prop for AnimalSelector */}
        <AnimalSelector onValueChange={id => setSelectedAnimalId(id ? String(id) : undefined)} placeholder="Select animal" />
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Animal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sample Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Collection Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {samples.map((s) => (
              <tr key={s.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{s.animalName || s.animalId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.sampleType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.collectionDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.status}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button onClick={() => handleEdit(s)} className="text-indigo-600 hover:text-indigo-900" title="Edit Sample">
                    <Edit className="h-5 w-5" />
                  </button>
                  <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:text-red-900 ml-4" title="Delete Sample">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <LabSampleModal
          sample={currentSample}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

interface LabSampleModalProps {
  sample: Partial<LabSample> | null;
  onClose: () => void;
  onSave: (data: Partial<LabSample>) => void;
}

const LabSampleModal: React.FC<LabSampleModalProps> = ({ sample, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<LabSample>>({});

  useEffect(() => {
    setFormData(sample || {});
  }, [sample]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <h3 className="text-lg font-medium leading-6 text-gray-900">{formData.id ? 'Edit' : 'Add'} Sample</h3>
        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <input type="text" name="sampleType" value={formData.sampleType || ''} onChange={handleChange} placeholder="Sample Type (e.g., Blood, Tissue)" className="w-full p-2 border rounded" required />
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="collectionDate">Collection Date</label>
            <input type="date" name="collectionDate" id="collectionDate" value={formData.collectionDate || ''} onChange={handleChange} className="w-full p-2 border rounded" required placeholder="Select date" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="status">Status</label>
            <select name="status" id="status" value={formData.status || 'Pending'} onChange={handleChange} className="w-full p-2 border rounded">
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <input type="text" name="collectedBy" value={formData.collectedBy || ''} onChange={handleChange} placeholder="Collected By" className="w-full p-2 border rounded" />
          <textarea name="notes" value={formData.notes || ''} onChange={handleChange} placeholder="Notes" className="w-full p-2 border rounded" />
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};