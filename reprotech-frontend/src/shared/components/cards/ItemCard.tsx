import React, { useState, useEffect } from 'react';
import { 
  Package, 
  DollarSign, 
  Calendar, 
  MapPin, 
  Edit, 
  ExternalLink, 
  AlertCircle, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  BarChart3,
  Tag,
  Truck,
  Thermometer
} from 'lucide-react';
import { entityValidationService } from '../../../services/entityValidationService';

interface InventoryItem {
  id: string;
  itemCode: string;
  name: string;
  description?: string;
  category: string;
  subcategory?: string;
  unit: string;
  price: number;
  costPrice?: number;
  currency: string;
  stockLevel: number;
  minStockLevel: number;
  maxStockLevel?: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED' | 'OUT_OF_STOCK';
  supplier?: string;
  supplierCode?: string;
  manufacturer?: string;
  barcode?: string;
  location?: string;
  storageConditions?: {
    temperature?: {
      min?: number;
      max?: number;
      unit?: 'C' | 'F';
    };
    humidity?: {
      min?: number;
      max?: number;
    };
    specialRequirements?: string[];
  };
  expiryDate?: string;
  batchNumber?: string;
  serialNumber?: string;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
    unit?: 'cm' | 'in';
  };
  image?: string;
  notes?: string;
  createdDate?: string;
  lastUpdated?: string;
  lastOrderDate?: string;
  avgUsagePerMonth?: number;
  totalValue?: number;
}

interface ItemCardProps {
  id: string;
  displayMode: 'compact' | 'full';
  showPhoto: boolean;
  editable: boolean;
  onClick?: () => void;
  onEdit?: (item: InventoryItem) => void;
  className?: string;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  id,
  displayMode,
  showPhoto,
  editable,
  onClick,
  onEdit,
  className = ''
}) => {
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const validation = await entityValidationService.validateInventoryItemExists(id);
        
        if (validation.exists && validation.entityData) {
          setItem(validation.entityData);
        } else {
          setError(validation.error || 'Item not found');
        }
      } catch (err) {
        setError('Failed to load item data');
        console.error('Error fetching item:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchItem();
    } else {
      setError('Invalid item ID');
      setLoading(false);
    }
  }, [id]);

  const getStatusColor = (status: string) => {
    const colors = {
      'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
      'INACTIVE': 'bg-gray-100 text-gray-800 border-gray-200',
      'DISCONTINUED': 'bg-red-100 text-red-800 border-red-200',
      'OUT_OF_STOCK': 'bg-orange-100 text-orange-800 border-orange-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStockStatusIcon = (stockLevel: number, minStockLevel: number) => {
    if (stockLevel === 0) {
      return { icon: XCircle, color: 'text-red-500', text: 'Out of Stock' };
    } else if (stockLevel <= minStockLevel) {
      return { icon: AlertTriangle, color: 'text-yellow-500', text: 'Low Stock' };
    } else {
      return { icon: CheckCircle, color: 'text-green-500', text: 'In Stock' };
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      'Laboratory Supplies': '🧪',
      'Equipment': '🔬',
      'Chemicals': '⚗️',
      'Medical Devices': '🏥',
      'Safety Equipment': '🦺',
      'Office Supplies': '📎',
      'Feed & Nutrition': '🌾',
      'Pharmaceuticals': '💊',
      'Cleaning Supplies': '🧽'
    };
    return icons[category] || '📦';
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const calculateStockValue = (quantity: number, price: number) => {
    return quantity * price;
  };

  const getStockPercentage = (current: number, max: number) => {
    if (!max || max === 0) return 0;
    return Math.min((current / max) * 100, 100);
  };

  const isExpiringSoon = (expiryDate: string, daysThreshold: number = 30) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= daysThreshold && diffDays >= 0;
  };

  const isExpired = (expiryDate: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  const handleEdit = () => {
    if (item && onEdit) {
      onEdit(item);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    }
  };

  if (loading) {
    return (
      <div className={`animate-pulse bg-gray-100 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          {showPhoto && (
            <div className="w-12 h-12 bg-gray-300 rounded"></div>
          )}
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-red-700 text-sm">{error || 'Item not found'}</span>
        </div>
      </div>
    );
  }

  const stockStatus = getStockStatusIcon(item.stockLevel, item.minStockLevel);
  const stockValue = calculateStockValue(item.stockLevel, item.price);

  if (displayMode === 'compact') {
    return (
      <div 
        className={`bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow ${
          onClick ? 'cursor-pointer hover:border-blue-300' : ''
        } ${className}`}
        onClick={handleCardClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {showPhoto && (
              <div className="relative">
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-10 h-10 rounded object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded flex items-center justify-center text-white text-lg font-bold">
                    {getCategoryIcon(item.category)}
                  </div>
                )}
                {(isExpired(item.expiryDate || '') || isExpiringSoon(item.expiryDate || '')) && (
                  <div className="absolute -top-1 -right-1">
                    <AlertCircle className="h-4 w-4 text-red-500 bg-white rounded-full" />
                  </div>
                )}
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(item.status)}`}>
                  {item.status}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                <span className="flex items-center space-x-1">
                  <Tag className="h-3 w-3" />
                  <span>{item.itemCode}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <stockStatus.icon className={`h-3 w-3 ${stockStatus.color}`} />
                  <span>{item.stockLevel} {item.unit}</span>
                </span>
                <span className="font-medium text-green-600">
                  {formatCurrency(item.price, item.currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {item.stockLevel <= item.minStockLevel && (
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            )}
            {editable && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit();
                }}
                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Edit className="h-4 w-4" />
              </button>
            )}
            {onClick && (
              <ExternalLink className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full display mode
  return (
    <div 
      className={`bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden ${
        onClick ? 'cursor-pointer hover:shadow-lg' : ''
      } ${className}`}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showPhoto && (
              <div className="relative">
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-16 h-16 rounded object-cover border-3 border-white shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded flex items-center justify-center text-white text-2xl font-bold shadow-md">
                    {getCategoryIcon(item.category)}
                  </div>
                )}
                {(isExpired(item.expiryDate || '') || isExpiringSoon(item.expiryDate || '')) && (
                  <div className="absolute -top-1 -right-1">
                    <AlertCircle className="h-6 w-6 text-red-500 bg-white rounded-full p-1" />
                  </div>
                )}
              </div>
            )}
            
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-bold text-gray-900">{item.name}</h2>
                <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(item.status)}`}>
                  {item.status}
                </span>
                <span className={`flex items-center space-x-1 ${stockStatus.color}`}>
                  <stockStatus.icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{stockStatus.text}</span>
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-2 text-gray-600">
                <span className="flex items-center space-x-1">
                  <Tag className="h-4 w-4" />
                  <span className="font-medium">{item.itemCode}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Package className="h-4 w-4" />
                  <span>{item.category}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <DollarSign className="h-4 w-4" />
                  <span>{formatCurrency(item.price, item.currency)}</span>
                </span>
              </div>
            </div>
          </div>

          {editable && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors flex items-center space-x-2"
            >
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Stock Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-amber-600" />
              <span>Stock Information</span>
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Stock:</span>
                <span className={`font-medium flex items-center space-x-1 ${stockStatus.color}`}>
                  <stockStatus.icon className="h-4 w-4" />
                  <span>{item.stockLevel} {item.unit}</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Min Stock Level:</span>
                <span className="font-medium">{item.minStockLevel} {item.unit}</span>
              </div>
              {item.maxStockLevel && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Max Stock Level:</span>
                  <span className="font-medium">{item.maxStockLevel} {item.unit}</span>
                </div>
              )}
              {item.reorderPoint && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Reorder Point:</span>
                  <span className="font-medium">{item.reorderPoint} {item.unit}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Stock Value:</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(stockValue, item.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Unit Price:</span>
                <span className="font-medium">
                  {formatCurrency(item.price, item.currency)} / {item.unit}
                </span>
              </div>

              {/* Stock Level Progress Bar */}
              {item.maxStockLevel && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Stock Level</span>
                    <span>{getStockPercentage(item.stockLevel, item.maxStockLevel).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        item.stockLevel <= item.minStockLevel 
                          ? 'bg-red-500' 
                          : item.stockLevel <= item.minStockLevel * 2 
                          ? 'bg-yellow-500' 
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${getStockPercentage(item.stockLevel, item.maxStockLevel)}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Item Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Info className="h-5 w-5 text-blue-600" />
              <span>Item Details</span>
            </h3>
            
            <div className="space-y-3">
              {item.description && (
                <div>
                  <span className="text-gray-600">Description:</span>
                  <p className="font-medium mt-1">{item.description}</p>
                </div>
              )}
              {item.subcategory && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Subcategory:</span>
                  <span className="font-medium">{item.subcategory}</span>
                </div>
              )}
              {item.supplier && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Supplier:</span>
                  <span className="font-medium">{item.supplier}</span>
                </div>
              )}
              {item.manufacturer && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Manufacturer:</span>
                  <span className="font-medium">{item.manufacturer}</span>
                </div>
              )}
              {item.location && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Location:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{item.location}</span>
                  </span>
                </div>
              )}
              {item.barcode && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Barcode:</span>
                  <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{item.barcode}</span>
                </div>
              )}
              {item.batchNumber && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Batch Number:</span>
                  <span className="font-medium">{item.batchNumber}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Information */}
        {(item.expiryDate || item.storageConditions || item.dimensions || item.weight) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Expiry & Storage */}
              {(item.expiryDate || item.storageConditions) && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-purple-600" />
                    <span>Expiry & Storage</span>
                  </h4>
                  
                  {item.expiryDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expiry Date:</span>
                      <span className={`font-medium flex items-center space-x-1 ${
                        isExpired(item.expiryDate) ? 'text-red-600' :
                        isExpiringSoon(item.expiryDate) ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(item.expiryDate).toLocaleDateString()}</span>
                      </span>
                    </div>
                  )}
                  
                  {item.storageConditions && (
                    <div>
                      <span className="text-gray-600">Storage:</span>
                      <div className="mt-1 space-y-1">
                        {item.storageConditions.temperature && (
                          <div className="flex items-center space-x-2 text-sm">
                            <Thermometer className="h-4 w-4 text-blue-500" />
                            <span>
                              {item.storageConditions.temperature.min}°{item.storageConditions.temperature.unit} - 
                              {item.storageConditions.temperature.max}°{item.storageConditions.temperature.unit}
                            </span>
                          </div>
                        )}
                        {item.storageConditions.specialRequirements && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {item.storageConditions.specialRequirements.map((req, index) => (
                              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                                {req}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Physical Properties */}
              {(item.dimensions || item.weight || item.costPrice) && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Physical Properties</h4>
                  
                  {item.weight && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Weight:</span>
                      <span className="font-medium">{item.weight} kg</span>
                    </div>
                  )}
                  
                  {item.dimensions && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Dimensions:</span>
                      <span className="font-medium">
                        {item.dimensions.length} × {item.dimensions.width} × {item.dimensions.height} {item.dimensions.unit}
                      </span>
                    </div>
                  )}
                  
                  {item.costPrice && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cost Price:</span>
                      <span className="font-medium">
                        {formatCurrency(item.costPrice, item.currency)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notes */}
            {item.notes && (
              <div className="mt-4 space-y-2">
                <h4 className="font-semibold text-gray-900">Notes</h4>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-md">{item.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemCard; 