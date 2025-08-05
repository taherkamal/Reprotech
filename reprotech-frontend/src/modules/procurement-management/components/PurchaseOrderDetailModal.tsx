import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Save, 
  User, 
  Building, 
  Calendar, 
  Package, 
  DollarSign,
  Truck,
  Download,
  AlertTriangle,
  Trash2,
  Clock,
  CheckCircle,
  FileText
} from 'lucide-react';

interface PurchaseOrderItem {
  itemId: string;
  name?: string;
  quantity: number;
}

interface PurchaseOrder {
  id: string;
  requestId?: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseOrderItem[];
  date: string;
  expectedDelivery: string;
  status: 'created' | 'invoiced' | 'paid' | 'stocked';
  totalAmount?: number;
  notes?: string;
  terms?: string;
  approvedBy?: string;
  contactPerson?: string;
  deliveryAddress?: string;
}

interface PurchaseOrderDetailModalProps {
  order: PurchaseOrder;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (order: PurchaseOrder) => void;
  onDelete?: (orderId: string) => void;
  onDownload?: (orderId: string) => void;
  readOnly?: boolean;
}

export const PurchaseOrderDetailModal: React.FC<PurchaseOrderDetailModalProps> = ({
  order,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDownload,
  readOnly = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedOrder, setEditedOrder] = useState<PurchaseOrder>(order);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onEdit?.(editedOrder);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete?.(order.id);
    setShowDeleteDialog(false);
    onClose();
  };

  const handleDownload = () => {
    onDownload?.(order.id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'created': return 'bg-blue-100 text-blue-800';
      case 'invoiced': return 'bg-indigo-100 text-indigo-800';
      case 'paid': return 'bg-purple-100 text-purple-800';
      case 'stocked': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'created': return <Clock className="h-4 w-4" />;
      case 'invoiced': return <FileText className="h-4 w-4" />;
      case 'paid': return <DollarSign className="h-4 w-4" />;
      case 'stocked': return <CheckCircle className="h-4 w-4" />;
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
              Purchase Order Details
            </h2>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
              {getStatusIcon(order.status)}
              <span className="ml-1 capitalize">{order.status}</span>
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
                Purchase Order ID
              </label>
              <p className="text-lg font-semibold text-gray-900">{order.id}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 inline mr-1" />
                Order Date
              </label>
              <p className="text-gray-900">{order.date}</p>
            </div>

            {order.requestId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Request ID
                </label>
                <p className="text-indigo-600 font-medium">{order.requestId}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Truck className="h-4 w-4 inline mr-1" />
                Expected Delivery
              </label>
              {isEditing ? (
                <input
                  type="date"
                  value={editedOrder.expectedDelivery}
                  onChange={(e) => setEditedOrder(prev => ({ ...prev, expectedDelivery: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{order.expectedDelivery}</p>
              )}
            </div>
          </div>

          {/* Supplier Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3">
              <Building className="h-5 w-5 inline mr-2" />
              Supplier Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier Name
                </label>
                <p className="text-gray-900 font-medium">{order.supplierName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier ID
                </label>
                <p className="text-gray-900">{order.supplierId}</p>
              </div>
              {order.contactPerson && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person
                  </label>
                  <p className="text-gray-900">{order.contactPerson}</p>
                </div>
              )}
            </div>
          </div>

          {/* Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Package className="h-4 w-4 inline mr-1" />
              Order Items ({order.items.length})
            </label>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center bg-white p-3 rounded border">
                    <div>
                      <p className="font-medium text-gray-900">{item.name || `Item ${item.itemId}`}</p>
                      <p className="text-sm text-gray-600">ID: {item.itemId}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Total Amount */}
          {order.totalAmount && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-blue-900">
                  <DollarSign className="h-5 w-5 inline mr-1" />
                  Total Order Amount:
                </span>
                <span className="text-xl font-bold text-blue-900">
                  ${order.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Delivery Address */}
          {order.deliveryAddress && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Truck className="h-4 w-4 inline mr-1" />
                Delivery Address
              </label>
              {isEditing ? (
                <textarea
                  value={editedOrder.deliveryAddress || ''}
                  onChange={(e) => setEditedOrder(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{order.deliveryAddress}</p>
              )}
            </div>
          )}

          {/* Terms and Conditions */}
          {order.terms && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="h-4 w-4 inline mr-1" />
                Terms and Conditions
              </label>
              {isEditing ? (
                <textarea
                  value={editedOrder.terms || ''}
                  onChange={(e) => setEditedOrder(prev => ({ ...prev, terms: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{order.terms}</p>
              )}
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              {isEditing ? (
                <textarea
                  value={editedOrder.notes || ''}
                  onChange={(e) => setEditedOrder(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{order.notes}</p>
              )}
            </div>
          )}

          {/* Approval Information */}
          {order.approvedBy && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-2">Approval Information</h4>
              <p className="text-sm text-green-800">Approved by: {order.approvedBy}</p>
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
              <h3 className="text-lg font-semibold text-gray-900">Delete Purchase Order</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this purchase order? This action cannot be undone.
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
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 