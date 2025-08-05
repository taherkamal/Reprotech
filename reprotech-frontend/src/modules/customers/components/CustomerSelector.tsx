import React, { useState, useEffect } from 'react';
import { 
  Search, 
  User, 
  Building, 
  ChevronDown, 
  Check, 
  X, 
  Users,
  Mail,
  Phone,
  MapPin,
  Star,
  AlertCircle
} from 'lucide-react';
import { CustomerService } from '../../../services/customerService';

const customerService = new CustomerService();

interface Customer {
  id: string;
  customerId: string;
  name: string;
  region: string;
  category: 'Standard' | 'Premium' | 'VIP' | 'Research';
  contactNumber: string;
  email: string;
  animalsCount: number;
  totalRevenue: number;
  status: 'Active' | 'Inactive' | 'Suspended';
}

interface CustomerSelectorProps {
  selectedCustomer: Customer | null;
  onCustomerSelect: (customer: Customer | null) => void;
  placeholder?: string;
  showDetails?: boolean;
}

export const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  selectedCustomer,
  onCustomerSelect,
  placeholder = "Search and select a customer...",
  showDetails = true
}) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    filterCustomers();
  }, [searchTerm, customers]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const customersData = await customerService.getAllCustomers();
      
      // Convert backend customer format to frontend format
      const convertedCustomers = customersData.map(customer => ({
        id: customer.id,
        customerId: customer.id.toString(), // Use id as customerId
        name: customer.name,
        region: customer.address || 'Unknown',
        category: 'Standard', // Default category
        contactNumber: customer.phone || '',
        email: customer.email,
        animalsCount: customer.animals_count || 0,
        totalRevenue: 0, // Not available in backend yet
        status: customer.status === 'ACTIVE' ? 'Active' : 'Inactive'
      }));
      
      setCustomers(convertedCustomers);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const filterCustomers = () => {
    if (!searchTerm.trim()) {
      setFilteredCustomers(customers);
      return;
    }

    const filtered = customers.filter(customer => 
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.region.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setFilteredCustomers(filtered);
  };

  const handleCustomerSelect = (customer: Customer) => {
    onCustomerSelect(customer);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClearSelection = () => {
    onCustomerSelect(null);
    setSearchTerm('');
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'VIP': return 'bg-purple-100 text-purple-800';
      case 'Premium': return 'bg-blue-100 text-blue-800';
      case 'Research': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-yellow-100 text-yellow-800';
      case 'Suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="relative">
      {/* Selected Customer Display */}
      {selectedCustomer && showDetails && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Building className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h4 className="text-lg font-medium text-blue-900">
                  {selectedCustomer.name}
                </h4>
                <p className="text-sm text-blue-700">
                  ID: {selectedCustomer.customerId} • {selectedCustomer.region}
                </p>
                <div className="flex items-center space-x-3 mt-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedCustomer.status)}`}>
                    {selectedCustomer.status}
                  </span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(selectedCustomer.category)}`}>
                    {selectedCustomer.category}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={handleClearSelection}
              className="p-2 text-blue-600 hover:bg-blue-100 rounded-full"
              title="Clear Selection"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-700">{selectedCustomer.email}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-700">{selectedCustomer.contactNumber}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-700">{selectedCustomer.animalsCount} Animals</span>
            </div>
          </div>
        </div>
      )}

      {/* Customer Selection */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-medium text-gray-900">
            {selectedCustomer ? 'Change Customer' : 'Select Customer'}
          </h4>
          {selectedCustomer && (
            <span className="text-sm text-green-600 flex items-center space-x-1">
              <Check className="h-4 w-4" />
              <span>Customer Selected</span>
            </span>
          )}
        </div>

        {/* Search Input */}
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              placeholder={placeholder}
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <ChevronDown className={`h-5 w-5 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Dropdown */}
          {isOpen && (
            <div className="absolute z-50 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-96 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2 text-sm">Loading customers...</p>
                </div>
              ) : filteredCustomers.length > 0 ? (
                <div className="py-2">
                  {filteredCustomers.map((customer) => (
                    <button
                      key={customer.id}
                      onClick={() => handleCustomerSelect(customer)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Building className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h5 className="text-sm font-medium text-gray-900">{customer.name}</h5>
                            <div className="flex items-center space-x-2">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(customer.status)}`}>
                                {customer.status}
                              </span>
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(customer.category)}`}>
                                {customer.category}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            ID: {customer.customerId} • {customer.region} • {customer.animalsCount} Animals
                          </p>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-xs text-gray-500 flex items-center space-x-1">
                              <Mail className="h-3 w-3" />
                              <span>{customer.email}</span>
                            </span>
                            <span className="text-xs text-gray-500 flex items-center space-x-1">
                              <Phone className="h-3 w-3" />
                              <span>{customer.contactNumber}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchTerm ? (
                <div className="p-4 text-center">
                  <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No customers found matching "{searchTerm}"</p>
                  <p className="text-gray-400 text-xs mt-1">Try searching by name, ID, email, or region</p>
                </div>
              ) : (
                <div className="p-4 text-center">
                  <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Start typing to search customers</p>
                  <p className="text-gray-400 text-xs mt-1">Search by name, ID, email, or region</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Stats for Selected Customer */}
        {selectedCustomer && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{selectedCustomer.animalsCount}</div>
              <div className="text-xs text-gray-600">Animals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(selectedCustomer.totalRevenue)}</div>
              <div className="text-xs text-gray-600">Total Revenue</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{selectedCustomer.category}</div>
              <div className="text-xs text-gray-600">Category</div>
            </div>
          </div>
        )}
      </div>

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}; 
