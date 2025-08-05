import React, { useState, useEffect } from "react";
import { PurchaseOrder, StockReceipt } from "../types/procurementTypes";
import { PROCUREMENT_KEYS } from "../constants/procurementKeys";
import { 
  Package, 
  Truck, 
  Calendar, 
  FileText, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle,
  Building,
  Hash,
  Clock,
  Archive,
  BarChart3,
  Plus,
  Minus
} from "lucide-react";

interface StockReceiptFormProps {
  onReceiptCreated?: (receipt: StockReceipt) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

// Interface for receipt items with additional tracking data
interface ReceiptItem {
  itemId: string;
  name: string;
  quantityOrdered: number;
  quantityReceived: number;
  batchNumber: string;
  expiryDate: string;
  condition: 'good' | 'damaged' | 'expired';
  notes: string;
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

// localStorage utility functions for Stock Receipts
const loadStockReceipts = (): StockReceipt[] => {
  try {
    const raw = localStorage.getItem(PROCUREMENT_KEYS.receipts);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error loading stock receipts:', error);
    return [];
  }
};

const saveStockReceipts = (receipts: StockReceipt[]): void => {
  try {
    localStorage.setItem(PROCUREMENT_KEYS.receipts, JSON.stringify(receipts));
  } catch (error) {
    console.error('Error saving stock receipts:', error);
  }
};

const addStockReceipt = (receipt: StockReceipt): void => {
  const receipts = loadStockReceipts();
  receipts.push(receipt);
  saveStockReceipts(receipts);
};

// Update Purchase Order status to 'stocked'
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

// Inventory integration function
const addInventoryBatch = (item: any): void => {
  try {
    const existing = localStorage.getItem('inventory_items') || '[]';
    const inventoryItems = JSON.parse(existing);
    inventoryItems.push({
      id: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: item.name,
      category: item.category || 'General',
      quantity: item.quantityReceived,
      batchNumber: item.batchNumber,
      supplier: item.supplier,
      dateReceived: item.dateReceived,
      expiryDate: item.expiryDate,
      condition: item.condition,
      location: 'Main Warehouse',
      status: 'available',
      notes: item.notes
    });
    localStorage.setItem('inventory_items', JSON.stringify(inventoryItems));
  } catch (error) {
    console.error('Error adding to inventory:', error);
  }
};

const StockReceiptForm: React.FC<StockReceiptFormProps> = ({ 
  onReceiptCreated, 
  onCancel, 
  isModal = false 
}) => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [receivedDate, setReceivedDate] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [receiver, setReceiver] = useState("");
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([]);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    loadData();
    // Set default received date to today
    setReceivedDate(new Date().toISOString().split('T')[0]);
    // Set default receiver
    setReceiver("Warehouse Staff");
  }, []);

  const loadData = () => {
    try {
      // Load purchase orders that are "paid" status (ready for receiving)
      const allOrders = loadPurchaseOrders();
      const paidOrders = allOrders.filter(po => po.status === "paid");
      setOrders(paidOrders);

      // Generate automatic receipt number
      const existingReceipts = loadStockReceipts();
      const nextNumber = existingReceipts.length + 1;
      setReceiptNumber(`SR-2025-${nextNumber.toString().padStart(4, '0')}`);
    } catch (error) {
      console.error('Error loading data:', error);
      setErrors(['Failed to load data. Please refresh and try again.']);
    }
  };

  const handleOrderSelection = (orderId: string) => {
    setSelectedOrderId(orderId);
    const selectedOrder = orders.find(o => o.id === orderId);
    
    if (selectedOrder) {
      // Initialize receipt items based on order items
      const items: ReceiptItem[] = selectedOrder.items.map(item => ({
        itemId: item.itemId,
        name: item.name || `Item ${item.itemId}`,
        quantityOrdered: item.quantity,
        quantityReceived: item.quantity, // Default to full quantity
        batchNumber: generateBatchNumber(),
        expiryDate: "",
        condition: 'good',
        notes: ""
      }));
      setReceiptItems(items);
    }
  };

  const generateBatchNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `B${year}${month}-${random}`;
  };

  const updateReceiptItem = (index: number, field: keyof ReceiptItem, value: any) => {
    const updatedItems = [...receiptItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setReceiptItems(updatedItems);
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!selectedOrderId) {
      newErrors.push('Please select a purchase order');
    }

    if (!receiptNumber.trim()) {
      newErrors.push('Receipt number is required');
    }

    if (!receivedDate) {
      newErrors.push('Received date is required');
    } else {
      const receivedDateObj = new Date(receivedDate);
      const today = new Date();
      if (receivedDateObj > today) {
        newErrors.push('Received date cannot be in the future');
      }
    }

    if (!receiver.trim()) {
      newErrors.push('Receiver name is required');
    }

    // Validate receipt items
    receiptItems.forEach((item, index) => {
      if (item.quantityReceived < 0) {
        newErrors.push(`Item ${index + 1}: Received quantity cannot be negative`);
      }
      if (item.quantityReceived > item.quantityOrdered) {
        newErrors.push(`Item ${index + 1}: Received quantity cannot exceed ordered quantity`);
      }
      if (!item.batchNumber.trim()) {
        newErrors.push(`Item ${index + 1}: Batch number is required`);
      }
    });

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

      const receipt: StockReceipt = {
        id: `SR-${Date.now()}`,
        poId: selectedOrderId,
        dateReceived: receivedDate,
        receiptNumber: receiptNumber,
        deliveryNote: deliveryNote.trim(),
        receiver: receiver.trim(),
        supplier: selectedOrder.supplierName,
        items: receiptItems.map(item => ({
          itemId: item.itemId,
          name: item.name,
          quantityOrdered: item.quantityOrdered,
          quantityReceived: item.quantityReceived,
          batch: item.batchNumber,
          expiry: item.expiryDate,
          condition: item.condition,
          notes: item.notes
        })),
        notes: notes.trim(),
        status: "completed"
      };

      // Add stock receipt to localStorage
      addStockReceipt(receipt);

      // Update inventory with each received item
      receiptItems.forEach(item => {
        if (item.quantityReceived > 0) {
          addInventoryBatch({
            name: item.name,
            quantityReceived: item.quantityReceived,
            batchNumber: item.batchNumber,
            supplier: selectedOrder.supplierName,
            dateReceived: receivedDate,
            expiryDate: item.expiryDate,
            condition: item.condition,
            notes: item.notes,
            category: 'Procurement'
          });
        }
      });

      // Update purchase order status to 'stocked'
      updatePurchaseOrderStatus(selectedOrderId, 'stocked');

      // Show success message
      setShowSuccess(true);
      
      // Call callback if provided
      if (onReceiptCreated) {
        onReceiptCreated(receipt);
      }

      // Reset form
      resetForm();

      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      console.error('Error creating stock receipt:', error);
      setErrors(['Failed to create stock receipt. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedOrderId("");
    setDeliveryNote("");
    setReceiptItems([]);
    setNotes("");
    setErrors([]);
    loadData(); // Refresh receipt number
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

  const getTotalReceived = () => {
    return receiptItems.reduce((sum, item) => sum + item.quantityReceived, 0);
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'good': return 'text-green-600 bg-green-100';
      case 'damaged': return 'text-orange-600 bg-orange-100';
      case 'expired': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const containerClasses = isModal 
    ? "bg-white rounded-lg p-6 max-w-5xl mx-auto max-h-[90vh] overflow-y-auto"
    : "bg-white rounded-lg p-6 border border-gray-200 shadow-sm";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-purple-100 p-2 rounded-full">
            <Package className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Stock Receipt</h2>
            <p className="text-sm text-gray-600">Receive and process incoming goods</p>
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
              <h4 className="text-sm font-medium text-green-800">Stock Receipt Created Successfully!</h4>
              <p className="text-sm text-green-700">Items have been received and added to inventory. Purchase order marked as stocked.</p>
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
        {/* Receipt Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="h-4 w-4 inline mr-1" />
              Receipt Number
            </label>
            <input
              type="text"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="SR-2025-0001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Received Date
            </label>
            <input
              type="date"
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building className="h-4 w-4 inline mr-1" />
              Receiver
            </label>
            <input
              type="text"
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Warehouse Staff"
            />
          </div>
        </div>

        {/* Purchase Order Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Truck className="h-4 w-4 inline mr-1" />
            Select Paid Purchase Order
          </label>
          <select 
            value={selectedOrderId} 
            onChange={(e) => handleOrderSelection(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">Select a paid purchase order...</option>
            {orders.map(po => (
              <option key={po.id} value={po.id}>
                {po.id} - {po.supplierName} ({po.items.length} items)
              </option>
            ))}
          </select>
        </div>

        {/* Purchase Order Details */}
        {getSelectedOrderDetails() && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-purple-900 mb-2">Purchase Order Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-purple-700">PO ID:</span> {getSelectedOrderDetails()?.id}
              </div>
              <div>
                <span className="text-purple-700">Supplier:</span> {getSelectedOrderDetails()?.supplierName}
              </div>
              <div>
                <span className="text-purple-700">Order Date:</span> {getSelectedOrderDetails()?.date}
              </div>
              <div>
                <span className="text-purple-700">Expected Delivery:</span> {getSelectedOrderDetails()?.expectedDelivery}
              </div>
            </div>
          </div>
        )}

        {/* Delivery Note */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Delivery Note Number
          </label>
          <input
            type="text"
            value={deliveryNote}
            onChange={(e) => setDeliveryNote(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Delivery note or reference number..."
          />
        </div>

        {/* Receipt Items */}
        {receiptItems.length > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-900">Receipt Items</h4>
              <div className="text-sm text-gray-600">
                Total Items Received: <span className="font-medium">{getTotalReceived()}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {receiptItems.map((item, index) => (
                <div key={index} className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Item Name</label>
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                      <div className="text-xs text-gray-500">Ordered: {item.quantityOrdered}</div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Quantity Received</label>
                      <div className="flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => updateReceiptItem(index, 'quantityReceived', Math.max(0, item.quantityReceived - 1))}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          max={item.quantityOrdered}
                          value={item.quantityReceived}
                          onChange={(e) => updateReceiptItem(index, 'quantityReceived', parseInt(e.target.value) || 0)}
                          className="w-16 px-2 py-1 text-center border border-gray-300 rounded text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => updateReceiptItem(index, 'quantityReceived', Math.min(item.quantityOrdered, item.quantityReceived + 1))}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Batch Number</label>
                      <input
                        type="text"
                        value={item.batchNumber}
                        onChange={(e) => updateReceiptItem(index, 'batchNumber', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="B2025XX-XXXX"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Condition</label>
                      <select
                        value={item.condition}
                        onChange={(e) => updateReceiptItem(index, 'condition', e.target.value)}
                        className={`w-full px-2 py-1 border border-gray-300 rounded text-sm ${getConditionColor(item.condition)}`}
                      >
                        <option value="good">Good</option>
                        <option value="damaged">Damaged</option>
                        <option value="expired">Expired</option>
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Expiry Date (Optional)</label>
                      <input
                        type="date"
                        value={item.expiryDate}
                        onChange={(e) => updateReceiptItem(index, 'expiryDate', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Notes (Optional)</label>
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateReceiptItem(index, 'notes', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="Any special notes about this item..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            placeholder="Any additional notes about this receipt..."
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
            disabled={isLoading || !selectedOrderId || receiptItems.length === 0}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Confirm Receipt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
        <div className="flex items-start">
          <div className="bg-purple-100 p-1 rounded-full mr-3 mt-0.5">
            <Archive className="h-3 w-3 text-purple-600" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-purple-800">Stock Receipt Process</h4>
            <p className="text-sm text-purple-700 mt-1">
              Confirming receipt will add all items to inventory with batch tracking, 
              update the purchase order status to "Stocked", and complete the procurement cycle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockReceiptForm; 