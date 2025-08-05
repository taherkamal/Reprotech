import React, { useState, useEffect } from 'react';
import { X, Trash2, Calendar, User, Mail, Phone, MapPin, Building, Hash, Calculator, ShoppingCart, Package } from 'lucide-react';
import { CustomerSelector, ServiceSelector } from '../../../shared/components/selectors';
import useEntityAutoFill from '../../../hooks/useEntityAutoFill';

interface ServiceConfiguration {
  id: string;
  serviceName: string;
  serviceCode: string;
  serviceType: string;
  description: string;
  category: string;
  moduleSource: string;
  isActive: boolean;
  basePrice: number;
  laborCost: number;
  materialCost: number;
  equipmentCost: number;
  overheadCost: number;
  profitMargin: number;
  estimatedDuration: number;
  version: string;
  createdBy: string;
}

interface InvoiceItem {
  id: string;
  serviceId: string;
  serviceName: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  serviceDetails?: ServiceConfiguration;
  customDescription?: string;
}

interface InvoiceFormProps {
  mode: 'create' | 'edit';
  initialData?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ mode, initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    customer: null as any,
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    customerTaxId: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [] as InvoiceItem[],
    notes: '',
    status: 'draft',
    paymentMethod: 'bank_transfer',
    discountPercentage: 0,
    taxPercentage: 15
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Auto-fill hooks
  const customerAutoFill = useEntityAutoFill('Customer', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });

  const serviceAutoFill = useEntityAutoFill('Service', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      // Don't auto-fill service fields into main form, handle separately
      console.log('Service auto-fill updates:', updates);
    }
  });



  // Initialize form data for edit mode
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData(initialData);
    }
  }, [mode, initialData]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleCustomerSelect = (customer: any) => {
    setFormData(prev => ({
      ...prev,
      customer: customer,
      customerName: customer ? customer.name : '',
      customerEmail: customer ? customer.email : '',
      customerPhone: customer ? customer.phone : ''
    }));
    
    // Auto-fill customer fields
    if (customer) {
      customerAutoFill.autoFillFields(customer, formData);
    }
    
    // Clear customer-related errors
    setErrors(prev => ({
      ...prev,
      customerName: '',
      customerEmail: '',
      customerPhone: ''
    }));
  };



  const handleItemQuantityChange = (index: number, quantity: number) => {
    const newItems = [...formData.items];
    newItems[index].quantity = quantity;
    newItems[index].totalPrice = quantity * newItems[index].unitPrice;
    
    setFormData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  const handleItemPriceChange = (index: number, price: number) => {
    const newItems = [...formData.items];
    newItems[index].unitPrice = price;
    newItems[index].totalPrice = newItems[index].quantity * price;
    
    setFormData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  const handleItemDescriptionChange = (index: number, description: string) => {
    const newItems = [...formData.items];
    newItems[index].customDescription = description;
    
    setFormData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  const handleRemoveItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    return (subtotal * formData.discountPercentage) / 100;
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    return ((subtotal - discount) * formData.taxPercentage) / 100;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    const tax = calculateTax();
    return subtotal - discount + tax;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.customer) {
      newErrors.customerName = 'Customer selection is required';
    }
    
    if (formData.items.length === 0) {
      newErrors.items = 'At least one service item is required';
    }
    
    if (new Date(formData.dueDate) <= new Date(formData.invoiceDate)) {
      newErrors.dueDate = 'Due date must be after invoice date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const invoiceData = {
        ...formData,
        subtotal: calculateSubtotal(),
        discountAmount: calculateDiscount(),
        taxAmount: calculateTax(),
        totalAmount: calculateTotal(),
        createdAt: new Date().toISOString()
      };
      
      await onSubmit(invoiceData);
    } catch (error) {
      console.error('Error creating invoice:', error);
      // Handle error
    } finally {
      setLoading(false);
    }
  };



  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'REPRODUCTION': 'bg-purple-100 text-purple-800',
      'LABORATORY': 'bg-green-100 text-green-800',
      'DIAGNOSTIC': 'bg-blue-100 text-blue-800',
      'CONSULTATION': 'bg-indigo-100 text-indigo-800',
      'STORAGE': 'bg-yellow-100 text-yellow-800',
      'SETUP': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {mode === 'create' ? 'Create New Invoice' : 'Edit Invoice'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2 text-blue-600" />
              Customer Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <CustomerSelector
                  onSelect={handleCustomerSelect}
                  defaultValue={formData.customer}
                  label="Customer"
                  required
                  placeholder="Search and select customer..."
                  error={errors.customerName || errors.customerEmail || errors.customerPhone}
                />
              </div>

              {/* Additional customer fields if needed */}
              {formData.customer && (
                <div className="md:col-span-2 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Selected Customer Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <span className="ml-2 font-medium">{formData.customer.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Email:</span>
                      <span className="ml-2 font-medium">{formData.customer.email}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Phone:</span>
                      <span className="ml-2 font-medium">{formData.customer.phone}</span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Billing Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                  <textarea
                    value={formData.customerAddress}
                    onChange={(e) => handleInputChange('customerAddress', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Enter billing address"
                  />
                </div>
                {errors.customerPhone && <p className="text-red-500 text-sm mt-1">{errors.customerPhone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax ID
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    value={formData.customerTaxId}
                    onChange={(e) => handleInputChange('customerTaxId', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="SA123456789"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                <textarea
                  value={formData.customerAddress}
                  onChange={(e) => handleInputChange('customerAddress', e.target.value)}
                  rows={3}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter customer address"
                />
              </div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-green-600" />
              Invoice Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Invoice Date *
                </label>
                <input
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => handleInputChange('invoiceDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date *
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => handleInputChange('dueDate', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.dueDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.dueDate && <p className="text-red-500 text-sm mt-1">{errors.dueDate}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="check">Check</option>
                  <option value="credit_card">Credit Card</option>
                </select>
              </div>
            </div>
          </div>

          {/* Service Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2 text-purple-600" />
                Service Items
              </h3>
            </div>
            
            {errors.items && <p className="text-red-500 text-sm">{errors.items}</p>}
            
            {/* Service Selector */}
            <div className="bg-gray-50 p-4 rounded-lg border">
              <ServiceSelector
                onSelect={(service) => {
                  if (service) {
                    // Auto-fill service fields
                    serviceAutoFill.autoFillFields(service, formData);
                    
                    const newItem: InvoiceItem = {
                      id: Date.now().toString(),
                      serviceId: service.id,
                      serviceName: service.name,
                      description: service.description,
                      quantity: 1,
                      unitPrice: service.price,
                      totalPrice: service.price,
                      serviceDetails: {
                        id: service.id,
                        serviceName: service.name,
                        serviceCode: service.code,
                        serviceType: service.category,
                        description: service.description,
                        category: service.category,
                        moduleSource: service.category,
                        isActive: service.status === 'Active',
                        basePrice: service.price,
                        laborCost: service.price * 0.5,
                        materialCost: service.price * 0.2,
                        equipmentCost: service.price * 0.15,
                        overheadCost: service.price * 0.1,
                        profitMargin: 20,
                        estimatedDuration: service.duration,
                        version: '1.0',
                        createdBy: 'System'
                      }
                    };
                    
                    setFormData(prev => ({
                      ...prev,
                      items: [...prev.items, newItem]
                    }));
                  }
                }}
                label="Add Service"
                placeholder="Search and select services to add..."
                showPrice={true}
                showDuration={true}
              />
            </div>
            
            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={item.id} className="bg-gray-50 p-4 rounded-lg border">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900">{item.serviceName}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(item.serviceDetails?.category || '')}`}>
                          {item.serviceDetails?.category || 'SERVICE'}
                        </span>
                        <span className="text-sm text-gray-500 font-mono">
                          {item.serviceDetails?.serviceCode}
                        </span>
                      </div>
                      
                      {item.serviceDetails && (
                        <div className="text-sm text-gray-600 mb-2">
                          <p><strong>Module:</strong> {item.serviceDetails.moduleSource}</p>
                          <p><strong>Duration:</strong> {item.serviceDetails.estimatedDuration} minutes</p>
                          <p><strong>Version:</strong> {item.serviceDetails.version}</p>
                        </div>
                      )}
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Custom Description
                      </label>
                      <textarea
                        value={item.customDescription || ''}
                        onChange={(e) => handleItemDescriptionChange(index, e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Add custom description or notes..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemQuantityChange(index, parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                          value={item.unitPrice}
                          onChange={(e) => handleItemPriceChange(index, parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Total Price (SAR)
                        </label>
                        <input
                          type="text"
                          value={item.totalPrice.toLocaleString()}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-800 font-medium"
                        />
                      </div>
                    </div>
                    
                    {item.serviceDetails && (
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm font-medium text-gray-700 mb-2">Cost Breakdown:</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-gray-600">Labor:</span>
                            <span className="ml-2 font-medium">SAR {item.serviceDetails.laborCost.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Material:</span>
                            <span className="ml-2 font-medium">SAR {item.serviceDetails.materialCost.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Equipment:</span>
                            <span className="ml-2 font-medium">SAR {item.serviceDetails.equipmentCost.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Overhead:</span>
                            <span className="ml-2 font-medium">SAR {item.serviceDetails.overheadCost.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Cost:</span>
                            <span className="font-medium">SAR {(item.serviceDetails.laborCost + item.serviceDetails.materialCost + item.serviceDetails.equipmentCost + item.serviceDetails.overheadCost).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Profit Margin:</span>
                            <span className="font-medium text-green-600">{item.serviceDetails.profitMargin}%</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Calculator className="h-5 w-5 mr-2 text-green-600" />
              Financial Summary
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discount Percentage
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formData.discountPercentage}
                  onChange={(e) => handleInputChange('discountPercentage', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax Percentage
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formData.taxPercentage}
                  onChange={(e) => handleInputChange('taxPercentage', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">SAR {calculateSubtotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount ({formData.discountPercentage}%):</span>
                  <span className="font-medium text-red-600">-SAR {calculateDiscount().toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax ({formData.taxPercentage}%):</span>
                  <span className="font-medium">SAR {calculateTax().toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-lg font-semibold text-gray-900">Total:</span>
                  <span className="text-lg font-bold text-green-600">SAR {calculateTotal().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Additional notes or terms..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {mode === 'create' ? 'Creating...' : 'Updating...'}
                </>
              ) : (
                <>
                  <Package className="h-4 w-4 mr-2" />
                  {mode === 'create' ? 'Create Invoice' : 'Update Invoice'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvoiceForm; 