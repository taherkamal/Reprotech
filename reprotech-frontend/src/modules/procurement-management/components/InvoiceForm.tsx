import React, { useState, useEffect } from "react";
import { PurchaseOrder, Invoice } from "../types/procurementTypes";
import { PROCUREMENT_KEYS } from "../constants/procurementKeys";
import { 
  Receipt, 
  Building, 
  Calendar, 
  DollarSign, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle,
  FileText,
  Package,
  Upload,
  Clock
} from "lucide-react";

interface InvoiceFormProps {
  onInvoiceCreated?: (invoice: Invoice) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

// localStorage utility functions for Purchase Orders
const loadPurchaseOrders = (): PurchaseOrder[] => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.orders);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error loading purchase orders:', error);
    return [];
  }
};

// localStorage utility functions for Invoices
const loadInvoices = (): Invoice[] => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.invoices);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error loading invoices:', error);
    return [];
  }
};

const saveInvoices = (invoices: Invoice[]): void => {
  try {
    localStorage.setItem(PROCUREMENT_KEYS.invoices, JSON.stringify(invoices));
  } catch (error) {
    console.error('Error saving invoices:', error);
  }
};

const addInvoice = (invoice: Invoice): void => {
  const invoices = loadInvoices();
  invoices.push(invoice);
  saveInvoices(invoices);
};

// Update Purchase Order status to 'invoiced'
const updatePurchaseOrderStatus = (poId: string, status: string): void => {
  try {
    const orders = loadPurchaseOrders();
    const updatedOrders = orders.map(order => 
      order.id === poId ? { ...order, status } : order
    );
    localStorage.setItem(PROCUREMENT_KEYS.orders, JSON.stringify(updatedOrders));
  } catch (error) {
    console.error('Error updating purchase order status:', error);
  }
};

const InvoiceForm: React.FC<InvoiceFormProps> = ({ 
  onInvoiceCreated, 
  onCancel, 
  isModal = false 
}) => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [total, setTotal] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [taxAmount, setTaxAmount] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    loadData();
    // Set default due date to 30 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 30);
    setDueDate(defaultDate.toISOString().split('T')[0]);
  }, []);

  const loadData = () => {
    try {
      // Load purchase orders that are "created" status (ready for invoicing)
      const allOrders = loadPurchaseOrders();
      const createdOrders = allOrders.filter(po => po.status === "created");
      setOrders(createdOrders);

      // Generate automatic invoice number
      const existingInvoices = loadInvoices();
      const nextNumber = existingInvoices.length + 1;
      setInvoiceNumber(`INV-2025-${nextNumber.toString().padStart(4, '0')}`);
    } catch (error) {
      console.error('Error loading data:', error);
      setErrors(['Failed to load data. Please refresh and try again.']);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!selectedOrderId) {
      newErrors.push('Please select a purchase order');
    }

    if (!invoiceNumber.trim()) {
      newErrors.push('Invoice number is required');
    }

    if (!total.trim()) {
      newErrors.push('Total amount is required');
    } else {
      const totalAmount = parseFloat(total);
      if (isNaN(totalAmount) || totalAmount <= 0) {
        newErrors.push('Total amount must be a positive number');
      }
    }

    if (!dueDate) {
      newErrors.push('Due date is required');
    } else {
      const dueDateObj = new Date(dueDate);
      const today = new Date();
      if (dueDateObj <= today) {
        newErrors.push('Due date must be in the future');
      }
    }

    if (taxAmount && (isNaN(parseFloat(taxAmount)) || parseFloat(taxAmount) < 0)) {
      newErrors.push('Tax amount must be a valid positive number');
    }

    if (discountAmount && (isNaN(parseFloat(discountAmount)) || parseFloat(discountAmount) < 0)) {
      newErrors.push('Discount amount must be a valid positive number');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors([]);

    try {
      const selectedOrder = orders.find(o => o.id === selectedOrderId);
      if (!selectedOrder) {
        throw new Error('Selected order not found');
      }

      const invoice: Invoice = {
        id: `INV-${Date.now()}`,
        poId: selectedOrderId,
        fileUrl: "", // Placeholder for future upload functionality
        total: parseFloat(total),
        dueDate: dueDate,
        invoiceNumber: invoiceNumber,
        description: description.trim(),
        taxAmount: taxAmount ? parseFloat(taxAmount) : undefined,
        discountAmount: discountAmount ? parseFloat(discountAmount) : undefined,
        issueDate: new Date().toISOString().split('T')[0],
        status: "pending"
      };

      // Add invoice to localStorage
      addInvoice(invoice);

      // Update purchase order status to 'invoiced'
      updatePurchaseOrderStatus(selectedOrderId, 'invoiced');

      // Show success message
      setShowSuccess(true);
      
      // Call callback if provided
      if (onInvoiceCreated) {
        onInvoiceCreated(invoice);
      }

      // Reset form
      resetForm();

      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      console.error('Error creating invoice:', error);
      setErrors(['Failed to create invoice. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedOrderId("");
    setTotal("");
    setDescription("");
    setTaxAmount("");
    setDiscountAmount("");
    setErrors([]);
    loadData(); // Refresh invoice number
  };

  const handleCancel = () => {
    resetForm();
    if (onCancel) {
      onCancel();
    }
  };

  const getSelectedOrderDetails = () => {
    return orders.find(o => o.id === selectedOrderId);
  };

  const calculateNetAmount = () => {
    const totalAmount = parseFloat(total) || 0;
    const tax = parseFloat(taxAmount) || 0;
    const discount = parseFloat(discountAmount) || 0;
    return totalAmount + tax - discount;
  };

  const containerClasses = isModal 
    ? "bg-white rounded-lg p-6 max-w-3xl mx-auto max-h-[90vh] overflow-y-auto"
    : "bg-white rounded-lg p-6 border border-gray-200 shadow-sm";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-green-100 p-2 rounded-full">
            <Receipt className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Create Invoice</h2>
            <p className="text-sm text-gray-600">Generate invoice from purchase order</p>
          </div>
        </div>
        {isModal && onCancel && (
          <button 
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
            <div>
              <h4 className="text-sm font-medium text-green-800">Invoice Created Successfully!</h4>
              <p className="text-sm text-green-700">The invoice has been created and the purchase order status has been updated.</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-red-800">Please fix the following errors:</h4>
              <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="space-y-6">
        {/* Invoice Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="h-4 w-4 inline mr-1" />
              Invoice Number
            </label>
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="INV-2025-0001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Purchase Order Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Package className="h-4 w-4 inline mr-1" />
            Select Purchase Order
          </label>
          <select 
            value={selectedOrderId} 
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select a purchase order...</option>
            {orders.map(po => (
              <option key={po.id} value={po.id}>
                {po.id} - {po.supplierName} ({po.items.length} items)
              </option>
            ))}
          </select>
        </div>

        {/* Purchase Order Details */}
        {getSelectedOrderDetails() && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Purchase Order Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">PO ID:</span> {getSelectedOrderDetails()?.id}
              </div>
              <div>
                <span className="text-blue-700">Supplier:</span> {getSelectedOrderDetails()?.supplierName}
              </div>
              <div>
                <span className="text-blue-700">Date:</span> {getSelectedOrderDetails()?.date}
              </div>
              <div>
                <span className="text-blue-700">Expected Delivery:</span> {getSelectedOrderDetails()?.expectedDelivery}
              </div>
            </div>
            
            <div className="mt-3 pt-3 border-t border-blue-200">
              <h5 className="text-sm font-medium text-blue-900 mb-2">Items</h5>
              <div className="space-y-1">
                {getSelectedOrderDetails()?.items.map((item, index) => (
                  <div key={index} className="text-sm text-blue-700">
                    {item.name} - Qty: {item.quantity}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Financial Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="h-4 w-4 inline mr-1" />
              Total Amount
            </label>
            <input
              type="number"
              step="0.01"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tax Amount (Optional)
            </label>
            <input
              type="number"
              step="0.01"
              value={taxAmount}
              onChange={(e) => setTaxAmount(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount Amount (Optional)
            </label>
            <input
              type="number"
              step="0.01"
              value={discountAmount}
              onChange={(e) => setDiscountAmount(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Net Amount
            </label>
            <div className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-lg font-semibold text-gray-900">
              ${calculateNetAmount().toFixed(2)}
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            placeholder="Additional notes or description for this invoice..."
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={isLoading || !selectedOrderId || !total}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Create Invoice</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start">
          <div className="bg-green-100 p-1 rounded-full mr-3 mt-0.5">
            <Clock className="h-3 w-3 text-green-600" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-green-800">Invoice Process</h4>
            <p className="text-sm text-green-700 mt-1">
              Creating an invoice will automatically update the purchase order status to "Invoiced". 
              The invoice will be ready for payment processing and financial tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm; 