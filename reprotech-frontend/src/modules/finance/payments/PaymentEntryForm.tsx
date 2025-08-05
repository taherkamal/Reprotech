import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  CreditCard, 
  DollarSign, 
  Calendar,
  FileText,
  Building2,
  Receipt,
  CheckCircle,
  AlertCircle,
  Users,
  Hash
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  PaymentMethod,
  Invoice,
  Customer
} from '../types';

interface Payment {
  id: string;
  customerId: string;
  customerName: string;
  invoiceId?: string;
  invoiceNumber?: string;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  reference: string;
  notes: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdBy: string;
  createdAt: Date;
}

interface PaymentEntryFormProps {
  payment?: Payment;
  isOpen: boolean;
  onClose: () => void;
  onSave: (payment: Payment) => void;
  customers: Customer[];
  invoices: Invoice[];
}

export const PaymentEntryForm: React.FC<PaymentEntryFormProps> = ({
  payment,
  isOpen,
  onClose,
  onSave,
  customers,
  invoices
}) => {
  const [formData, setFormData] = useState<Partial<Payment>>({
    customerId: '',
    customerName: '',
    invoiceId: '',
    invoiceNumber: '',
    amount: 0,
    paymentDate: new Date(),
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    reference: '',
    notes: '',
    status: 'PENDING',
    createdBy: 'Current User',
    createdAt: new Date()
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [customerInvoices, setCustomerInvoices] = useState<Invoice[]>([]);

  // Initialize form data
  useEffect(() => {
    if (payment) {
      setFormData(payment);
    } else {
      // Reset form for new payment
      setFormData({
        customerId: '',
        customerName: '',
        invoiceId: '',
        invoiceNumber: '',
        amount: 0,
        paymentDate: new Date(),
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        reference: '',
        notes: '',
        status: 'PENDING',
        createdBy: 'Current User',
        createdAt: new Date()
      });
    }
  }, [payment]);

  // Filter invoices by selected customer
  useEffect(() => {
    if (formData.customerId) {
      const filtered = invoices.filter(invoice => 
        invoice.customerId === formData.customerId && 
        invoice.status !== 'PAID'
      );
      setCustomerInvoices(filtered);
    } else {
      setCustomerInvoices([]);
    }
  }, [formData.customerId, invoices]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerId) {
      newErrors.customerId = 'Customer is required';
    }
    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.paymentDate) {
      newErrors.paymentDate = 'Payment date is required';
    }
    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Payment method is required';
    }
    if (!formData.reference.trim()) {
      newErrors.reference = 'Reference is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const paymentData: Payment = {
        ...formData,
        id: payment?.id || Date.now().toString(),
        paymentDate: new Date(formData.paymentDate!),
        createdAt: payment?.createdAt || new Date()
      } as Payment;
      
      onSave(paymentData);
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
        customerName: customer.customerName,
        invoiceId: '', // Reset invoice selection
        invoiceNumber: '',
        amount: 0 // Reset amount
      }));
      setErrors(prev => ({ ...prev, customerId: '' }));
    }
  };

  // Handle invoice selection
  const handleInvoiceChange = (invoiceId: string) => {
    const invoice = customerInvoices.find(inv => inv.id === invoiceId);
    if (invoice) {
      setFormData(prev => ({
        ...prev,
        invoiceId,
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.totalAmount // Pre-fill with invoice amount
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        invoiceId: '',
        invoiceNumber: '',
        amount: 0
      }));
    }
  };

  // Get selected invoice details
  const selectedInvoice = customerInvoices.find(inv => inv.id === formData.invoiceId);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {payment ? 'Edit Payment' : 'Record New Payment'}
              </h2>
              <p className="text-sm text-gray-600">
                {payment ? 'Update payment details' : 'Record a customer payment'}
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
          {/* Customer Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    {customer.customerName}
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="text-sm text-red-600 mt-1">{errors.customerId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Invoice (Optional)
              </label>
              <select
                value={formData.invoiceId}
                onChange={(e) => handleInvoiceChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={!formData.customerId}
              >
                <option value="">Select invoice (optional)...</option>
                {customerInvoices.map(invoice => (
                  <option key={invoice.id} value={invoice.id}>
                    {invoice.invoiceNumber} - SAR {invoice.totalAmount.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Invoice Details */}
          {selectedInvoice && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">Invoice Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-blue-700">Invoice Number</p>
                  <p className="font-medium text-blue-900">{selectedInvoice.invoiceNumber}</p>
                </div>
                <div>
                  <p className="text-blue-700">Due Date</p>
                  <p className="font-medium text-blue-900">
                    {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-blue-700">Amount Due</p>
                  <p className="font-medium text-blue-900">
                    SAR {selectedInvoice.totalAmount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Payment Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Amount (SAR) *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.amount ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  required
                />
              </div>
              {errors.amount && (
                <p className="text-sm text-red-600 mt-1">{errors.amount}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="date"
                  value={formData.paymentDate ? new Date(formData.paymentDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, paymentDate: new Date(e.target.value) }))}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.paymentDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
              </div>
              {errors.paymentDate && (
                <p className="text-sm text-red-600 mt-1">{errors.paymentDate}</p>
              )}
            </div>
          </div>

          {/* Payment Method and Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method *
              </label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData(prev => ({ ...prev, paymentMethod: e.target.value as PaymentMethod }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.paymentMethod ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                {Object.values(PaymentMethod).map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
              {errors.paymentMethod && (
                <p className="text-sm text-red-600 mt-1">{errors.paymentMethod}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reference Number *
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.reference}
                  onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.reference ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="TXN-20250120-001"
                  required
                />
              </div>
              {errors.reference && (
                <p className="text-sm text-red-600 mt-1">{errors.reference}</p>
              )}
            </div>
          </div>

          {/* Status (for editing) */}
          {payment && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'PENDING' | 'COMPLETED' | 'FAILED' }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          )}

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
              placeholder="Additional payment notes or comments..."
            />
          </div>

          {/* Payment Method Specific Fields */}
          {formData.paymentMethod === PaymentMethod.BANK_TRANSFER && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Bank Transfer Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Al Rajhi Bank"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Account number"
                  />
                </div>
              </div>
            </div>
          )}

          {formData.paymentMethod === PaymentMethod.CHECK && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Check Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check Number
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Check number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Issuing bank"
                  />
                </div>
              </div>
            </div>
          )}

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
              {payment ? 'Update' : 'Record'} Payment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentEntryForm; 