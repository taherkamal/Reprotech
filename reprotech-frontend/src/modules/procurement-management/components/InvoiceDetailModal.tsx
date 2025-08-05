import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Save, 
  User, 
  Building, 
  Calendar, 
  FileText, 
  Package, 
  DollarSign,
  Download,
  AlertTriangle,
  Trash2,
  Clock,
  CheckCircle,
  Receipt
} from 'lucide-react';

interface Invoice {
  id: string;
  invoiceNumber?: string;
  poId: string;
  supplierName?: string;
  total: number;
  subtotal?: number;
  tax?: number;
  discount?: number;
  issueDate?: string;
  dueDate: string;
  status?: 'pending' | 'paid' | 'overdue';
  paymentTerms?: string;
  notes?: string;
  billToAddress?: string;
  items?: InvoiceItem[];
}

interface InvoiceItem {
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  description?: string;
}

interface InvoiceDetailModalProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (invoice: Invoice) => void;
  onDelete?: (invoiceId: string) => void;
  onDownload?: (invoiceId: string) => void;
  readOnly?: boolean;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDownload,
  readOnly = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedInvoice, setEditedInvoice] = useState<Invoice>(invoice);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onEdit?.(editedInvoice);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete?.(invoice.id);
    setShowDeleteDialog(false);
    onClose();
  };

  const handleDownload = () => {
    onDownload?.(invoice.id);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-semibold text-gray-900">
              Invoice Details
            </h2>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
              {getStatusIcon(invoice.status)}
              <span className="ml-1 capitalize">{invoice.status || 'pending'}</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="bg-green-600 text-white px-3 py-1.5 rounded text-sm hover:bg-green-700 flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>
            {!readOnly && (
              <>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700 flex items-center space-x-1"
                >
                  <Edit className="h-4 w-4" />
                  <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                </button>
                <button
                  onClick={() => setShowDeleteDialog(true)}
                  className="bg-red-600 text-white px-3 py-1.5 rounded text-sm hover:bg-red-700 flex items-center space-x-1"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Receipt className="h-4 w-4 inline mr-1" />
                Invoice Number
              </label>
              <p className="text-lg font-semibold text-gray-900">{invoice.invoiceNumber || invoice.id}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Order ID
              </label>
              <p className="text-indigo-600 font-medium">{invoice.poId}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 inline mr-1" />
                Issue Date
              </label>
              <p className="text-gray-900">{invoice.issueDate || '-'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 inline mr-1" />
                Due Date
              </label>
              {isEditing ? (
                <input
                  type="date"
                  value={editedInvoice.dueDate}
                  onChange={(e) => setEditedInvoice(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{invoice.dueDate}</p>
              )}
            </div>

            {invoice.supplierName && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Building className="h-4 w-4 inline mr-1" />
                  Supplier
                </label>
                <p className="text-gray-900 font-medium">{invoice.supplierName}</p>
              </div>
            )}

            {invoice.paymentTerms && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Terms
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedInvoice.paymentTerms || ''}
                    onChange={(e) => setEditedInvoice(prev => ({ ...prev, paymentTerms: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{invoice.paymentTerms}</p>
                )}
              </div>
            )}
          </div>

          {/* Bill To Address */}
          {invoice.billToAddress && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bill To Address
              </label>
              {isEditing ? (
                <textarea
                  value={editedInvoice.billToAddress || ''}
                  onChange={(e) => setEditedInvoice(prev => ({ ...prev, billToAddress: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{invoice.billToAddress}</p>
              )}
            </div>
          )}

          {/* Invoice Items */}
          {invoice.items && invoice.items.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Package className="h-4 w-4 inline mr-1" />
                Invoice Items ({invoice.items.length})
              </label>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-3">
                  {invoice.items.map((item, index) => (
                    <div key={index} className="bg-white p-3 rounded border">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="md:col-span-2">
                          <p className="font-medium text-gray-900">{item.itemName}</p>
                          <p className="text-sm text-gray-600">ID: {item.itemId}</p>
                          {item.description && (
                            <p className="text-xs text-gray-500">{item.description}</p>
                          )}
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Quantity</p>
                          <p className="font-medium text-gray-900">{item.quantity}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Unit Price</p>
                          <p className="font-medium text-gray-900">${item.unitPrice.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Total</p>
                          <p className="font-bold text-gray-900">${item.totalPrice.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Financial Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-900 mb-3">Financial Summary</h3>
            <div className="space-y-2">
              {invoice.subtotal && (
                <div className="flex justify-between">
                  <span className="text-blue-800">Subtotal:</span>
                  <span className="font-medium text-blue-900">${invoice.subtotal.toFixed(2)}</span>
                </div>
              )}
              {invoice.discount && (
                <div className="flex justify-between">
                  <span className="text-blue-800">Discount:</span>
                  <span className="font-medium text-blue-900">-${invoice.discount.toFixed(2)}</span>
                </div>
              )}
              {invoice.tax && (
                <div className="flex justify-between">
                  <span className="text-blue-800">Tax:</span>
                  <span className="font-medium text-blue-900">${invoice.tax.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-blue-300 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium text-blue-900">
                    <DollarSign className="h-5 w-5 inline mr-1" />
                    Total Amount:
                  </span>
                  <span className="text-xl font-bold text-blue-900">
                    ${invoice.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="h-4 w-4 inline mr-1" />
                Notes
              </label>
              {isEditing ? (
                <textarea
                  value={editedInvoice.notes || ''}
                  onChange={(e) => setEditedInvoice(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{invoice.notes}</p>
              )}
            </div>
          )}

          {/* Edit Actions */}
          {isEditing && (
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Delete Invoice</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this invoice? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteDialog(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Delete Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 