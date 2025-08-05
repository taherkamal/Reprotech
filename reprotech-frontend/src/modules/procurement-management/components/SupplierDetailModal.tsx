import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Save, 
  User, 
  Building, 
  Mail, 
  Phone, 
  MapPin,
  Star,
  DollarSign,
  Package,
  AlertTriangle,
  Trash2,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';

interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  category?: string;
  rating?: number;
  totalOrders?: number;
  totalSpent?: number;
  status?: 'active' | 'inactive' | 'pending';
  paymentTerms?: string;
  deliveryTime?: number;
  notes?: string;
  certifications?: string[];
  lastOrderDate?: string;
}

interface SupplierDetailModalProps {
  supplier: Supplier;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (supplier: Supplier) => void;
  onDelete?: (supplierId: string) => void;
  onStatusChange?: (supplierId: string, status: 'active' | 'inactive' | 'pending') => void;
  readOnly?: boolean;
}

export const SupplierDetailModal: React.FC<SupplierDetailModalProps> = ({
  supplier,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  readOnly = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedSupplier, setEditedSupplier] = useState<Supplier>(supplier);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onEdit?.(editedSupplier);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete?.(supplier.id);
    setShowDeleteDialog(false);
    onClose();
  };

  const handleStatusChange = (newStatus: 'active' | 'inactive' | 'pending') => {
    onStatusChange?.(supplier.id, newStatus);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'inactive': return <XCircle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-semibold text-gray-900">
              Supplier Details
            </h2>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(supplier.status)}`}>
              {getStatusIcon(supplier.status)}
              <span className="ml-1 capitalize">{supplier.status || 'pending'}</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {!readOnly && (
              <>
                <select
                  value={supplier.status || 'pending'}
                  onChange={(e) => handleStatusChange(e.target.value as any)}
                  className="px-3 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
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
                Supplier ID
              </label>
              <p className="text-lg font-semibold text-gray-900">{supplier.id}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building className="h-4 w-4 inline mr-1" />
                Supplier Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedSupplier.name}
                  onChange={(e) => setEditedSupplier(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 font-medium">{supplier.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="h-4 w-4 inline mr-1" />
                Contact Person
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedSupplier.contactPerson || ''}
                  onChange={(e) => setEditedSupplier(prev => ({ ...prev, contactPerson: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{supplier.contactPerson || 'Not provided'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedSupplier.category || ''}
                  onChange={(e) => setEditedSupplier(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{supplier.category || 'Not specified'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="h-4 w-4 inline mr-1" />
                Email
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={editedSupplier.email || ''}
                  onChange={(e) => setEditedSupplier(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{supplier.email || 'Not provided'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="h-4 w-4 inline mr-1" />
                Phone
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedSupplier.phone || ''}
                  onChange={(e) => setEditedSupplier(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{supplier.phone || 'Not provided'}</p>
              )}
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="h-4 w-4 inline mr-1" />
              Address
            </label>
            {isEditing ? (
              <textarea
                value={editedSupplier.address || ''}
                onChange={(e) => setEditedSupplier(prev => ({ ...prev, address: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            ) : (
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{supplier.address || 'Not provided'}</p>
            )}
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-900">Rating</span>
                <div className="flex items-center space-x-1">
                  {renderStars(supplier.rating)}
                  {supplier.rating && (
                    <span className="text-sm font-medium text-blue-900 ml-1">
                      {supplier.rating.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-900">
                  <Package className="h-4 w-4 inline mr-1" />
                  Total Orders
                </span>
                <span className="text-lg font-bold text-green-900">
                  {supplier.totalOrders || 0}
                </span>
              </div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-purple-900">
                  <DollarSign className="h-4 w-4 inline mr-1" />
                  Total Spent
                </span>
                <span className="text-lg font-bold text-purple-900">
                  ${(supplier.totalSpent || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Business Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {supplier.paymentTerms && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Terms
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedSupplier.paymentTerms || ''}
                    onChange={(e) => setEditedSupplier(prev => ({ ...prev, paymentTerms: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{supplier.paymentTerms}</p>
                )}
              </div>
            )}

            {supplier.deliveryTime && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Delivery Time
                </label>
                <p className="text-gray-900">{supplier.deliveryTime} days</p>
              </div>
            )}

            {supplier.lastOrderDate && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Order Date
                </label>
                <p className="text-gray-900">{supplier.lastOrderDate}</p>
              </div>
            )}
          </div>

          {/* Certifications */}
          {supplier.certifications && supplier.certifications.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Certifications
              </label>
              <div className="flex flex-wrap gap-2">
                {supplier.certifications.map((cert, index) => (
                  <span
                    key={index}
                    className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full"
                  >
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {supplier.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              {isEditing ? (
                <textarea
                  value={editedSupplier.notes || ''}
                  onChange={(e) => setEditedSupplier(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{supplier.notes}</p>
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
              <h3 className="text-lg font-semibold text-gray-900">Delete Supplier</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this supplier? This action cannot be undone.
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
                Delete Supplier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 