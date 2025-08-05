import React, { useEffect, useState } from 'react';
import { CustomerService } from '@/services/customerService';

interface CustomerAnimalStatsProps {
  customerId: string;
}

const CustomerAnimalStats: React.FC<CustomerAnimalStatsProps> = ({ customerId }) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    new CustomerService().getCustomerAnimalStats(customerId)
      .then(setStats)
      .finally(() => setLoading(false));
  }, [customerId]);

  if (loading) return <div>Loading animal stats...</div>;
  if (!stats) return <div>No stats available.</div>;

  return (
    <div>
      <h3>Animal Stats</h3>
      <pre>{JSON.stringify(stats, null, 2)}</pre>
    </div>
  );
};

export default CustomerAnimalStats;
