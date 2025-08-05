import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface SimpleAnimalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (animal: any) => void;
}

interface FormData {
  animalId: string;
  name: string;
  species: string;
  breed: string;
  sex: string;
  role: string;
  customer: string;
  purpose: string;
  internalNumber: string;
  microchip: string;
}

export const SimpleAnimalForm: React.FC<SimpleAnimalFormProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  // Predefined options - define first
  const speciesOptions = [
    { id: 'BOVINE', name: 'Cattle' },
    { id: 'EQUINE', name: 'Horse' },
    { id: 'OVINE', name: 'Sheep' },
    { id: 'CAPRINE', name: 'Goat' },
    { id: 'CAMELIDAE', name: 'Camel' },
    { id: 'BUFFALO', name: 'Buffalo' },
    { id: 'BIRDS', name: 'Birds' },
    { id: 'OTHER', name: 'Other' },
  ];

  const sexOptions = [
    { id: 'MALE', name: 'Male' },
    { id: 'FEMALE', name: 'Female' },
    { id: 'UNKNOWN', name: 'Unknown' },
  ];

  const roleOptions = [
    { id: 'breeding', name: 'Breeding' },
    { id: 'production', name: 'Production' },
    { id: 'research', name: 'Research' },
    { id: 'show', name: 'Show' },
  ];

  const purposeOptions = [
    { id: 'donor', name: 'Donor' },
    { id: 'sire', name: 'Sire' },
    { id: 'recipient', name: 'Recipient' },
    { id: 'breeding', name: 'Breeding' },
    { id: 'lab_sample', name: 'Lab Sample' },
    { id: 'genetic_ref_bull', name: 'Genetic Ref Bull' },
    { id: 'genetic_ref_sample', name: 'Genetic Ref Sample' },
    { id: 'fattening', name: 'Fattening' },
    { id: 'milking', name: 'Milking' }
  ];

  const [formData, setFormData] = useState<FormData>({
    animalId: '',
    name: '',
    species: '',
    breed: '',
    sex: '',
    role: '',
    customer: '',
    purpose: '',
    internalNumber: '',
    microchip: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [species, setSpecies] = useState<any[]>(speciesOptions); // Initialize with default options
  const [customerSearch, setCustomerSearch] = useState('');

  // Generate Animal ID
  useEffect(() => {
    if (formData.species) {
      const selectedSpecies = speciesOptions.find(s => s.id === formData.species);
      if (selectedSpecies) {
        const timestamp = Date.now().toString().slice(-6);
        const prefix = selectedSpecies.name.substring(0, 3).toUpperCase();
        const newId = `${prefix}${timestamp}`;
        handleChange('animalId', newId);
      }
    }
  }, [formData.species]);

  // Load data
  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setIsLoading(true);
    
    // Load species - ensure always array
    try {
      const speciesResponse = await fetch('/api/species');
      if (speciesResponse.ok) {
        const speciesData = await speciesResponse.json();
        // Ensure it's an array
        if (Array.isArray(speciesData)) {
          setSpecies(speciesData);
        } else if (speciesData.items && Array.isArray(speciesData.items)) {
          setSpecies(speciesData.items);
        } else {
          console.warn('Species API returned non-array:', speciesData);
          setSpecies(speciesOptions);
        }
      } else {
        setSpecies(speciesOptions);
      }
    } catch (error) {
      console.error('Error loading species:', error);
      setSpecies(speciesOptions);
    }

    // Load customers - use public options endpoint to get real customer data
    try {
      console.log('Loading customers from API...');
      const customersResponse = await fetch('/api/customers/options');
      if (customersResponse.ok) {
        const customersData = await customersResponse.json();
        let customerList = [];
        
        // Handle the response structure from /api/customers/options
        if (customersData.success && Array.isArray(customersData.data)) {
          customerList = customersData.data.map(customer => ({
            id: customer.value,
            name: customer.label,
            code: customer.code,
            displayName: customer.displayName,
            email: customer.email,
            phone: customer.phone || '',
            address: customer.address || ''
          }));
        } else if (Array.isArray(customersData)) {
          customerList = customersData;
        } else {
          console.warn('Customers API returned unexpected format:', customersData);
          customerList = [];
        }
        
        // Sort customers by name for better UX
        customerList.sort((a, b) => {
          const nameA = (a.name || '').toLowerCase();
          const nameB = (b.name || '').toLowerCase();
          return nameA.localeCompare(nameB);
        });
        
        console.log(`Loaded ${customerList.length} real customers from database`);
        setCustomers(customerList);
        
      } else {
        console.warn('Customers API failed with status:', customersResponse.status);
        console.log('Using fallback customer data');
        // Use fallback data that matches real database structure
        setCustomers([
          { 
            id: 'fallback-1', 
            name: 'Demo Customer - Al-Fahhad Dairy', 
            code: 'DEMO-001',
            displayName: 'مزرعة الفهد التجريبية',
            email: 'demo@alfaahad-dairy.com',
            phone: '+1-555-0001',
            address: 'Demo Address'
          },
          { 
            id: 'fallback-2', 
            name: 'Demo Customer - Test Farm', 
            code: 'DEMO-002',
            displayName: 'Test Farm Demo',
            email: 'demo@testfarm.com',
            phone: '+1-555-0002',
            address: 'Demo Farm Address'
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading customers:', error);
      console.log('Using fallback customer data due to error');
      // Use fallback data that matches real database structure on error
      setCustomers([
        { 
          id: 'fallback-1', 
          name: 'Demo Customer - Al-Fahhad Dairy', 
          code: 'DEMO-001',
          displayName: 'مزرعة الفهد التجريبية',
          email: 'demo@alfaahad-dairy.com',
          phone: '+1-555-0001',
          address: 'Demo Address'
        },
        { 
            id: 'fallback-2', 
            name: 'Demo Customer - Test Farm', 
            code: 'DEMO-002',
            displayName: 'Test Farm Demo',
            email: 'demo@testfarm.com',
            phone: '+1-555-0002',
            address: 'Demo Farm Address'
          }
      ]);
    }

    setIsLoading(false);
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation for required fields - simplified to essentials only
    if (!formData.species || !formData.customer || !formData.purpose) {
      alert('Please fill in all required fields (Species, Customer, Purpose)');
      return;
    }

    // Check authentication
    const token = localStorage.getItem('access_token');
    if (!token) {
      alert('Authentication Error: Please log in to save animals');
      return;
    }

    setIsLoading(true);
    
    try {
      const animalData = {
        customerId: formData.customer, // Required - customer selection
        animalId: formData.animalId, // Auto-generated from species
        name: formData.name || formData.animalId,
        species: formData.species, // Required - BOVINE, EQUINE, etc.
        breed: formData.breed || "Unknown", // Optional - default to "Unknown"
        sex: formData.sex || "UNKNOWN", // Optional - allow unknown sex
        birthDate: null,
        weight: null,
        color: null,
        status: "ACTIVE",
        reproductiveStatus: "UNKNOWN",
        notes: `Purpose: ${formData.purpose}${formData.role ? `; Role: ${formData.role}` : ''}${formData.internalNumber ? `; Internal Number: ${formData.internalNumber}` : ''}${formData.microchip ? `; Microchip: ${formData.microchip}` : ''}`
      };

      console.log('Sending simplified animal data:', animalData);

      const response = await fetch('/api/animals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(animalData),
      });

      if (response.ok) {
        const savedAnimal = await response.json();
        onSave(savedAnimal);
        handleClose();
      } else {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        
        // Handle different error formats
        let errorMessage = 'Unknown error occurred';
        
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.detail) {
          // Handle FastAPI validation errors
          if (Array.isArray(errorData.detail)) {
            const errorMessages = errorData.detail.map(err => {
              if (typeof err === 'object' && err.msg && err.loc) {
                return `${err.loc.join('.')}: ${err.msg}`;
              } else if (typeof err === 'object' && err.msg) {
                return err.msg;
              } else if (typeof err === 'string') {
                return err;
              } else {
                return JSON.stringify(err);
              }
            });
            errorMessage = errorMessages.join('\n');
          } else {
            errorMessage = errorData.detail;
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else {
          errorMessage = JSON.stringify(errorData, null, 2);
        }
        
        alert(`Error saving animal:\n${errorMessage}`);
      }
    } catch (error) {
      console.error('Error saving animal:', error);
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        alert('Network error: Unable to connect to server. Please check your internet connection.');
      } else {
        alert(`Error saving animal: ${error.message || 'Please try again.'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      animalId: '',
      name: '',
      species: '',
      breed: '',
      sex: '',
      role: '',
      customer: '',
      purpose: '',
      internalNumber: '',
      microchip: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  const selectedCustomer = (customers || []).find(c => c.id === formData.customer);
  
  // Filter customers based on search
  const filteredCustomers = (customers || []).filter(customer => {
    if (!customerSearch) return true;
    const searchLower = customerSearch.toLowerCase();
    return (
      (customer.name || '').toLowerCase().includes(searchLower) ||
      (customer.displayName || '').toLowerCase().includes(searchLower) ||
      (customer.code || '').toLowerCase().includes(searchLower) ||
      (customer.email || '').toLowerCase().includes(searchLower) ||
      (customer.phone || '').toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Add New Animal</h2>
              <p className="text-blue-100 text-sm">Simple form with essential information</p>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {isLoading && (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Status Display */}
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-sm text-gray-600">
                <strong>Required Fields:</strong> {formData.species ? '✓' : '○'} Species, 
                {formData.customer ? ' ✓' : ' ○'} Customer, 
                {formData.purpose ? ' ✓' : ' ○'} Purpose, 
                {formData.animalId ? ' ✓' : ' ○'} ID (Auto-generated)
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Optional: {formData.name ? '✓' : '○'} Name, 
                {formData.breed ? ' ✓' : ' ○'} Breed, 
                {formData.sex ? ' ✓' : ' ○'} Sex, 
                {formData.role ? ' ✓' : ' ○'} Role, 
                {formData.internalNumber ? ' ✓' : ' ○'} Internal Number, 
                {formData.microchip ? ' ✓' : ' ○'} Microchip
              </p>
            </div>

            {/* Animal ID - Auto-generated */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Animal ID (Auto-generated)
              </label>
              <input
                type="text"
                value={formData.animalId}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
                placeholder="Select species first..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Species */}
              <div>
                <label htmlFor="species" className="block text-sm font-medium text-gray-700">Species*</label>
                <select
                  id="species"
                  name="species"
                  aria-label="Species"
                  value={formData.species}
                  onChange={(e) => handleChange('species', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Species</option>
                  {(species || []).map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {spec.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Breed */}
              <div>
                <label htmlFor="breed" className="block text-sm font-medium text-gray-700">Breed</label>
                <select
                  id="breed"
                  name="breed"
                  aria-label="Breed"
                  value={formData.breed}
                  onChange={(e) => handleChange('breed', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Breed</option>
                  {(species || []).find(s => s.id === formData.species)?.breeds?.map((breed) => (
                    <option key={breed.id} value={breed.id}>
                      {breed.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sex */}
              <div>
                <label htmlFor="sex" className="block text-sm font-medium text-gray-700">Sex</label>
                <select
                  id="sex"
                  name="sex"
                  aria-label="Sex"
                  value={formData.sex}
                  onChange={(e) => handleChange('sex', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Sex</option>
                  {(sexOptions || []).map((sex) => (
                    <option key={sex.id} value={sex.id}>
                      {sex.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Role */}
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                <select
                  id="role"
                  name="role"
                  aria-label="Role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Role</option>
                  {(roleOptions || []).map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Customer Selection - Required */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Selection *
              </label>
              
              {/* Embedded Customer Search and Dropdown Container */}
              <div className="relative border border-gray-300 rounded-md focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                {/* Embedded Search Input */}
                <div className="border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm bg-transparent border-0 focus:outline-none focus:ring-0"
                      placeholder="🔍 Type to search customers by name, code, email, or phone..."
                    />
                    {customerSearch && (
                      <button
                        type="button"
                        onClick={() => setCustomerSearch('')}
                        className="px-2 py-1 text-gray-400 hover:text-gray-600 focus:outline-none"
                        title="Clear search"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  {customerSearch && (
                    <div className="px-3 pb-1">
                      <p className="text-xs text-gray-600">
                        {filteredCustomers.length > 0 
                          ? `Found ${filteredCustomers.length} customer(s) matching "${customerSearch}"`
                          : `No customers found matching "${customerSearch}"`
                        }
                      </p>
                    </div>
                  )}
                </div>
                
                {/* Customer Dropdown List */}
                <div className="max-h-40 overflow-y-auto">
                  <select
                    value={formData.customer}
                    onChange={(e) => handleChange('customer', e.target.value)}
                    className="w-full px-3 py-2 border-0 bg-white focus:outline-none focus:ring-0 appearance-none cursor-pointer"
                    title="Select customer from the filtered list"
                    size={Math.min(filteredCustomers.length + 1, 6)}
                  >
                    <option value="" className="text-gray-500 py-1">
                      {filteredCustomers.length === 0 && customerSearch
                        ? "No customers match your search"
                        : customerSearch 
                          ? `Select from ${filteredCustomers.length} filtered customer(s)` 
                          : 'Select Customer from List (Optional)'
                      }
                    </option>
                    {filteredCustomers.map((customer) => (
                      <option key={customer.id} value={customer.id} className="py-1 hover:bg-blue-50">
                        {customer.name || 'Unnamed Customer'} 
                        {customer.code ? ` - ${customer.code}` : ''} 
                        {customer.email ? ` (${customer.email})` : ''}
                        {customer.phone ? ` | ${customer.phone}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Customer Selection Display */}
              {selectedCustomer ? (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm font-medium text-blue-800">
                    Selected Customer:
                  </p>
                  <div className="text-sm text-blue-700 mt-1">
                    <p><strong>Name:</strong> {selectedCustomer.name || 'N/A'}</p>
                    {selectedCustomer.displayName && selectedCustomer.displayName !== selectedCustomer.name && (
                      <p><strong>Display Name:</strong> {selectedCustomer.displayName}</p>
                    )}
                    {selectedCustomer.code && (
                      <p><strong>Code:</strong> {selectedCustomer.code}</p>
                    )}
                    {selectedCustomer.email && (
                      <p><strong>Email:</strong> {selectedCustomer.email}</p>
                    )}
                    {selectedCustomer.phone && (
                      <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
                    )}
                    {selectedCustomer.address && (
                      <p><strong>Address:</strong> {selectedCustomer.address}</p>
                    )}
                    <p className="text-xs text-blue-600 mt-1">
                      Customer ID: {selectedCustomer.id}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-2 p-2 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-xs text-gray-600">
                    💡 Select a customer from the dropdown to link this animal to a specific customer account
                  </p>
                </div>
              )}
              
              {/* Customer Count Display */}
              <div className="mt-2 text-xs text-gray-500">
                Available Customers: {(customers || []).length} 
                {(customers || []).length === 0 && (
                  <span className="text-orange-600 ml-1">
                    (Loading from customer database...)
                  </span>
                )}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Animal Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter animal name (optional, will use ID if empty)"
              />
            </div>

            {/* Purpose - Required */}
            <div>
              <label htmlFor="purpose" className="block text-sm font-medium text-gray-700">Purpose*</label>
              <input
                id="purpose"
                name="purpose"
                type="text"
                value={formData.purpose}
                onChange={(e) => handleChange('purpose', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter purpose (e.g., breeding, milking)"
                required
              />
            </div>

            {/* Internal Number - Optional */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Internal Number (Optional)
              </label>
              <input
                type="text"
                value={formData.internalNumber}
                onChange={(e) => handleChange('internalNumber', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter internal tracking number"
              />
            </div>

            {/* Microchip - Optional */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Microchip (Optional)
              </label>
              <input
                type="text"
                value={formData.microchip}
                onChange={(e) => handleChange('microchip', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter microchip number"
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !formData.species || !formData.sex || !formData.role}
                className="flex items-center space-x-2"
              >
                <Save size={16} />
                <span>{isLoading ? 'Saving...' : 'Save Animal'}</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
