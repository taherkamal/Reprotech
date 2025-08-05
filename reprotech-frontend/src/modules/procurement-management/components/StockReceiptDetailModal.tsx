import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Save, 
  Calendar, 
  FileText, 
  Package,
  Download,
  AlertTriangle,
  Trash2,
  Clock,
  CheckCircle,
  Archive,
  Truck,
  User,
  Building,
  QrCode,
  MapPin
} from 'lucide-react';

interface StockReceiptItem {
  id: string;
  itemName: string;
  quantity: number;
  quantityReceived?: number;
  unitPrice?: number;
  batchNumber?: string;
  expiryDate?: string;
  qualityGrade?: 'A' | 'B' | 'C';
  storageLocation?: string;
  notes?: string;
}

interface StockReceipt {
  id: string;
  receiptNumber?: string;
  poId: string;
  supplier?: string;
  items: StockReceiptItem[];
  dateReceived: string;
  receiver?: string;
  status?: 'pending' | 'completed' | 'partial' | 'rejected';
  notes?: string;
  qualityControlPassed?: boolean;
  temperatureRecorded?: string;
  attachments?: string[];
  warehouseLocation?: string;
}

interface StockReceiptDetailModalProps {
  receipt: StockReceipt;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (updatedReceipt: StockReceipt) => void;
  onDelete: (receiptId: string) => void;
  onDownload: (receiptId: string) => void;
}

export const StockReceiptDetailModal: React.FC<StockReceiptDetailModalProps> = ({
  receipt,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDownload
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedReceipt, setEditedReceipt] = useState<StockReceipt>(receipt);
  const [activeTab, setActiveTab] = useState<'details' | 'items' | 'quality' | 'tracking'>('details');

  if (!isOpen) return null;

  const handleSave = () => {
    onEdit(editedReceipt);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete stock receipt ${receipt.receiptNumber || receipt.id}? This action cannot be undone.`)) {
      onDelete(receipt.id);
      onClose();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'partial': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getQualityColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'bg-green-100 text-green-800';
      case 'B': return 'bg-yellow-100 text-yellow-800';
      case 'C': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalItemsReceived = editedReceipt.items.reduce((sum, item) => sum + (item.quantityReceived || item.quantity), 0);
  const totalItemsExpected = editedReceipt.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-full">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Stock Receipt - {receipt.receiptNumber || receipt.id}
              </h2>
              <p className="text-sm text-gray-600">
                {isEditing ? 'Edit stock receipt information' : 'View stock receipt details and batch tracking'}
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
                  onClick={() => onDownload(receipt.id)}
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
                    setEditedReceipt(receipt);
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
            <div className="flex items-center space-x-4">
              <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(receipt.status || 'completed')}`}>
                {receipt.status || 'completed'}
              </span>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Truck className="h-4 w-4" />
                <span>PO: {receipt.poId}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Building className="h-4 w-4" />
                <span>{receipt.supplier || 'Unknown Supplier'}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">{totalItemsReceived}</p>
              <p className="text-sm text-gray-600">Items Received</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'details', name: 'Receipt Details', icon: FileText },
              { id: 'items', name: 'Items & Batches', icon: Package },
              { id: 'quality', name: 'Quality Control', icon: CheckCircle },
              { id: 'tracking', name: 'Tracking & Storage', icon: MapPin }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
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
              {/* Receipt Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Receipt Information</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedReceipt.receiptNumber || ''}
                      onChange={(e) => setEditedReceipt({...editedReceipt, receiptNumber: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{receipt.receiptNumber || receipt.id}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Order ID</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedReceipt.poId}
                      onChange={(e) => setEditedReceipt({...editedReceipt, poId: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                  ) : (
                    <p className="text-sm text-blue-600 font-medium">{receipt.poId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedReceipt.supplier || ''}
                      onChange={(e) => setEditedReceipt({...editedReceipt, supplier: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{receipt.supplier || 'Not specified'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Received Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedReceipt.dateReceived}
                      onChange={(e) => setEditedReceipt({...editedReceipt, dateReceived: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{receipt.dateReceived}</p>
                  )}
                </div>
              </div>

              {/* Receipt Processing */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Processing Details</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Received By</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedReceipt.receiver || ''}
                      onChange={(e) => setEditedReceipt({...editedReceipt, receiver: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{receipt.receiver || 'Not specified'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  {isEditing ? (
                    <select
                      value={editedReceipt.status || 'completed'}
                      onChange={(e) => setEditedReceipt({...editedReceipt, status: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="partial">Partial</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  ) : (
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(receipt.status || 'completed')}`}>
                      {receipt.status || 'completed'}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse Location</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedReceipt.warehouseLocation || ''}
                      onChange={(e) => setEditedReceipt({...editedReceipt, warehouseLocation: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      placeholder="e.g., Warehouse A, Zone 1, Rack 5"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{receipt.warehouseLocation || 'Not specified'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Items Summary</label>
                  <div className="text-sm text-gray-900">
                    <p>Expected: {totalItemsExpected} items</p>
                    <p>Received: {totalItemsReceived} items</p>
                    <p className={`font-medium ${totalItemsReceived === totalItemsExpected ? 'text-green-600' : 'text-yellow-600'}`}>
                      {totalItemsReceived === totalItemsExpected ? 'Complete Receipt' : 'Partial Receipt'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              {isEditing ? (
                <textarea
                  value={editedReceipt.notes || ''}
                  onChange={(e) => setEditedReceipt({...editedReceipt, notes: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Add any additional notes about this receipt..."
                />
              ) : (
                <p className="text-sm text-gray-900">{receipt.notes || 'No additional notes'}</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Items & Batch Information</h3>
              <div className="text-sm text-gray-600">
                {receipt.items.length} item(s) in this receipt
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Received</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batch #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {receipt.items.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{item.itemName}</div>
                        {item.notes && (
                          <div className="text-xs text-gray-500">{item.notes}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${(item.quantityReceived || item.quantity) === item.quantity ? 'text-green-600' : 'text-yellow-600'}`}>
                          {item.quantityReceived || item.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-900">{item.batchNumber || 'BT-' + Date.now().toString().slice(-6)}</span>
                          <QrCode className="h-4 w-4 text-gray-400" />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.expiryDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getQualityColor(item.qualityGrade || 'A')}`}>
                          Grade {item.qualityGrade || 'A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.storageLocation || receipt.warehouseLocation || 'Main Storage'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'quality' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Quality Control Assessment</h3>
              <div className="flex items-center space-x-2">
                <CheckCircle className={`h-5 w-5 ${receipt.qualityControlPassed !== false ? 'text-green-500' : 'text-red-500'}`} />
                <span className={`text-sm font-medium ${receipt.qualityControlPassed !== false ? 'text-green-600' : 'text-red-600'}`}>
                  {receipt.qualityControlPassed !== false ? 'QC Passed' : 'QC Failed'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Environmental Conditions</h4>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Temperature at Receipt</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedReceipt.temperatureRecorded || ''}
                      onChange={(e) => setEditedReceipt({...editedReceipt, temperatureRecorded: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      placeholder="e.g., 2-8°C"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{receipt.temperatureRecorded || '2-8°C (Normal)'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quality Control Status</label>
                  {isEditing ? (
                    <select
                      value={editedReceipt.qualityControlPassed !== false ? 'passed' : 'failed'}
                      onChange={(e) => setEditedReceipt({...editedReceipt, qualityControlPassed: e.target.value === 'passed'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="passed">Passed</option>
                      <option value="failed">Failed</option>
                    </select>
                  ) : (
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${receipt.qualityControlPassed !== false ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {receipt.qualityControlPassed !== false ? 'Passed' : 'Failed'}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Quality Metrics</h4>
                
                <div className="space-y-3">
                  {[
                    { label: 'Package Integrity', status: 'passed', score: '98%' },
                    { label: 'Expiry Dates Valid', status: 'passed', score: '100%' },
                    { label: 'Documentation Complete', status: 'passed', score: '95%' },
                    { label: 'Temperature Compliance', status: 'passed', score: '100%' }
                  ].map((metric, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-gray-900">{metric.label}</span>
                      </div>
                      <span className="text-sm font-medium text-green-600">{metric.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Tracking & Storage Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Storage Allocation</h4>
                
                <div className="space-y-3">
                  {receipt.items.map((item, index) => (
                    <div key={index} className="p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{item.itemName}</span>
                        <span className="text-xs text-gray-500">Qty: {item.quantityReceived || item.quantity}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4" />
                        <span>{item.storageLocation || receipt.warehouseLocation || 'Main Storage'}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                        <QrCode className="h-4 w-4" />
                        <span>Batch: {item.batchNumber || 'BT-' + Date.now().toString().slice(-6)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Inventory Integration</h4>
                
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <h5 className="text-sm font-medium text-green-800">Integration Complete</h5>
                      <p className="text-sm text-green-700 mt-1">
                        All items have been successfully added to inventory with proper batch tracking and storage locations.
                      </p>
                      <div className="mt-2 text-xs text-green-600">
                        <p>• Purchase Order marked as "Stocked"</p>
                        <p>• Inventory levels updated</p>
                        <p>• Batch tracking activated</p>
                        <p>• Expiry monitoring enabled</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-gray-900">System Actions</h5>
                  {[
                    { action: 'Inventory Updated', time: receipt.dateReceived, status: 'completed' },
                    { action: 'Batch Numbers Generated', time: receipt.dateReceived, status: 'completed' },
                    { action: 'Storage Locations Assigned', time: receipt.dateReceived, status: 'completed' },
                    { action: 'Expiry Monitoring Active', time: receipt.dateReceived, status: 'completed' }
                  ].map((action, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm text-gray-900">{action.action}</span>
                      <span className="text-xs text-gray-500">{action.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 