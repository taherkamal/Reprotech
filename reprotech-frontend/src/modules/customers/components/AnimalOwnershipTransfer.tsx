import React, { useState, useEffect } from 'react';
import { animalService } from '@/services/animalService';
import { CustomerService } from '@/services/customerService';

interface Customer {
  id: string;
  name: string;
  email: string;
  status: string;
}

interface AnimalOwnershipTransferProps {
  animalIds: string[];
  currentCustomerId?: string;
  open: boolean;
  onClose: () => void;
  onTransferComplete?: () => void;
}

const AnimalOwnershipTransfer: React.FC<AnimalOwnershipTransferProps> = ({ 
  animalIds, 
  currentCustomerId,
  open, 
  onClose, 
  onTransferComplete 
}) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const customerService = new CustomerService();
        const fetchedCustomers = await customerService.getAllCustomers();
        // Filter out current customer
        const filteredCustomers = fetchedCustomers.filter(c => 
          c.id !== currentCustomerId && c.status === 'ACTIVE'
        );
        setCustomers(filteredCustomers);
      } catch (err) {
        setError('Failed to load customers');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [open, currentCustomerId]);

  const handleTransfer = async () => {
    if (!selectedCustomerId || animalIds.length === 0) return;

    setSubmitting(true);
    setError(null);
    
    try {
      if (animalIds.length === 1) {
        const success = await animalService.transferAnimalOwnership(
          animalIds[0], 
          selectedCustomerId, 
          reason
        );
        if (!success) throw new Error('Transfer failed');
      } else {
        const result = await animalService.bulkTransferAnimals(
          animalIds, 
          selectedCustomerId, 
          reason
        );
        if (result.results?.some((r: any) => !r.success)) {
          throw new Error('Some transfers failed');
        }
      }
      
      onTransferComplete?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transfer failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Transfer Animal{animalIds.length > 1 ? 's' : ''} ({animalIds.length})
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading customers...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Customer Selection */}
              <div>
                <label htmlFor="customer" className="block text-sm font-medium text-gray-700 mb-2">
                  Transfer to Customer *
                </label>
                <select
                  id="customer"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a customer...</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Reason */}
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Transfer Reason (Optional)
                </label>
                <textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter reason for transfer..."
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 px-6 py-3 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            onClick={handleTransfer}
            disabled={!selectedCustomerId || submitting || loading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Transferring...' : 'Transfer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnimalOwnershipTransfer;
