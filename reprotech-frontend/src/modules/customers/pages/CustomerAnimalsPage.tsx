import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CustomerService } from '@/services/customerService';
import { animalService } from '@/services/animalService';
import CustomerAnimalList from '../components/CustomerAnimalList';
import AnimalOwnershipHistoryModal from '../components/AnimalOwnershipHistoryModal';
import AnimalOwnershipTransfer from '../components/AnimalOwnershipTransfer';

interface Customer {
  id: string;
  name: string;
  email: string;
  status: string;
}

const CustomerAnimalsPage: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [historyModal, setHistoryModal] = useState({ open: false, animalId: '', animalName: '' });
  const [transferModal, setTransferModal] = useState({ open: false, animalIds: [] as string[] });

  useEffect(() => {
    const fetchData = async () => {
      if (!customerId) return;
      
      try {
        const customerService = new CustomerService();
        const [customerData, statsData] = await Promise.all([
          customerService.getCustomerById(customerId),
          animalService.getCustomerAnimalStats(customerId)
        ]);
        
        setCustomer(customerData);
        setStats(statsData);
      } catch (error) {
        console.error('Error fetching customer data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [customerId]);

  const handleViewHistory = (animalId: string, animalName?: string) => {
    setHistoryModal({ open: true, animalId, animalName: animalName || '' });
  };

  const handleTransferAnimals = (animalIds: string[]) => {
    if (animalIds.length === 0) return;
    setTransferModal({ open: true, animalIds });
  };

  const handleTransferComplete = () => {
    // Refresh the animal list
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Customer not found</h2>
          <p className="mt-2 text-gray-600">The requested customer could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                {customer.name} - Animal Management
              </h2>
              <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <span>{customer.email}</span>
                </div>
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    customer.status === 'ACTIVE' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {customer.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{stats.totalAnimals}</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Total Animals</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.totalAnimals}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{stats.activeAnimals}</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Active</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.activeAnimals}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{stats.inactiveAnimals}</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Inactive</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.inactiveAnimals}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{stats.speciesBreakdown?.length || 0}</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Species Types</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.speciesBreakdown?.length || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions Bar */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Animal Actions</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedAnimals.length > 0 
                    ? `${selectedAnimals.length} animal(s) selected`
                    : 'Select animals to perform actions'
                  }
                </p>
              </div>
              <div className="space-x-3">
                <button
                  onClick={() => handleTransferAnimals(selectedAnimals)}
                  disabled={selectedAnimals.length === 0}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Transfer Selected ({selectedAnimals.length})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Animal List */}
        <CustomerAnimalList
          customerId={customerId!}
          onSelectionChange={setSelectedAnimals}
          onViewHistory={handleViewHistory}
        />

        {/* Modals */}
        <AnimalOwnershipHistoryModal
          animalId={historyModal.animalId}
          animalName={historyModal.animalName}
          open={historyModal.open}
          onClose={() => setHistoryModal({ open: false, animalId: '', animalName: '' })}
        />

        <AnimalOwnershipTransfer
          animalIds={transferModal.animalIds}
          currentCustomerId={customerId}
          open={transferModal.open}
          onClose={() => setTransferModal({ open: false, animalIds: [] })}
          onTransferComplete={handleTransferComplete}
        />
      </div>
    </div>
  );
};

export default CustomerAnimalsPage;
