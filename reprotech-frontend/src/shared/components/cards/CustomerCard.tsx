import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Edit, 
  ExternalLink, 
  AlertCircle, 
  Star,
  CreditCard,
  Users,
  Info,
  TrendingUp,
  Shield
} from 'lucide-react';
import { entityValidationService } from '../../../services/entityValidationService';

interface Customer {
  id: string;
  name: string;
  customerId: string;
  company?: string;
  email: string;
  phone: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  type: 'INDIVIDUAL' | 'BUSINESS' | 'CORPORATION';
  category: 'STANDARD' | 'PREMIUM' | 'VIP' | 'ENTERPRISE';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PROSPECT';
  registrationDate?: string;
  lastContact?: string;
  totalOrders?: number;
  totalSpent?: number;
  currency?: string;
  creditLimit?: number;
  paymentTerms?: string;
  assignedSales?: string;
  region?: string;
  taxId?: string;
  website?: string;
  avatar?: string;
  notes?: string;
  loyaltyScore?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface CustomerCardProps {
  id: string;
  displayMode: 'compact' | 'full';
  showPhoto: boolean;
  editable: boolean;
  onClick?: () => void;
  onEdit?: (customer: Customer) => void;
  className?: string;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  id,
  displayMode,
  showPhoto,
  editable,
  onClick,
  onEdit,
  className = ''
}) => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const validation = await entityValidationService.validateCustomerExists(id);
        
        if (validation.exists && validation.entityData) {
          setCustomer(validation.entityData);
        } else {
          setError(validation.error || 'Customer not found');
        }
      } catch (err) {
        setError('Failed to load customer data');
        console.error('Error fetching customer:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCustomer();
    } else {
      setError('Invalid customer ID');
      setLoading(false);
    }
  }, [id]);

  const getStatusColor = (status: string) => {
    const colors = {
      'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
      'INACTIVE': 'bg-gray-100 text-gray-800 border-gray-200',
      'SUSPENDED': 'bg-red-100 text-red-800 border-red-200',
      'PROSPECT': 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'STANDARD': 'bg-gray-100 text-gray-700',
      'PREMIUM': 'bg-blue-100 text-blue-700',
      'VIP': 'bg-purple-100 text-purple-700',
      'ENTERPRISE': 'bg-gold-100 text-yellow-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      'STANDARD': '👤',
      'PREMIUM': '⭐',
      'VIP': '👑',
      'ENTERPRISE': '🏢'
    };
    return icons[category] || '👤';
  };

  const getRiskColor = (risk: string) => {
    const colors = {
      'LOW': 'text-green-600',
      'MEDIUM': 'text-yellow-600',
      'HIGH': 'text-red-600'
    };
    return colors[risk] || 'text-gray-600';
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleEdit = () => {
    if (customer && onEdit) {
      onEdit(customer);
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
            <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
          )}
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-red-700 text-sm">{error || 'Customer not found'}</span>
        </div>
      </div>
    );
  }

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
                {customer.avatar ? (
                  <img 
                    src={customer.avatar} 
                    alt={customer.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
                    {customer.company ? customer.company.charAt(0).toUpperCase() : customer.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 text-sm">
                  {getCategoryIcon(customer.category)}
                </div>
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900 truncate">
                  {customer.company || customer.name}
                </h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(customer.status)}`}>
                  {customer.status}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                <span className="flex items-center space-x-1">
                  <Building className="h-3 w-3" />
                  <span>{customer.customerId}</span>
                </span>
                <span className={`px-2 py-1 text-xs rounded ${getCategoryColor(customer.category)}`}>
                  {customer.category}
                </span>
                {customer.totalSpent && (
                  <span className="font-medium text-green-600">
                    {formatCurrency(customer.totalSpent, customer.currency)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {customer.loyaltyScore && customer.loyaltyScore > 80 && (
              <Star className="h-4 w-4 text-yellow-500 fill-current" />
            )}
            {customer.riskLevel && customer.riskLevel === 'HIGH' && (
              <Shield className={`h-4 w-4 ${getRiskColor(customer.riskLevel)}`} />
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
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showPhoto && (
              <div className="relative">
                {customer.avatar ? (
                  <img 
                    src={customer.avatar} 
                    alt={customer.name}
                    className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                    {customer.company ? customer.company.charAt(0).toUpperCase() : customer.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 text-2xl bg-white rounded-full p-1">
                  {getCategoryIcon(customer.category)}
                </div>
              </div>
            )}
            
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-bold text-gray-900">
                  {customer.company || customer.name}
                </h2>
                <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(customer.status)}`}>
                  {customer.status}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getCategoryColor(customer.category)}`}>
                  {customer.category}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-2 text-gray-600">
                <span className="flex items-center space-x-1">
                  <Building className="h-4 w-4" />
                  <span className="font-medium">{customer.customerId}</span>
                </span>
                {customer.type && (
                  <span className="text-sm">{customer.type}</span>
                )}
                {customer.loyaltyScore && (
                  <span className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium">{customer.loyaltyScore}% Loyalty</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {editable && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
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
          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Phone className="h-5 w-5 text-indigo-600" />
              <span>Contact Information</span>
            </h3>
            
            <div className="space-y-3">
              {customer.company && customer.name !== customer.company && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Contact Person:</span>
                  <span className="font-medium">{customer.name}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <a 
                  href={`mailto:${customer.email}`}
                  className="font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Mail className="h-4 w-4" />
                  <span>{customer.email}</span>
                </a>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <a 
                  href={`tel:${customer.phone}`}
                  className="font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Phone className="h-4 w-4" />
                  <span>{customer.phone}</span>
                </a>
              </div>
              {customer.website && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Website:</span>
                  <a 
                    href={customer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Visit</span>
                  </a>
                </div>
              )}
              {customer.address && (
                <div>
                  <span className="text-gray-600">Address:</span>
                  <div className="mt-1 text-sm text-gray-700">
                    {customer.address.street && <div>{customer.address.street}</div>}
                    <div>
                      {customer.address.city && `${customer.address.city}, `}
                      {customer.address.state && `${customer.address.state} `}
                      {customer.address.postalCode}
                    </div>
                    {customer.address.country && <div>{customer.address.country}</div>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Business Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>Business Information</span>
            </h3>
            
            <div className="space-y-3">
              {customer.totalOrders && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Orders:</span>
                  <span className="font-medium">{customer.totalOrders.toLocaleString()}</span>
                </div>
              )}
              {customer.totalSpent && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Spent:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(customer.totalSpent, customer.currency)}
                  </span>
                </div>
              )}
              {customer.creditLimit && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Credit Limit:</span>
                  <span className="font-medium">
                    {formatCurrency(customer.creditLimit, customer.currency)}
                  </span>
                </div>
              )}
              {customer.paymentTerms && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Terms:</span>
                  <span className="font-medium">{customer.paymentTerms}</span>
                </div>
              )}
              {customer.assignedSales && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Sales Rep:</span>
                  <span className="font-medium">{customer.assignedSales}</span>
                </div>
              )}
              {customer.region && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Region:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{customer.region}</span>
                  </span>
                </div>
              )}
              {customer.riskLevel && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Risk Level:</span>
                  <span className={`font-medium flex items-center space-x-1 ${getRiskColor(customer.riskLevel)}`}>
                    <Shield className="h-4 w-4" />
                    <span>{customer.riskLevel}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Information */}
        {(customer.registrationDate || customer.lastContact || customer.taxId || customer.notes) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Account Details */}
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">Account Details</h4>
                {customer.registrationDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Registered:</span>
                    <span className="font-medium flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(customer.registrationDate).toLocaleDateString()}</span>
                    </span>
                  </div>
                )}
                {customer.lastContact && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Contact:</span>
                    <span className="font-medium">{new Date(customer.lastContact).toLocaleDateString()}</span>
                  </div>
                )}
                {customer.taxId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax ID:</span>
                    <span className="font-medium">{customer.taxId}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            {customer.notes && (
              <div className="mt-4 space-y-2">
                <h4 className="font-semibold text-gray-900">Notes</h4>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-md">{customer.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerCard; 