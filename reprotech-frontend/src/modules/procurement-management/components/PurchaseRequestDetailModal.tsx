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
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Trash2
} from 'lucide-react';

interface PurchaseRequestItem {
  itemId: string;
  name?: string;
  quantity: number;
}

interface PurchaseRequest {
  id: string;
  requester: string;
  department: string;
  date: string;
  items: PurchaseRequestItem[];
  status: 'pending' | 'approved' | 'rejected';
  justification?: string;
  priority?: string;
  budgetCode?: string;
  totalCost?: number;
  createdAt?: string;
  approvedBy?: string;
  approvalDate?: string;
  rejectionReason?: string;
}

interface PurchaseRequestDetailModalProps {
  request: PurchaseRequest;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (request: PurchaseRequest) => void;
  onDelete?: (requestId: string) => void;
  onApprove?: (requestId: string, comments?: string) => void;
  onReject?: (requestId: string, reason: string) => void;
  readOnly?: boolean;
}

export const PurchaseRequestDetailModal: React.FC<PurchaseRequestDetailModalProps> = ({
  request,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  readOnly = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedRequest, setEditedRequest] = useState<PurchaseRequest>(request);
  const [approvalComments, setApprovalComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onEdit?.(editedRequest);
    setIsEditing(false);
  };

  const handleApprove = () => {
    onApprove?.(request.id, approvalComments);
    setShowApprovalDialog(false);
    setApprovalComments('');
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    onReject?.(request.id, rejectionReason);
    setShowRejectionDialog(false);
    setRejectionReason('');
  };

  const handleDelete = () => {
    onDelete?.(request.id);
    setShowDeleteDialog(false);
    onClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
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
              Purchase Request Details
            </h2>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
              {getStatusIcon(request.status)}
              <span className="ml-1 capitalize">{request.status}</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {!readOnly && request.status === 'pending' && (
              <>
                <button
                  onClick={() => setShowApprovalDialog(true)}
                  className="bg-green-600 text-white px-3 py-1.5 rounded text-sm hover:bg-green-700 flex items-center space-x-1"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => setShowRejectionDialog(true)}
                  className="bg-red-600 text-white px-3 py-1.5 rounded text-sm hover:bg-red-700 flex items-center space-x-1"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Reject</span>
                </button>
              </>
            )}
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
                <User className="h-4 w-4 inline mr-1" />
                Request ID
              </label>
              <p className="text-lg font-semibold text-gray-900">{request.id}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 inline mr-1" />
                Request Date
              </label>
              <p className="text-gray-900">{request.date}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="h-4 w-4 inline mr-1" />
                Requester
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedRequest.requester}
                  onChange={(e) => setEditedRequest(prev => ({ ...prev, requester: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{request.requester}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building className="h-4 w-4 inline mr-1" />
                Department
              </label>
              {isEditing ? (
                <select
                  value={editedRequest.department}
                  onChange={(e) => setEditedRequest(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Laboratory">Laboratory</option>
                  <option value="Research">Research</option>
                  <option value="Clinical">Clinical</option>
                  <option value="Administration">Administration</option>
                  <option value="Field Operations">Field Operations</option>
                </select>
              ) : (
                <p className="text-gray-900">{request.department}</p>
              )}
            </div>

            {request.priority && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  request.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                  request.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {request.priority}
                </span>
              </div>
            )}

            {request.budgetCode && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Budget Code
                </label>
                <p className="text-gray-900">{request.budgetCode}</p>
              </div>
            )}
          </div>

          {/* Justification */}
          {request.justification && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="h-4 w-4 inline mr-1" />
                Justification
              </label>
              {isEditing ? (
                <textarea
                  value={editedRequest.justification || ''}
                  onChange={(e) => setEditedRequest(prev => ({ ...prev, justification: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{request.justification}</p>
              )}
            </div>
          )}

          {/* Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Package className="h-4 w-4 inline mr-1" />
              Requested Items ({request.items.length})
            </label>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-3">
                {request.items.map((item, index) => (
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

          {/* Total Cost */}
          {request.totalCost && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-blue-900">
                  <DollarSign className="h-5 w-5 inline mr-1" />
                  Total Estimated Cost:
                </span>
                <span className="text-xl font-bold text-blue-900">
                  ${request.totalCost.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Approval/Rejection Information */}
          {request.status === 'approved' && request.approvedBy && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-2">Approval Information</h4>
              <p className="text-sm text-green-800">Approved by: {request.approvedBy}</p>
              {request.approvalDate && (
                <p className="text-sm text-green-800">Date: {request.approvalDate}</p>
              )}
            </div>
          )}

          {request.status === 'rejected' && request.rejectionReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-medium text-red-900 mb-2">Rejection Information</h4>
              <p className="text-sm text-red-800">{request.rejectionReason}</p>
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

      {/* Approval Dialog */}
      {showApprovalDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Approve Request</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comments (Optional)
              </label>
              <textarea
                value={approvalComments}
                onChange={(e) => setApprovalComments(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Add any comments about the approval..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowApprovalDialog(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Approve Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Dialog */}
      {showRejectionDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Request</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Rejection *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Please provide a reason for rejecting this request..."
                required
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowRejectionDialog(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Reject Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Delete Request</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this purchase request? This action cannot be undone.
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
                Delete Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 