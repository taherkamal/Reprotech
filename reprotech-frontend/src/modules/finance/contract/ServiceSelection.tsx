import React, { useState } from 'react';
import { Package, Plus, Minus, Trash2, Search, ArrowLeft, ArrowRight } from 'lucide-react';

interface Service {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  duration: number;
}

interface SelectedService {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface ServiceSelectionProps {
  services: Service[];
  selectedServices: SelectedService[];
  onServiceAdd: (service: Service) => void;
  onServiceQuantityChange: (serviceId: string, quantity: number) => void;
  onServiceRemove: (serviceId: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  formatCurrency: (amount: number) => string;
}

const ServiceSelection: React.FC<ServiceSelectionProps> = ({
  services,
  selectedServices,
  onServiceAdd,
  onServiceQuantityChange,
  onServiceRemove,
  onNext,
  onPrevious,
  formatCurrency
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === '' || service.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(services.map(s => s.category)));

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'REPRODUCTIVE': return 'bg-purple-100 text-purple-800';
      case 'GENETIC': return 'bg-indigo-100 text-indigo-800';
      case 'LABORATORY': return 'bg-green-100 text-green-800';
      case 'VETERINARY': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSelectedQuantity = (serviceId: string) => {
    const selected = selectedServices.find(s => s.serviceId === serviceId);
    return selected ? selected.quantity : 0;
  };

  const subtotal = selectedServices.reduce((sum, service) => sum + service.totalPrice, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Package className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-medium text-gray-900">Select Services</h3>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Services */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Available Services</h4>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredServices.map((service) => (
              <div key={service.id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">{service.name}</h5>
                    <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(service.category)}`}>
                        {service.category}
                      </span>
                      <span className="text-sm text-gray-500">{service.duration} mins</span>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(service.price)}</p>
                    <button
                      onClick={() => onServiceAdd(service)}
                      className="mt-2 inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add
                    </button>
                  </div>
                </div>
                {getSelectedQuantity(service.id) > 0 && (
                  <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-blue-800">
                    Selected: {getSelectedQuantity(service.id)} × {formatCurrency(service.price)} = {formatCurrency(getSelectedQuantity(service.id) * service.price)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Services */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Selected Services</h4>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {selectedServices.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No services selected</p>
              </div>
            ) : (
              selectedServices.map((service) => (
                <div key={service.serviceId} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-900">{service.serviceName}</h5>
                      <p className="text-sm text-gray-600">Unit Price: {formatCurrency(service.unitPrice)}</p>
                    </div>
                    <button
                      onClick={() => onServiceRemove(service.serviceId)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onServiceQuantityChange(service.serviceId, Math.max(1, service.quantity - 1))}
                        className="p-1 rounded-lg border border-gray-300 hover:bg-gray-100"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-12 text-center">{service.quantity}</span>
                      <button
                        onClick={() => onServiceQuantityChange(service.serviceId, service.quantity + 1)}
                        className="p-1 rounded-lg border border-gray-300 hover:bg-gray-100"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(service.totalPrice)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {selectedServices.length > 0 && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900">Subtotal:</span>
                <span className="font-semibold text-lg text-gray-900">{formatCurrency(subtotal)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrevious}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </button>
        <button
          onClick={onNext}
          disabled={selectedServices.length === 0}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          Next: Contract Terms
          <ArrowRight className="h-4 w-4 ml-2" />
        </button>
      </div>
    </div>
  );
};

export default ServiceSelection; 