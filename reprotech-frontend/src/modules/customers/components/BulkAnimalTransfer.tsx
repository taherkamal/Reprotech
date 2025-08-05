import React, { useState } from 'react';
import { CustomerService } from '@/services/customerService';

interface BulkAnimalTransferProps {
  animalIds: string[];
  onTransfer?: () => void;
}

const BulkAnimalTransfer: React.FC<BulkAnimalTransferProps> = ({ animalIds, onTransfer }) => {
  const [newCustomerId, setNewCustomerId] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleBulkTransfer = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    const res = await new CustomerService().bulkTransferAnimals(animalIds, newCustomerId, transferReason);
    setLoading(false);
    if (res) {
      setResult(res);
      onTransfer?.();
    } else {
      setError('Bulk transfer failed');
    }
  };

  return (
    <div>
      <h3>Bulk Animal Transfer</h3>
      <input
        type="text"
        placeholder="New Customer ID"
        value={newCustomerId}
        onChange={e => setNewCustomerId(e.target.value)}
      />
      <input
        type="text"
        placeholder="Reason (optional)"
        value={transferReason}
        onChange={e => setTransferReason(e.target.value)}
      />
      <button onClick={handleBulkTransfer} disabled={loading || !newCustomerId || animalIds.length === 0}>
        {loading ? 'Transferring...' : 'Bulk Transfer'}
      </button>
      {result && <div>Bulk transfer result: <pre>{JSON.stringify(result, null, 2)}</pre></div>}
      {error && <div style={{color:'red'}}>{error}</div>}
    </div>
  );
};

export default BulkAnimalTransfer;
