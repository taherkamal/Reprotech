import React, { useState, useEffect } from "react";
import { Invoice, Payment } from "../types/procurementTypes";
import { PROCUREMENT_KEYS } from "../constants/procurementKeys";
import { 
  CreditCard, 
  Building, 
  Calendar, 
  DollarSign, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle,
  FileText,
  Banknote,
  ArrowRightLeft,
  Clock,
  Receipt
} from "lucide-react";

interface PaymentFormProps {
  onPaymentCreated?: (payment: Payment) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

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

// localStorage utility functions for Payments
const loadPayments = (): Payment[] => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.payments);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error loading payments:', error);
    return [];
  }
};

const savePayments = (payments: Payment[]): void => {
  try {
    localStorage.setItem(PROCUREMENT_KEYS.payments, JSON.stringify(payments));
  } catch (error) {
    console.error('Error saving payments:', error);
  }
};

const addPayment = (payment: Payment): void => {
  const payments = loadPayments();
  payments.push(payment);
  savePayments(payments);
};

// Update Invoice status to 'paid'
const updateInvoiceStatus = (invoiceId: string, status: string): void => {
  try {
    const invoices = loadInvoices();
    const updatedInvoices = invoices.map(invoice => 
      invoice.id === invoiceId ? { ...invoice, status } : invoice
    );
    localStorage.setItem(PROCUREMENT_KEYS.invoices, JSON.stringify(updatedInvoices));
  } catch (error) {
    console.error('Error updating invoice status:', error);
  }
};

// Update Purchase Order status to 'paid'
const updatePurchaseOrderStatus = (poId: string, status: string): void => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.orders);
    if (raw) {
      const orders = JSON.parse(raw);
      const updatedOrders = orders.map((order: any) => 
        order.id === poId ? { ...order, status } : order
      );
      localStorage.setItem(PROCUREMENT_KEYS.orders, JSON.stringify(updatedOrders));
    }
  } catch (error) {
    console.error('Error updating purchase order status:', error);
  }
};

const PaymentForm: React.FC<PaymentFormProps> = ({ 
  onPaymentCreated, 
  onCancel, 
  isModal = false 
}) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [paymentNumber, setPaymentNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [paidDate, setPaidDate] = useState("");
  const [method, setMethod] = useState<"bank" | "cash" | "transfer">("bank");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    loadData();
    // Set default paid date to today
    setPaidDate(new Date().toISOString().split('T')[0]);
  }, []);

  const loadData = () => {
    try {
      // Load invoices that are "pending" status (ready for payment)
      const allInvoices = loadInvoices();
      const pendingInvoices = allInvoices.filter(inv => inv.status === "pending");
      setInvoices(pendingInvoices);

      // Generate automatic payment number
      const existingPayments = loadPayments();
      const nextNumber = existingPayments.length + 1;
      setPaymentNumber(`PAY-2025-${nextNumber.toString().padStart(4, '0')}`);
    } catch (error) {
      console.error('Error loading data:', error);
      setErrors(['Failed to load data. Please refresh and try again.']);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!selectedInvoiceId) {
      newErrors.push('Please select an invoice');
    }

    if (!paymentNumber.trim()) {
      newErrors.push('Payment number is required');
    }

    if (!amount.trim()) {
      newErrors.push('Payment amount is required');
    } else {
      const paymentAmount = parseFloat(amount);
      if (isNaN(paymentAmount) || paymentAmount <= 0) {
        newErrors.push('Payment amount must be a positive number');
      }
      
      // Check if payment amount doesn't exceed invoice total
      const selectedInvoice = invoices.find(inv => inv.id === selectedInvoiceId);
      if (selectedInvoice && paymentAmount > selectedInvoice.total) {
        newErrors.push('Payment amount cannot exceed invoice total');
      }
    }

    if (!paidDate) {
      newErrors.push('Payment date is required');
    } else {
      const paymentDate = new Date(paidDate);
      const today = new Date();
      if (paymentDate > today) {
        newErrors.push('Payment date cannot be in the future');
      }
    }

    if (!method) {
      newErrors.push('Payment method is required');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors([]);

    try {
      const selectedInvoice = invoices.find(inv => inv.id === selectedInvoiceId);
      if (!selectedInvoice) {
        throw new Error('Selected invoice not found');
      }

      const payment: Payment = {
        id: `PAY-${Date.now()}`,
        poId: selectedInvoice.poId,
        amount: parseFloat(amount),
        paidDate: paidDate,
        method: method,
        paymentNumber: paymentNumber,
        invoiceId: selectedInvoiceId,
        reference: reference.trim(),
        notes: notes.trim(),
        status: "completed"
      };

      // Add payment to localStorage
      addPayment(payment);

      // Update invoice status to 'paid'
      updateInvoiceStatus(selectedInvoiceId, 'paid');

      // Update purchase order status to 'paid'
      updatePurchaseOrderStatus(selectedInvoice.poId, 'paid');

      // Show success message
      setShowSuccess(true);
      
      // Call callback if provided
      if (onPaymentCreated) {
        onPaymentCreated(payment);
      }

      // Reset form
      resetForm();

      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      console.error('Error creating payment:', error);
      setErrors(['Failed to record payment. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedInvoiceId("");
    setAmount("");
    setReference("");
    setNotes("");
    setErrors([]);
    loadData(); // Refresh payment number
  };

  const handleCancel = () => {
    resetForm();
    if (onCancel) {
      onCancel();
    }
  };

  const getSelectedInvoiceDetails = () => {
    return invoices.find(inv => inv.id === selectedInvoiceId);
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'bank':
        return <Building className="h-4 w-4" />;
      case 'cash':
        return <Banknote className="h-4 w-4" />;
      case 'transfer':
        return <ArrowRightLeft className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const containerClasses = isModal 
    ? "bg-white rounded-lg p-6 max-w-3xl mx-auto max-h-[90vh] overflow-y-auto"
    : "bg-white rounded-lg p-6 border border-gray-200 shadow-sm";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-full">
            <CreditCard className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Record Payment</h2>
            <p className="text-sm text-gray-600">Process payment for invoice</p>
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
              <h4 className="text-sm font-medium text-green-800">Payment Recorded Successfully!</h4>
              <p className="text-sm text-green-700">The payment has been recorded and the invoice status has been updated.</p>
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
        {/* Payment Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="h-4 w-4 inline mr-1" />
              Payment Number
            </label>
            <input
              type="text"
              value={paymentNumber}
              onChange={(e) => setPaymentNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="PAY-2025-0001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Payment Date
            </label>
            <input
              type="date"
              value={paidDate}
              onChange={(e) => setPaidDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Invoice Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Receipt className="h-4 w-4 inline mr-1" />
            Select Invoice
          </label>
          <select 
            value={selectedInvoiceId} 
            onChange={(e) => setSelectedInvoiceId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select an invoice to pay...</option>
            {invoices.map(inv => (
              <option key={inv.id} value={inv.id}>
                {inv.invoiceNumber || inv.id} - ${inv.total.toFixed(2)} (Due: {inv.dueDate})
              </option>
            ))}
          </select>
        </div>

        {/* Invoice Details */}
        {getSelectedInvoiceDetails() && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-green-900 mb-2">Invoice Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-green-700">Invoice Number:</span> {getSelectedInvoiceDetails()?.invoiceNumber || getSelectedInvoiceDetails()?.id}
              </div>
              <div>
                <span className="text-green-700">PO ID:</span> {getSelectedInvoiceDetails()?.poId}
              </div>
              <div>
                <span className="text-green-700">Total Amount:</span> ${getSelectedInvoiceDetails()?.total.toFixed(2)}
              </div>
              <div>
                <span className="text-green-700">Due Date:</span> {getSelectedInvoiceDetails()?.dueDate}
              </div>
              <div>
                <span className="text-green-700">Issue Date:</span> {getSelectedInvoiceDetails()?.issueDate}
              </div>
              <div>
                <span className="text-green-700">Status:</span> {getSelectedInvoiceDetails()?.status}
              </div>
            </div>
            {getSelectedInvoiceDetails()?.description && (
              <div className="mt-3 pt-3 border-t border-green-200">
                <span className="text-green-700">Description:</span> {getSelectedInvoiceDetails()?.description}
              </div>
            )}
          </div>
        )}

        {/* Payment Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="h-4 w-4 inline mr-1" />
              Payment Amount
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
            />
            {getSelectedInvoiceDetails() && (
              <p className="text-sm text-gray-500 mt-1">
                Invoice Total: ${getSelectedInvoiceDetails()?.total.toFixed(2)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {getPaymentMethodIcon(method)}
              <span className="ml-1">Payment Method</span>
            </label>
            <select 
              value={method} 
              onChange={(e) => setMethod(e.target.value as Payment["method"])}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="bank">Bank Transfer</option>
              <option value="cash">Cash</option>
              <option value="transfer">Wire Transfer</option>
            </select>
          </div>
        </div>

        {/* Reference */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Reference
          </label>
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Transaction ID, check number, or other reference..."
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Additional notes about this payment..."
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
            disabled={isLoading || !selectedInvoiceId || !amount}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Record Payment</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start">
          <div className="bg-blue-100 p-1 rounded-full mr-3 mt-0.5">
            <Clock className="h-3 w-3 text-blue-600" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-800">Payment Process</h4>
            <p className="text-sm text-blue-700 mt-1">
              Recording a payment will automatically update the invoice status to "Paid" and 
              the purchase order status to "Paid". This completes the financial cycle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm; 