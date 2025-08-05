import React, { useEffect, useState } from 'react';
import { CustomerService } from '@/services/customerService';

interface CustomerAnimalSummaryProps {
  customerId: string;
}

const CustomerAnimalSummary: React.FC<CustomerAnimalSummaryProps> = ({ customerId }) => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    new CustomerService().getCustomerAnimalSummary(customerId)
      .then(setSummary)
      .finally(() => setLoading(false));
  }, [customerId]);

  if (loading) return <div>Loading animal summary...</div>;
  if (!summary) return <div>No summary available.</div>;

  return (
    <div>
      <h3>Animal Summary</h3>
      <pre>{JSON.stringify(summary, null, 2)}</pre>
    </div>
  );
};

export default CustomerAnimalSummary;
