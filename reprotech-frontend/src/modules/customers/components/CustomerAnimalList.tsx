import React, { useEffect, useState } from 'react';
import { animalService } from '@/services/animalService';

interface Animal {
  id: string;
  name: string;
  species: string;
  breed?: string;
  status: string;
  sex: string;
  age?: string;
  internalNumber?: string;
}

interface CustomerAnimalListProps {
  customerId: string;
  onSelectionChange?: (selected: string[]) => void;
  onViewHistory?: (animalId: string) => void;
}

const CustomerAnimalList: React.FC<CustomerAnimalListProps> = ({ 
  customerId, 
  onSelectionChange, 
  onViewHistory 
}) => {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnimals = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetchedAnimals = await animalService.getAnimalsByCustomerId(customerId);
        setAnimals(fetchedAnimals);
      } catch (err) {
        setError('Failed to load animals');
        console.error('Error fetching animals:', err);
      } finally {
        setLoading(false);
      }
    };

    if (customerId) {
      fetchAnimals();
    }
  }, [customerId]);

  const handleSelect = (animalId: string) => {
    setSelected(prev => {
      const next = prev.includes(animalId) 
        ? prev.filter(id => id !== animalId) 
        : [...prev, animalId];
      onSelectionChange?.(next);
      return next;
    });
  };

  const handleSelectAll = () => {
    const allIds = animals.map(animal => animal.id);
    const newSelection = selected.length === animals.length ? [] : allIds;
    setSelected(newSelection);
    onSelectionChange?.(newSelection);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading animals...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading animals</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-sm rounded-lg border border-gray-200">
      <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Customer Animals ({animals.length})
        </h3>
        {animals.length > 0 && (
          <div className="mt-2 flex items-center space-x-4">
            <button
              onClick={handleSelectAll}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {selected.length === animals.length ? 'Deselect All' : 'Select All'}
            </button>
            {selected.length > 0 && (
              <span className="text-sm text-gray-500">
                {selected.length} selected
              </span>
            )}
          </div>
        )}
      </div>

      {animals.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No animals found for this customer.</p>
        </div>
      ) : (
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selected.length === animals.length && animals.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Species
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Breed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sex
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
              {animals.map((animal) => (
                <tr 
                  key={animal.id}
                  className={`hover:bg-gray-50 ${selected.includes(animal.id) ? 'bg-blue-50' : ''}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selected.includes(animal.id)}
                      onChange={() => handleSelect(animal.id)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{animal.name}</div>
                    {animal.internalNumber && (
                      <div className="text-sm text-gray-500">#{animal.internalNumber}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {animal.species}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {animal.breed || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {animal.sex}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      animal.status === 'ACTIVE' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {animal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => onViewHistory?.(animal.id)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CustomerAnimalList;
