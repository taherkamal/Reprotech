import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Minus, 
  Search, 
  ShoppingCart, 
  Package, 
  User, 
  Calendar, 
  FileText, 
  AlertTriangle,
  X,
  Save,
  Building,
  DollarSign,
  Trash2,
  Eye
} from 'lucide-react';

// Types
interface InventoryItem {
  id: string;
  itemName: string;
  category: string;
  subCategory: string;
  unitOfMeasure: string;
  packageSize: number;
  preferredSupplier: string;
  minLevel: number;
  maxLevel: number;
  costPrice: number;
  salePrice?: number;
  barcode: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
  description?: string;
  manufacturer?: string;
  storageConditions: string;
}

interface RequestItem {
  itemId: string;
  itemName: string;
  category: string;
  unitOfMeasure: string;
  quantity: number;
  estimatedCost: number;
  totalCost: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  notes?: string;
}

interface PurchaseRequestFormData {
  requester: string;
  department: string;
  requestDate: string;
  requiredDate: string;
  justification: string;
  items: RequestItem[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  budgetCode?: string;
  projectReference?: string;
  approvalRequired: boolean;
}

interface PurchaseRequestFormProps {
  onRequestCreated: (request: any) => void;
  onCancel: () => void;
}

export const PurchaseRequestForm: React.FC<PurchaseRequestFormProps> = ({
  onRequestCreated,
  onCancel
}) => {
  const [formData, setFormData] = useState<PurchaseRequestFormData>({
    requester: '',
    department: '',
    requestDate: new Date().toISOString().split('T')[0],
    requiredDate: '',
    justification: '',
    items: [],
    priority: 'MEDIUM',
    budgetCode: '',
    projectReference: '',
    approvalRequired: false
  });

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showItemSelector, setShowItemSelector] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Mock inventory data - in real app, this would come from inventory service
  useEffect(() => {
    const mockInventoryItems: InventoryItem[] = [
      {
        id: '1',
        itemName: 'Culture Medium DMEM',
        category: 'MEDIA',
        subCategory: 'Cell Culture',
        unitOfMeasure: 'mL',
        packageSize: 500,
        preferredSupplier: 'Life Technologies',
        minLevel: 1000,
        maxLevel: 5000,
        costPrice: 85.50,
        salePrice: 120.00,
        barcode: 'DMEM-500ML-001',
        status: 'ACTIVE',
        description: 'High-quality cell culture medium',
        manufacturer: 'Life Technologies',
        storageConditions: '4°C'
      },
      {
        id: '2',
        itemName: 'FSH (Folltropin)',
        category: 'HORMONE',
        subCategory: 'Reproductive Hormone',
        unitOfMeasure: 'IU',
        packageSize: 400,
        preferredSupplier: 'Vetoquinol',
        minLevel: 2000,
        maxLevel: 10000,
        costPrice: 125.00,
        salePrice: 180.00,
        barcode: 'FSH-400IU-002',
        status: 'ACTIVE',
        description: 'Reproductive hormone for superovulation',
        manufacturer: 'Vetoquinol',
        storageConditions: '2-8°C'
      },
      {
        id: '3',
        itemName: 'Liquid Nitrogen',
        category: 'CRYO_MATERIAL',
        subCategory: 'Cryogenic',
        unitOfMeasure: 'L',
        packageSize: 50,
        preferredSupplier: 'CryoTech Industries',
        minLevel: 200,
        maxLevel: 1000,
        costPrice: 12.50,
        barcode: 'LN2-50L-003',
        status: 'ACTIVE',
        description: 'Ultra-pure liquid nitrogen for cryogenic storage',
        manufacturer: 'CryoTech Industries',
        storageConditions: '-196°C'
      },
      {
        id: '4',
        itemName: 'Progesterone Insert (CIDR)',
        category: 'HORMONE',
        subCategory: 'Slow Release Device',
        unitOfMeasure: 'piece',
        packageSize: 1,
        preferredSupplier: 'Zoetis',
        minLevel: 50,
        maxLevel: 200,
        costPrice: 8.75,
        barcode: 'CIDR-001',
        status: 'ACTIVE',
        description: 'Controlled Internal Drug Release device',
        manufacturer: 'Zoetis',
        storageConditions: 'Room Temperature'
      },
      {
        id: '5',
        itemName: 'Bovine Serum Albumin (BSA)',
        category: 'REAGENT',
        subCategory: 'Protein',
        unitOfMeasure: 'g',
        packageSize: 100,
        preferredSupplier: 'Sigma-Aldrich',
        minLevel: 500,
        maxLevel: 2000,
        costPrice: 89.90,
        barcode: 'BSA-100G-005',
        status: 'ACTIVE',
        description: 'High-purity bovine serum albumin',
        manufacturer: 'Sigma-Aldrich',
        storageConditions: '4°C'
      },
      {
        id: '6',
        itemName: 'Disposable Pipette Tips (1000μL)',
        category: 'CONSUMABLE',
        subCategory: 'Laboratory Consumable',
        unitOfMeasure: 'box',
        packageSize: 1000,
        preferredSupplier: 'Eppendorf',
        minLevel: 10,
        maxLevel: 100,
        costPrice: 45.00,
        barcode: 'TIP-1000-006',
        status: 'ACTIVE',
        description: 'Sterile disposable pipette tips',
        manufacturer: 'Eppendorf',
        storageConditions: 'Room Temperature'
      }
    ];
    setInventoryItems(mockInventoryItems);
    setFilteredItems(mockInventoryItems);
  }, []);

  // Filter inventory items based on search and category
  useEffect(() => {
    let filtered = inventoryItems;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Only show active items
    filtered = filtered.filter(item => item.status === 'ACTIVE');

    setFilteredItems(filtered);
  }, [searchTerm, selectedCategory, inventoryItems]);

  const calculateTotalCost = () => {
    return formData.items.reduce((total, item) => total + item.totalCost, 0);
  };

  const getUniqueCategories = () => {
    return [...new Set(inventoryItems.map(item => item.category))];
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.requester.trim()) {
      newErrors.requester = 'Requester name is required';
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    }

    if (!formData.requiredDate) {
      newErrors.requiredDate = 'Required date is required';
    } else if (new Date(formData.requiredDate) <= new Date()) {
      newErrors.requiredDate = 'Required date must be in the future';
    }

    if (!formData.justification.trim()) {
      newErrors.justification = 'Justification is required';
    }

    if (formData.items.length === 0) {
      newErrors.items = 'At least one item must be added to the request';
    }

    // Validate individual items
    formData.items.forEach((item, index) => {
      if (item.quantity <= 0) {
        newErrors[`item_${index}_quantity`] = 'Quantity must be greater than 0';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addItemToRequest = (inventoryItem: InventoryItem) => {
    // Check if item is already in the request
    const existingItemIndex = formData.items.findIndex(item => item.itemId === inventoryItem.id);

    if (existingItemIndex >= 0) {
      // Update quantity if item already exists
      const updatedItems = [...formData.items];
      updatedItems[existingItemIndex].quantity += 1;
      updatedItems[existingItemIndex].totalCost = updatedItems[existingItemIndex].quantity * updatedItems[existingItemIndex].estimatedCost;
      
      setFormData(prev => ({
        ...prev,
        items: updatedItems
      }));
    } else {
      // Add new item
      const newItem: RequestItem = {
        itemId: inventoryItem.id,
        itemName: inventoryItem.itemName,
        category: inventoryItem.category,
        unitOfMeasure: inventoryItem.unitOfMeasure,
        quantity: 1,
        estimatedCost: inventoryItem.costPrice,
        totalCost: inventoryItem.costPrice,
        urgency: 'MEDIUM'
      };

      setFormData(prev => ({
        ...prev,
        items: [...prev.items, newItem]
      }));
    }

    setShowItemSelector(false);
  };

  const updateItemQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) return;

    const updatedItems = [...formData.items];
    updatedItems[index].quantity = quantity;
    updatedItems[index].totalCost = quantity * updatedItems[index].estimatedCost;

    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };

  const updateItemUrgency = (index: number, urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT') => {
    const updatedItems = [...formData.items];
    updatedItems[index].urgency = urgency;

    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };

  const removeItem = (index: number) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Generate request ID
      const requestId = `PR-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
      
      // Calculate if approval is required (e.g., total cost > $1000)
      const totalCost = calculateTotalCost();
      const approvalRequired = totalCost > 1000;

      const purchaseRequest = {
        id: requestId,
        ...formData,
        approvalRequired,
        totalCost,
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
        submittedBy: formData.requester
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      onRequestCreated(purchaseRequest);
    } catch (error) {
      console.error('Error creating purchase request:', error);
      setErrors({ submit: 'Failed to create purchase request. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'URGENT': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Create Purchase Request</h2>
          <p className="text-sm text-gray-600">Request items from inventory for procurement</p>
        </div>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="h-4 w-4 inline mr-1" />
              Requester Name *
            </label>
            <input
              type="text"
              value={formData.requester}
              onChange={(e) => setFormData(prev => ({ ...prev, requester: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                errors.requester ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Enter your name"
            />
            {errors.requester && (
              <p className="text-red-600 text-sm mt-1">{errors.requester}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building className="h-4 w-4 inline mr-1" />
              Department *
            </label>
            <select
              value={formData.department}
              onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                errors.department ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select Department</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Research">Research</option>
              <option value="Clinical">Clinical</option>
              <option value="Administration">Administration</option>
              <option value="Field Operations">Field Operations</option>
            </select>
            {errors.department && (
              <p className="text-red-600 text-sm mt-1">{errors.department}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Request Date
            </label>
            <input
              type="date"
              value={formData.requestDate}
              onChange={(e) => setFormData(prev => ({ ...prev, requestDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Required Date *
            </label>
            <input
              type="date"
              value={formData.requiredDate}
              onChange={(e) => setFormData(prev => ({ ...prev, requiredDate: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                errors.requiredDate ? 'border-red-300' : 'border-gray-300'
              }`}
              min={new Date().toISOString().split('T')[0]}
            />
            {errors.requiredDate && (
              <p className="text-red-600 text-sm mt-1">{errors.requiredDate}</p>
            )}
          </div>
        </div>

        {/* Priority and Budget Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority Level
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Budget Code
            </label>
            <input
              type="text"
              value={formData.budgetCode}
              onChange={(e) => setFormData(prev => ({ ...prev, budgetCode: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., DEPT-2025-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Reference
            </label>
            <input
              type="text"
              value={formData.projectReference}
              onChange={(e) => setFormData(prev => ({ ...prev, projectReference: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., PROJECT-IVF-2025"
            />
          </div>
        </div>

        {/* Justification */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="h-4 w-4 inline mr-1" />
            Justification *
          </label>
          <textarea
            value={formData.justification}
            onChange={(e) => setFormData(prev => ({ ...prev, justification: e.target.value }))}
            rows={3}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
              errors.justification ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Explain why these items are needed..."
          />
          {errors.justification && (
            <p className="text-red-600 text-sm mt-1">{errors.justification}</p>
          )}
        </div>

        {/* Items Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              <Package className="h-5 w-5 inline mr-2" />
              Requested Items
            </h3>
            <button
              type="button"
              onClick={() => setShowItemSelector(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Item</span>
            </button>
          </div>

          {errors.items && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p className="text-red-600 text-sm">{errors.items}</p>
            </div>
          )}

          {/* Items List */}
          {formData.items.length > 0 ? (
            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.itemName}</h4>
                      <p className="text-sm text-gray-600">{item.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Quantity
                      </label>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => updateItemQuantity(index, item.quantity - 1)}
                          className="p-1 rounded-l border border-r-0 border-gray-300 hover:bg-gray-50"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(index, parseInt(e.target.value) || 0)}
                          className="w-full px-2 py-1 border-t border-b border-gray-300 text-center"
                          min="1"
                        />
                        <button
                          type="button"
                          onClick={() => updateItemQuantity(index, item.quantity + 1)}
                          className="p-1 rounded-r border border-l-0 border-gray-300 hover:bg-gray-50"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{item.unitOfMeasure}</p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Unit Cost
                      </label>
                      <p className="text-sm font-medium text-gray-900">
                        ${item.estimatedCost.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Total Cost
                      </label>
                      <p className="text-sm font-medium text-gray-900">
                        ${item.totalCost.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Urgency
                      </label>
                      <select
                        value={item.urgency}
                        onChange={(e) => updateItemUrgency(index, e.target.value as any)}
                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {errors[`item_${index}_quantity`] && (
                    <p className="text-red-600 text-xs mt-1">{errors[`item_${index}_quantity`]}</p>
                  )}
                </div>
              ))}

              {/* Total Cost Summary */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium text-indigo-900">
                    Total Estimated Cost:
                  </span>
                  <span className="text-xl font-bold text-indigo-900">
                    ${calculateTotalCost().toFixed(2)}
                  </span>
                </div>
                {calculateTotalCost() > 1000 && (
                  <div className="flex items-center mt-2 text-sm text-indigo-700">
                    <AlertTriangle className="h-4 w-4 mr-1" />
                    This request requires approval (total cost {'>'} $1,000)
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>No items added yet</p>
              <p className="text-sm">Click "Add Item" to select items from inventory</p>
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center space-x-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{loading ? 'Creating...' : 'Create Request'}</span>
          </button>
        </div>

        {errors.submit && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-600 text-sm">{errors.submit}</p>
          </div>
        )}
      </form>

      {/* Item Selector Modal */}
      {showItemSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Select Items from Inventory</h3>
              <button
                onClick={() => setShowItemSelector(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Search and Filter */}
            <div className="flex space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {getUniqueCategories().map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map(item => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 text-sm">{item.itemName}</h4>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                      {item.category}
                    </span>
                  </div>
                  
                  <p className="text-xs text-gray-600 mb-2">{item.description}</p>
                  
                  <div className="space-y-1 text-xs text-gray-600 mb-3">
                    <p><span className="font-medium">Unit:</span> {item.unitOfMeasure}</p>
                    <p><span className="font-medium">Cost:</span> ${item.costPrice.toFixed(2)}</p>
                    <p><span className="font-medium">Supplier:</span> {item.preferredSupplier}</p>
                    <p><span className="font-medium">Storage:</span> {item.storageConditions}</p>
                  </div>
                  
                  <button
                    onClick={() => addItemToRequest(item)}
                    className="w-full bg-indigo-600 text-white px-3 py-2 rounded text-sm hover:bg-indigo-700 flex items-center justify-center space-x-1"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add to Request</span>
                  </button>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No items found</p>
                <p className="text-sm">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}; 