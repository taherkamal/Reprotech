import React, { useState, useEffect } from "react";
import { PurchaseOrder } from "../types/procurementTypes";
import { PurchaseRequest } from "../types/procurementTypes";
import { Supplier } from "../types/supplierTypes";
import { loadSuppliers } from "../services/supplierService";
import { PROCUREMENT_KEYS } from "../constants/procurementKeys";
import { 
  ShoppingCart, 
  Building, 
  Calendar, 
  FileText, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle,
  Package,
  DollarSign,
  Clock,
  User
} from "lucide-react";

interface PurchaseOrderFormProps {
  onPOCreated?: (po: PurchaseOrder) => void;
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

const savePurchaseOrders = (orders: PurchaseOrder[]): void => {
  try {
    localStorage.setItem(PROCUREMENT_KEYS.orders, JSON.stringify(orders));
  } catch (error) {
    console.error('Error saving purchase orders:', error);
  }
};

const addPurchaseOrder = (order: PurchaseOrder): void => {
  const orders = loadPurchaseOrders();
  orders.push(order);
  savePurchaseOrders(orders);
};

// localStorage utility functions for Purchase Requests
const loadPurchaseRequests = (): PurchaseRequest[] => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.requests);
    if (raw) {
      return JSON.parse(raw);
    }
    
    // Initialize with sample approved requests if none exist
    const defaultRequests: PurchaseRequest[] = [
      {
        id: "PR-2025-001",
        requester: "Dr. Sarah Johnson",
        department: "Laboratory",
        date: "2025-01-08",
        items: [
          { itemId: "ITM-001", name: "Culture Media (500ml)", quantity: 50 },
          { itemId: "ITM-002", name: "Cryopreservation Straws", quantity: 1000 }
        ],
        status: "approved"
      },
      {
        id: "PR-2025-004",
        requester: "Dr. Ahmed Al-Rashid",
        department: "Breeding",
        date: "2025-01-07",
        items: [
          { itemId: "ITM-003", name: "Hormone Injections", quantity: 25 },
          { itemId: "ITM-004", name: "Ultrasound Gel", quantity: 10 }
        ],
        status: "approved"
      },
      {
        id: "PR-2025-005",
        requester: "Dr. Maria Santos",
        department: "Genetics",
        date: "2025-01-06",
        items: [
          { itemId: "ITM-005", name: "DNA Extraction Kit", quantity: 5 },
          { itemId: "ITM-006", name: "PCR Reagents", quantity: 20 }
        ],
        status: "approved"
      }
    ];
    
    localStorage.setItem(PROCUREMENT_KEYS.requests, JSON.stringify(defaultRequests));
    return defaultRequests;
  } catch (error) {
    console.error('Error loading purchase requests:', error);
    return [];
  }
};

const PurchaseOrderForm: React.FC<PurchaseOrderFormProps> = ({ 
  onPOCreated, 
  onCancel, 
  isModal = false 
}) => {
  const [requests, setRequests] = useState<PurchaseRequest[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<PurchaseRequest | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<string>("");
  const [poNumber, setPONumber] = useState("");
  const [expectedDelivery, setExpectedDelivery] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("Net 30");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    loadData();
    // Set default delivery date to 7 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    setExpectedDelivery(defaultDate.toISOString().split('T')[0]);
  }, []);

  const loadData = () => {
    try {
      // Load approved purchase requests
      const allRequests = loadPurchaseRequests();
      const approvedRequests = allRequests.filter(r => r.status === "approved");
      setRequests(approvedRequests);

      // Load active suppliers
      const allSuppliers = loadSuppliers();
      const activeSuppliers = allSuppliers.filter(s => s.status === "active");
      setSuppliers(activeSuppliers);

      // Generate automatic PO number
      const existingPOs = loadPurchaseOrders();
      const nextNumber = existingPOs.length + 1;
      setPONumber(`PO-2025-${nextNumber.toString().padStart(3, '0')}`);
    } catch (error) {
      console.error('Error loading data:', error);
      setErrors(['Failed to load data. Please refresh and try again.']);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!selectedRequest) {
      newErrors.push('Please select an approved purchase request');
    }

    if (!selectedSupplier) {
      newErrors.push('Please select a supplier');
    }

    if (!poNumber.trim()) {
      newErrors.push('PO number is required');
    }

    if (!expectedDelivery) {
      newErrors.push('Expected delivery date is required');
    } else {
      const deliveryDate = new Date(expectedDelivery);
      const today = new Date();
      if (deliveryDate <= today) {
        newErrors.push('Expected delivery date must be in the future');
      }
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleCreatePO = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors([]);

    try {
      const supplier = suppliers.find(s => s.id === selectedSupplier);
      
      if (!supplier || !selectedRequest) {
        throw new Error('Supplier or request not found');
      }

      // Calculate total amount (mock calculation)
      const estimatedTotal = selectedRequest.items.reduce((sum, item) => {
        return sum + (item.quantity * 50); // Mock price per item
      }, 0);

      const newPO: PurchaseOrder = {
        id: `PO-${Date.now()}`,
        requestId: selectedRequest.id,
        supplierId: supplier.id,
        supplierName: supplier.name,
        date: new Date().toISOString().split('T')[0],
        expectedDelivery: expectedDelivery,
        items: selectedRequest.items.map(item => ({
          ...item,
          name: item.name || `Item ${item.itemId}`
        })),
        status: "created"
      };

      // Add to localStorage
      addPurchaseOrder(newPO);

      // Show success message
      setShowSuccess(true);
      
      // Call callback if provided
      if (onPOCreated) {
        onPOCreated(newPO);
      }

      // Reset form
      resetForm();

      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      console.error('Error creating purchase order:', error);
      setErrors(['Failed to create purchase order. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedRequest(null);
    setSelectedSupplier("");
    setNotes("");
    setErrors([]);
    loadData(); // Refresh PO number
  };

  const handleCancel = () => {
    resetForm();
    if (onCancel) {
      onCancel();
    }
  };

  const getSelectedSupplierDetails = () => {
    return suppliers.find(s => s.id === selectedSupplier);
  };

  const calculateEstimatedTotal = () => {
    if (!selectedRequest) return 0;
    return selectedRequest.items.reduce((sum, item) => sum + (item.quantity * 50), 0);
  };

  const containerClasses = isModal 
    ? "bg-white rounded-lg p-6 max-w-4xl mx-auto max-h-[90vh] overflow-y-auto"
    : "bg-white rounded-lg p-6 border border-gray-200 shadow-sm";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-100 p-2 rounded-full">
            <ShoppingCart className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Create Purchase Order</h2>
            <p className="text-sm text-gray-600">Convert approved requests into purchase orders</p>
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
              <h4 className="text-sm font-medium text-green-800">Purchase Order Created Successfully!</h4>
              <p className="text-sm text-green-700">The purchase order has been created and saved to your records.</p>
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
        {/* PO Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="h-4 w-4 inline mr-1" />
              PO Number
            </label>
            <input
              type="text"
              value={poNumber}
              onChange={(e) => setPONumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="PO-2025-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Expected Delivery Date
            </label>
            <input
              type="date"
              value={expectedDelivery}
              onChange={(e) => setExpectedDelivery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Request Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <User className="h-4 w-4 inline mr-1" />
            Select Approved Purchase Request
          </label>
          <select 
            value={selectedRequest?.id || ""} 
            onChange={(e) => {
              const req = requests.find(r => r.id === e.target.value);
              setSelectedRequest(req || null);
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">Select an approved request...</option>
            {requests.map(r => (
              <option key={r.id} value={r.id}>
                {r.id} - {r.requester} ({r.department}) - {r.items.length} items
              </option>
            ))}
          </select>
        </div>

        {/* Supplier Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Building className="h-4 w-4 inline mr-1" />
            Select Supplier
          </label>
          <select 
            value={selectedSupplier} 
            onChange={(e) => setSelectedSupplier(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">Select a supplier...</option>
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} - {s.category} (Rating: {s.rating?.toFixed(1) || 'N/A'})
              </option>
            ))}
          </select>
        </div>

        {/* Supplier Details */}
        {getSelectedSupplierDetails() && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Supplier Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Contact:</span> {getSelectedSupplierDetails()?.email || 'Not provided'}
              </div>
              <div>
                <span className="text-blue-700">Phone:</span> {getSelectedSupplierDetails()?.phone || 'Not provided'}
              </div>
              <div>
                <span className="text-blue-700">Payment Terms:</span> {getSelectedSupplierDetails()?.paymentTerms || 'Net 30'}
              </div>
              <div>
                <span className="text-blue-700">Avg Delivery:</span> {getSelectedSupplierDetails()?.averageDeliveryTime || 7} days
              </div>
            </div>
          </div>
        )}

        {/* Items Preview */}
        {selectedRequest && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <Package className="h-4 w-4 mr-1" />
              Items from Request {selectedRequest.id}
            </h4>
            <div className="space-y-2">
              {selectedRequest.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-2 px-3 bg-white rounded border">
                  <div>
                    <span className="font-medium">{item.name || `Item ${item.itemId}`}</span>
                    <span className="text-gray-500 ml-2">({item.itemId})</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Qty:</span> <span className="font-medium">{item.quantity}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
              <span className="text-sm text-gray-600">Estimated Total:</span>
              <span className="text-lg font-semibold text-gray-900 flex items-center">
                <DollarSign className="h-4 w-4 mr-1" />
                {calculateEstimatedTotal().toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Payment Terms */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Terms
          </label>
          <select 
            value={paymentTerms} 
            onChange={(e) => setPaymentTerms(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="Net 15">Net 15</option>
            <option value="Net 30">Net 30</option>
            <option value="Net 45">Net 45</option>
            <option value="Net 60">Net 60</option>
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="Prepayment">Prepayment</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            placeholder="Any special instructions or notes for this purchase order..."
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
            onClick={handleCreatePO}
            disabled={isLoading || !selectedRequest || !selectedSupplier}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Create Purchase Order</span>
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
            <h4 className="text-sm font-medium text-blue-800">Purchase Order Lifecycle</h4>
            <p className="text-sm text-blue-700 mt-1">
              Once created, the purchase order will have "Created" status. It will progress through: 
              Created → Invoiced → Paid → Stocked as the order is processed and fulfilled.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderForm; 