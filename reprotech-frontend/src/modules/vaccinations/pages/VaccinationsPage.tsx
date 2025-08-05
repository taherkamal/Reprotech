import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Edit, Trash2, Shield, AlertTriangle, CheckCircle
} from 'lucide-react';
import vaccinationApiService, { Vaccination, CreateVaccination, UpdateVaccination } from '../services/vaccinationApi';
import { AnimalSelector } from '@/shared/components/selectors/AnimalSelector';
import { UnifiedAnimal } from '@/shared/types/unifiedAnimalTypes';

const VaccinationsPage: React.FC = () => {
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVaccination, setCurrentVaccination] = useState<Partial<Vaccination> | null>(null);

  const fetchVaccinations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vaccinationApiService.getVaccinations(selectedAnimalId);
      setVaccinations(data);
    } catch (err) {
      console.error('Error fetching vaccinations:', err);
      setError('Failed to fetch vaccination records.');
    } finally {
      setLoading(false);
    }
  }, [selectedAnimalId]);

  useEffect(() => {
    fetchVaccinations();
  }, [fetchVaccinations]);

  const handleAnimalSelect = (animal: UnifiedAnimal) => {
    setSelectedAnimalId(animal.id);
  };

  const handleAddNew = () => {
    setCurrentVaccination({ animalId: selectedAnimalId || '' });
    setIsModalOpen(true);
  };

  const handleEdit = (vaccination: Vaccination) => {
    setCurrentVaccination(vaccination);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await vaccinationApiService.deleteVaccination(id);
        fetchVaccinations();
      } catch (err) {
        console.error('Error deleting vaccination:', err);
        setError('Failed to delete record.');
      }
    }
  };

  const handleSave = async (formData: Partial<Vaccination>) => {
    try {
      if (formData.id) {
        await vaccinationApiService.updateVaccination(formData as UpdateVaccination);
      } else {
        await vaccinationApiService.createVaccination(formData as CreateVaccination);
      }
      fetchVaccinations();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving vaccination:', err);
      setError('Failed to save record.');
    }
  };

  const filteredVaccinations = vaccinations.filter(v => 
    v.vaccineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.animalName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="h-7 w-7 text-emerald-600" />
          Vaccination Records
        </h1>
        <button
          onClick={handleAddNew}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Vaccination
        </button>
      </div>

      <div className="mb-4">
        <AnimalSelector onSelect={handleAnimalSelect} genderFilter="ALL" />
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search vaccinations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border rounded"
        />
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Animal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vaccine</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Administered By</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredVaccinations.map((v) => (
              <tr key={v.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{v.animalName || v.animalId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{v.vaccineName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{v.vaccinationDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{v.administeredBy}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button onClick={() => handleEdit(v)} className="text-indigo-600 hover:text-indigo-900">
                    <Edit className="h-5 w-5" />
                  </button>
                  <button onClick={() => handleDelete(v.id)} className="text-red-600 hover:text-red-900 ml-4">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <VaccinationModal
          vaccination={currentVaccination}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

interface VaccinationModalProps {
  vaccination: Partial<Vaccination> | null;
  onClose: () => void;
  onSave: (data: Partial<Vaccination>) => void;
}

const VaccinationModal: React.FC<VaccinationModalProps> = ({ vaccination, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Vaccination>>({});

  useEffect(() => {
    setFormData(vaccination || {});
  }, [vaccination]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
        <h3 className="text-lg font-medium leading-6 text-gray-900">{formData.id ? 'Edit' : 'Add'} Vaccination</h3>
        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <input type="text" name="vaccineName" value={formData.vaccineName || ''} onChange={handleChange} placeholder="Vaccine Name" className="w-full p-2 border rounded" required />
          <input type="date" name="vaccinationDate" value={formData.vaccinationDate || ''} onChange={handleChange} className="w-full p-2 border rounded" required />
          <input type="text" name="dosage" value={formData.dosage || ''} onChange={handleChange} placeholder="Dosage" className="w-full p-2 border rounded" />
          <input type="text" name="administeredBy" value={formData.administeredBy || ''} onChange={handleChange} placeholder="Administered By" className="w-full p-2 border rounded" />
          <textarea name="notes" value={formData.notes || ''} onChange={handleChange} placeholder="Notes" className="w-full p-2 border rounded" />
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VaccinationsPage;
