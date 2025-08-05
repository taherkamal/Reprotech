import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  X, 
  Save, 
  Calculator, 
  Search, 
  Calendar, 
  DollarSign,
  FileText,
  Users,
  Package,
  Building2,
  CreditCard,
  Target,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
// Updated imports to use shared types
import {
  Invoice,
  Customer,
  Service
} from '@/shared/types';
import {
  // Keep Finance-specific types that don't have shared equivalents
  ServiceConfiguration,
  ModuleSource
} from '../types';

interface InvoiceEntryFormProps {
  invoice?: Invoice;
  isOpen: boolean;
  onClose: () => void;
  onSave: (invoice: Invoice) => void;
  customers: Customer[];
  services: ServiceConfiguration[];
}

export const InvoiceEntryForm: React.FC<InvoiceEntryFormProps> = ({
  invoice,
  isOpen,
  onClose,
  onSave,
  customers,
  services
}) => {
  const [formData, setFormData] = useState<Partial<Invoice>>({
    invoiceNumber: '',
    customerId: '',
    customerName: '',
    dateInfo: {
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    serviceDetails: {
      services: [],
      totalServices: 0
    },
    financialBreakdown: {
      subtotal: 0,
      taxAmount: 0,
      discountAmount: 0,
      totalAmount: 0,
      paidAmount: 0,
      outstandingAmount: 0,
      currency: 'SAR'
    },
    paymentInfo: {
      paymentMethod: 'Bank Transfer',
      paymentStatus: 'Pending',
      paymentTerms: {
        days: 30,
        description: 'Net 30'
      }
    },
    taxInfo: {
      taxRate: 15,
      taxExempt: false,
      taxBreakdown: []
    },
    status: 'Draft',
    validation: {
      isValid: true,
      errors: [],
      warnings: [],
      validationDate: new Date().toISOString(),
      validatedBy: 'System'
    },
    notes: '',
    tags: [],
    systemMetadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'Current User',
      lastModifiedBy: 'Current User',
      version: '1.0',
      isActive: true
    }
  });

  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showServiceSelector, setShowServiceSelector] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form data
  useEffect(() => {
    if (invoice) {
      setFormData(invoice);
      setSelectedServices(invoice.serviceDetails?.services || []);
    } else {
      // Generate invoice number
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      setFormData(prev => ({ ...prev, invoiceNumber }));
    }
  }, [invoice]);

  // Calculate totals
  useEffect(() => {
    const subtotal = selectedServices.reduce((sum, service) => sum + (service.totalPrice || 0), 0);
    const taxAmount = subtotal * 0.15; // 15% VAT
    const discountAmount = formData.financialBreakdown?.discountAmount || 0;
    const totalAmount = subtotal + taxAmount - discountAmount;
    const outstandingAmount = totalAmount - (formData.financialBreakdown?.paidAmount || 0);

    setFormData(prev => ({
      ...prev,
      serviceDetails: {
        services: selectedServices,
        totalServices: selectedServices.length
      },
      financialBreakdown: {
        ...prev.financialBreakdown,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        outstandingAmount,
        currency: 'SAR'
      },
      taxInfo: {
        ...prev.taxInfo,
        taxBreakdown: [
          {
            description: 'VAT 15%',
            rate: 15,
            amount: taxAmount
          }
        ]
      }
    }));
  }, [selectedServices, formData.financialBreakdown?.discountAmount, formData.financialBreakdown?.paidAmount]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerId) {
      newErrors.customerId = 'Customer is required';
    }
    if (!formData.dateInfo?.issueDate) {
      newErrors.issueDate = 'Invoice date is required';
    }
    if (!formData.dateInfo?.dueDate) {
      newErrors.dueDate = 'Due date is required';
    }
    if (selectedServices.length === 0) {
      newErrors.services = 'At least one service item is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const invoiceData: Invoice = {
        ...formData,
        id: invoice?.id || Date.now().toString(),
        serviceDetails: {
          services: selectedServices,
          totalServices: selectedServices.length
        }
      } as Invoice;
      
      onSave(invoiceData);
      onClose();
    }
  };

  // Handle customer selection
  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setFormData(prev => ({
        ...prev,
        customerId,
        customerName: customer.name,
        customer: customer
      }));
      setErrors(prev => ({ ...prev, customerId: '' }));
    }
  };

  // Handle service selection
  const handleServiceAdd = (serviceConfig: ServiceConfiguration) => {
    const newService: Service = {
      id: Date.now().toString(),
      name: serviceConfig.serviceName,
      description: serviceConfig.description,
      category: serviceConfig.category || 'General',
      basePrice: 1000, // Default price, should come from service configuration
      quantity: 1,
      unitPrice: 1000,
      totalPrice: 1000,
      costBreakdown: {
        labor: 600,
        materials: 200,
        equipment: 100,
        overhead: 100
      }
    };

    setSelectedServices(prev => [...prev, newService]);
    setShowServiceSelector(false);
  };

  // Handle service removal
  const handleServiceRemove = (serviceId: string) => {
    setSelectedServices(prev => prev.filter(service => service.id !== serviceId));
  };

  // Handle service quantity change
  const handleServiceQuantityChange = (serviceId: string, quantity: number) => {
    setSelectedServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { ...service, quantity, totalPrice: (service.unitPrice || 0) * quantity }
        : service
    ));
  };

  // Handle service price change
  const handleServicePriceChange = (serviceId: string, unitPrice: number) => {
    setSelectedServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { ...service, unitPrice, totalPrice: unitPrice * (service.quantity || 1) }
        : service
    ));
  };

  // Filter services for selection
  const filteredServices = services.filter(service => 
    service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.serviceCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {invoice ? 'Edit Invoice' : 'Create New Invoice'}
              </h2>
              <p className="text-sm text-gray-600">
                {invoice ? 'Update invoice details' : 'Create a new invoice from services'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Invoice Number
              </label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="INV-2025-001"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer *
              </label>
              <select
                value={formData.customerId}
                onChange={(e) => handleCustomerChange(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.customerId ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value="">Select customer...</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="text-sm text-red-600 mt-1">{errors.customerId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Invoice Date *
              </label>
              <input
                type="date"
                value={formData.dateInfo?.issueDate}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  dateInfo: { 
                    ...prev.dateInfo, 
                    issueDate: e.target.value,
                    updatedAt: new Date().toISOString()
                  } 
                }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.issueDate ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.issueDate && (
                <p className="text-sm text-red-600 mt-1">{errors.issueDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Due Date *
              </label>
              <input
                type="date"
                value={formData.dateInfo?.dueDate}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  dateInfo: { 
                    ...prev.dateInfo, 
                    dueDate: e.target.value,
                    updatedAt: new Date().toISOString()
                  } 
                }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.dueDate ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.dueDate && (
                <p className="text-sm text-red-600 mt-1">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Draft">Draft</option>
                <option value="Pending">Pending</option>
                <option value="Sent">Sent</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <select
                value={formData.paymentInfo?.paymentMethod}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  paymentInfo: { 
                    ...prev.paymentInfo, 
                    paymentMethod: e.target.value 
                  } 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Check">Check</option>
              </select>
            </div>
          </div>

          {/* Service Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Service Items</h3>
              <Button
                type="button"
                onClick={() => setShowServiceSelector(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </div>

            {errors.services && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-red-600">{errors.services}</p>
              </div>
            )}

            <div className="space-y-3">
              {selectedServices.map((service) => (
                <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{service.name}</h4>
                      <p className="text-sm text-gray-600">{service.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleServiceRemove(service.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={service.quantity || 1}
                        onChange={(e) => handleServiceQuantityChange(service.id, parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unit Price (SAR)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={service.unitPrice || 0}
                        onChange={(e) => handleServicePriceChange(service.id, parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Total Price (SAR)
                      </label>
                      <input
                        type="text"
                        value={(service.totalPrice || 0).toLocaleString()}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Subtotal:</span>
                <span className="text-sm font-medium">SAR {formData.financialBreakdown?.subtotal?.toLocaleString()}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Tax (15%):</span>
                <span className="text-sm font-medium">SAR {formData.financialBreakdown?.taxAmount?.toLocaleString()}</span>
              </div>
              
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Discount:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">SAR</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.financialBreakdown?.discountAmount || 0}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        financialBreakdown: { 
                          ...prev.financialBreakdown, 
                          discountAmount: parseFloat(e.target.value) || 0 
                        } 
                      }))}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between border-t pt-2">
                <span className="font-medium text-gray-900">Total Amount:</span>
                <span className="font-bold text-lg text-green-600">SAR {formData.financialBreakdown?.totalAmount?.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Additional notes or comments..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t">
            <Button
              type="button"
              onClick={onClose}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Save className="h-4 w-4 mr-2" />
              {invoice ? 'Update' : 'Create'} Invoice
            </Button>
          </div>
        </form>
      </div>

      {/* Service Selection Modal */}
      {showServiceSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Select Service</h3>
              <button
                onClick={() => setShowServiceSelector(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredServices.map((service) => (
                  <div
                    key={service.id}
                    className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleServiceAdd(service)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{service.serviceName}</h4>
                        <p className="text-sm text-gray-600">{service.description}</p>
                        <p className="text-xs text-gray-500">Code: {service.serviceCode}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600">Base Price: SAR 1,000</p>
                        <p className="text-xs text-gray-500">Category: {service.category}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceEntryForm; 