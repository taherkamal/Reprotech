import React from 'react';
import { EnhancedCustomerSelector } from '../shared/components/selectors/EnhancedCustomerSelector';

export function CustomerSelectorTest() {
  const [selectedCustomer, setSelectedCustomer] = React.useState<string>('');

  return (
    <div className="p-8 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Customer Selector Test</h2>
      
      <div>
        <EnhancedCustomerSelector
          value={selectedCustomer}
          onValueChange={setSelectedCustomer}
          onSelect={(customer) => {
            console.log('Selected customer:', customer);
            setSelectedCustomer(customer?.id || '');
          }}
          placeholder="Select a customer..."
          searchable
          showEmail
          showStatus
          showAnimalsCount
          size="lg"
        />
      </div>
      
      {selectedCustomer && (
        <div className="mt-4 p-4 bg-green-100 rounded">
          <p>Selected: {selectedCustomer}</p>
        </div>
      )}
    </div>
  );
}
