import React, { useState } from 'react';
import { UniversalSelector } from './UniversalSelector';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Example types
interface Customer {
  id: number;
  name: string;
  code: string;
  customer_type: string;
  status: string;
}

interface Animal {
  id: number;
  name: string;
  registration_number: string;
  species_name: string;
  breed_name: string;
}

interface Employee {
  id: number;
  full_name: string;
  employee_id: string;
  department_name: string;
  position: string;
}

export function UniversalSelectorExamples() {
  // State for examples
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedAnimals, setSelectedAnimals] = useState<Animal[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedInventory, setSelectedInventory] = useState<any>(null);
  const [selectedSample, setSelectedSample] = useState<any>(null);

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Universal Selector Examples</h1>
        <p className="text-gray-600">
          Demonstrations of the universal selector component for different entity types
        </p>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Usage</TabsTrigger>
          <TabsTrigger value="multiple">Multiple Selection</TabsTrigger>
          <TabsTrigger value="filtered">Filtered Selection</TabsTrigger>
          <TabsTrigger value="custom">Custom Rendering</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6 mt-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Basic Single Selection</h3>
            <div className="space-y-4">
              {/* Customer Selector */}
              <UniversalSelector<Customer>
                entityType="customer"
                value={selectedCustomer}
                onChange={setSelectedCustomer}
                label="Select Customer"
                placeholder="Choose a customer..."
                helperText="Search by name, code, email, or phone"
                required
              />

              {/* Employee Selector */}
              <UniversalSelector<Employee>
                entityType="employee"
                value={selectedEmployee}
                onChange={setSelectedEmployee}
                label="Assign to Employee"
                placeholder="Choose an employee..."
                helperText="Search by name, ID, or email"
              />

              {/* Selected Values Display */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Selected Values:</h4>
                <pre className="text-sm text-gray-700">
                  {JSON.stringify(
                    {
                      customer: selectedCustomer,
                      employee: selectedEmployee,
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="multiple" className="space-y-6 mt-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Multiple Selection</h3>
            <div className="space-y-4">
              {/* Multiple Animal Selection */}
              <UniversalSelector<Animal>
                entityType="animal"
                value={selectedAnimals}
                onChange={setSelectedAnimals}
                multiple
                label="Select Animals for Batch Processing"
                placeholder="Choose multiple animals..."
                helperText="You can select multiple animals for batch operations"
              />

              {/* Selected Animals Display */}
              {selectedAnimals.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium mb-2">Selected Animals ({selectedAnimals.length}):</h4>
                  <div className="space-y-2">
                    {selectedAnimals.map((animal) => (
                      <div
                        key={animal.id}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded"
                      >
                        <div>
                          <span className="font-medium">{animal.name}</span>
                          <span className="text-gray-500 ml-2">({animal.registration_number})</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {animal.species_name} - {animal.breed_name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="filtered" className="space-y-6 mt-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Filtered Selection</h3>
            <div className="space-y-4">
              {/* Filtered Inventory Selection */}
              <UniversalSelector
                entityType="inventory"
                value={selectedInventory}
                onChange={setSelectedInventory}
                label="Select Low Stock Item"
                placeholder="Choose an inventory item..."
                helperText="Showing only items with low stock"
                filters={{
                  low_stock: true,
                  category: 'medical_supplies',
                }}
              />

              {/* Filtered Sample Selection */}
              <UniversalSelector
                entityType="sample"
                value={selectedSample}
                onChange={setSelectedSample}
                label="Select High Quality Embryo Sample"
                placeholder="Choose a sample..."
                helperText="Showing only high quality embryo samples"
                filters={{
                  sample_type: 'EMBRYO',
                  min_quality_score: 8,
                  status: 'AVAILABLE',
                }}
              />
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="custom" className="space-y-6 mt-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Custom Rendering</h3>
            <div className="space-y-4">
              {/* Custom Rendered Animal Selector */}
              <UniversalSelector<Animal>
                entityType="animal"
                value={selectedAnimals[0] || null}
                onChange={(val) => setSelectedAnimals(val ? [val] : [])}
                label="Select Animal with Custom Display"
                placeholder="Choose an animal..."
                renderOption={(item) => (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">
                          {item.display_name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{item.display_name}</div>
                        <div className="text-sm text-gray-500">
                          {item.metadata.species_name} • {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {item.metadata.status || 'Active'}
                      </div>
                      <div className="text-xs text-gray-500">
                        ID: {item.id}
                      </div>
                    </div>
                  </div>
                )}
                renderSelected={(item) => (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 text-xs font-semibold">
                        {item.name.charAt(0)}
                      </span>
                    </div>
                    <span className="font-medium">{item.name}</span>
                    <span className="text-gray-500">({item.registration_number})</span>
                  </div>
                )}
              />

              {/* With validation error */}
              <UniversalSelector<Customer>
                entityType="customer"
                value={null}
                onChange={() => {}}
                label="Required Customer Field"
                placeholder="This field is required..."
                required
                error="Please select a customer"
              />
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Usage Examples Code */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Usage Examples</h3>
        <pre className="text-sm bg-gray-50 p-4 rounded-lg overflow-x-auto">
          <code>{`// Basic usage
<UniversalSelector
  entityType="customer"
  value={selectedCustomer}
  onChange={setSelectedCustomer}
  label="Select Customer"
  placeholder="Choose a customer..."
/>

// Multiple selection
<UniversalSelector
  entityType="animal"
  value={selectedAnimals}
  onChange={setSelectedAnimals}
  multiple
  label="Select Animals"
/>

// With filters
<UniversalSelector
  entityType="inventory"
  value={selectedItem}
  onChange={setSelectedItem}
  filters={{
    category: 'medical_supplies',
    low_stock: true
  }}
/>

// Custom rendering
<UniversalSelector
  entityType="sample"
  value={selectedSample}
  onChange={setSelectedSample}
  renderOption={(item) => (
    <CustomOptionComponent item={item} />
  )}
  renderSelected={(item) => (
    <CustomSelectedDisplay item={item} />
  )}
/>`}</code>
        </pre>
      </Card>

      {/* Features List */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Key Features</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-2">Performance</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Virtual scrolling for 10,000+ items</li>
              <li>• Debounced search input</li>
              <li>• Lazy loading with pagination</li>
              <li>• Optimistic UI updates</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">User Experience</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Recent items tracking</li>
              <li>• Favorites management</li>
              <li>• Keyboard navigation</li>
              <li>• Mobile responsive</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Flexibility</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Multiple entity types</li>
              <li>• Custom rendering options</li>
              <li>• Dynamic filtering</li>
              <li>• Validation support</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Integration</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• React Query for caching</li>
              <li>• TypeScript support</li>
              <li>• Form integration ready</li>
              <li>• Accessibility compliant</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
