import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Save, 
  Calendar, 
  FileText, 
  DollarSign,
  Download,
  AlertTriangle,
  Trash2,
  Clock,
  CheckCircle,
  CreditCard,
  Receipt,
  User,
  Building
} from 'lucide-react';

interface Payment {
  id: string;
  paymentNumber?: string;
  poId: string;
  invoiceId?: string;
  amount: number;
  method: 'credit_card' | 'bank_transfer' | 'check' | 'cash' | 'wire_transfer';
  paidDate: string;
  reference?: string;
  status?: 'pending' | 'completed' | 'failed' | 'cancelled';
  description?: string;
  bankDetails?: {
    bankName?: string;
    accountNumber?: string;
    routingNumber?: string;
  };
  approvedBy?: string;
  processedBy?: string;
  notes?: string;
  attachments?: string[];
}

interface PaymentDetailModalProps {
  payment: Payment;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (updatedPayment: Payment) => void;
  onDelete: (paymentId: string) => void;
  onDownload: (paymentId: string) => void;
}

export const PaymentDetailModal: React.FC<PaymentDetailModalProps> = ({
  payment,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDownload
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPayment, setEditedPayment] = useState<Payment>(payment);
  const [activeTab, setActiveTab] = useState<'details' | 'history' | 'attachments'>('details');

  if (!isOpen) return null;

  const handleSave = () => {
    onEdit(editedPayment);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete payment ${payment.paymentNumber || payment.id}? This action cannot be undone.`)) {
      onDelete(payment.id);
      onClose();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'credit_card': return <CreditCard className="h-4 w-4" />;
      case 'bank_transfer': return <Building className="h-4 w-4" />;
      case 'check': return <Receipt className="h-4 w-4" />;
      case 'wire_transfer': return <Building className="h-4 w-4" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Payment Details - {payment.paymentNumber || payment.id}
              </h2>
              <p className="text-sm text-gray-600">
                {isEditing ? 'Edit payment information' : 'View payment details and transaction history'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!isEditing && (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center space-x-1"
                >
                  <Edit className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => onDownload(payment.id)}
                  className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 flex items-center space-x-1"
                >
                  <Download className="h-3 w-3" />
                  <span>Download</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 flex items-center space-x-1"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              </>
            )}
            {isEditing && (
              <>
                <button
                  onClick={handleSave}
                  className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 flex items-center space-x-1"
                >
                  <Save className="h-3 w-3" />
                  <span>Save</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedPayment(payment);
                  }}
                  className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </>
            )}
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Status Banner */}
        <div className="mb-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(payment.status || 'completed')}`}>
                {payment.status || 'completed'}
              </span>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                {getMethodIcon(payment.method)}
                <span className="capitalize">{payment.method.replace('_', ' ')}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">${payment.amount.toFixed(2)}</p>
              <p className="text-sm text-gray-600">Payment Amount</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'details', name: 'Payment Details', icon: FileText },
              { id: 'history', name: 'Transaction History', icon: Clock },
              { id: 'attachments', name: 'Attachments', icon: Receipt }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'details' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedPayment.paymentNumber || ''}
                      onChange={(e) => setEditedPayment({...editedPayment, paymentNumber: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{payment.paymentNumber || payment.id}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Order ID</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedPayment.poId}
                      onChange={(e) => setEditedPayment({...editedPayment, poId: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-sm text-blue-600 font-medium">{payment.poId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  {isEditing ? (
                    <select
                      value={editedPayment.method}
                      onChange={(e) => setEditedPayment({...editedPayment, method: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="credit_card">Credit Card</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="check">Check</option>
                      <option value="cash">Cash</option>
                      <option value="wire_transfer">Wire Transfer</option>
                    </select>
                  ) : (
                    <div className="flex items-center space-x-2">
                      {getMethodIcon(payment.method)}
                      <span className="text-sm text-gray-900 capitalize">{payment.method.replace('_', ' ')}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedPayment.paidDate}
                      onChange={(e) => setEditedPayment({...editedPayment, paidDate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{payment.paidDate}</p>
                  )}
                </div>
              </div>

              {/* Transaction Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Transaction Details</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  {isEditing ? (
                    <input
                      type="number"
                      step="0.01"
                      value={editedPayment.amount}
                      onChange={(e) => setEditedPayment({...editedPayment, amount: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-lg font-semibold text-gray-900">${payment.amount.toFixed(2)}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reference Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedPayment.reference || ''}
                      onChange={(e) => setEditedPayment({...editedPayment, reference: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{payment.reference || 'Not provided'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  {isEditing ? (
                    <select
                      value={editedPayment.status || 'completed'}
                      onChange={(e) => setEditedPayment({...editedPayment, status: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="failed">Failed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  ) : (
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status || 'completed')}`}>
                      {payment.status || 'completed'}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Processed By</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedPayment.processedBy || ''}
                      onChange={(e) => setEditedPayment({...editedPayment, processedBy: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{payment.processedBy || 'Not specified'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Notes Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              {isEditing ? (
                <textarea
                  value={editedPayment.notes || ''}
                  onChange={(e) => setEditedPayment({...editedPayment, notes: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Add any additional notes about this payment..."
                />
              ) : (
                <p className="text-sm text-gray-900">{payment.notes || 'No additional notes'}</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Transaction History</h3>
            <div className="space-y-3">
              {[
                {
                  date: payment.paidDate,
                  action: 'Payment Created',
                  status: 'completed',
                  user: payment.processedBy || 'System',
                  description: `Payment of $${payment.amount.toFixed(2)} created for PO ${payment.poId}`
                },
                {
                  date: payment.paidDate,
                  action: 'Payment Processed',
                  status: 'completed',
                  user: payment.processedBy || 'Finance Team',
                  description: `Payment processed via ${payment.method.replace('_', ' ')}`
                },
                {
                  date: payment.paidDate,
                  action: 'Status Updated',
                  status: payment.status || 'completed',
                  user: 'System',
                  description: `Payment status updated to ${payment.status || 'completed'}`
                }
              ].map((entry, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-900">{entry.action}</h4>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{entry.description}</p>
                    <p className="text-xs text-gray-500 mt-1">by {entry.user}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'attachments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Attachments</h3>
              <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                Add Attachment
              </button>
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Receipt className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No attachments uploaded</p>
              <p className="text-xs text-gray-500 mt-1">Drag and drop files here or click to upload</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 