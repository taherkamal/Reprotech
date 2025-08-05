import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  BarChart3, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  AlertCircle,
  Info,
  DollarSign,
  Calendar,
  Users,
  Building2,
  CreditCard,
  Calculator,
  ExternalLink,
  Building,
  ShoppingBag,
  Tag
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  Customer
} from '../types';

interface InvoiceTableProps {
  invoices: Invoice[];
  customers: Customer[];
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
  onView: (invoice: Invoice) => void;
  onAnalyze: (invoice: Invoice) => void;
  onExport: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filterStatus: InvoiceStatus | 'ALL';
  onFilterStatusChange: (status: InvoiceStatus | 'ALL') => void;
  filterCustomer: string;
  onFilterCustomerChange: (customerId: string) => void;
}

export const InvoiceTable: React.FC<InvoiceTableProps> = ({
  invoices,
  customers,
  onEdit,
  onDelete,
  onView,
  onAnalyze,
  onExport,
  searchTerm,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  filterCustomer,
  onFilterCustomerChange
}) => {
  const [selectedInvoices, setSelectedInvoices] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Calculate profitability for an invoice
  const calculateProfitability = (invoice: Invoice) => {
    const totalCost = invoice.items.reduce((sum, item) => {
      const costBreakdown = item.costBreakdown;
      return sum + (costBreakdown?.labor || 0) + (costBreakdown?.materials || 0) + 
             (costBreakdown?.equipment || 0) + (costBreakdown?.overhead || 0);
    }, 0);
    const profit = invoice.totalAmount - totalCost;
    const margin = (profit / invoice.totalAmount) * 100;
    return { profit, margin, totalCost };
  };

  // Get status icon
  const getStatusIcon = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case InvoiceStatus.PENDING:
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case InvoiceStatus.OVERDUE:
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  // Get status color
  const getStatusColor = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID:
        return 'bg-green-100 text-green-800';
      case InvoiceStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case InvoiceStatus.OVERDUE:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Navigation functions for linked entities
  const navigateToCustomer = (customerId: string) => {
    window.open(`/customer/${customerId}`, '_blank');
  };

  // Customer badge chip component with hover tooltip
  const CustomerBadge = ({ customer }: { customer: Customer }) => (
    <div className="group relative">
      <button
        onClick={() => navigateToCustomer(customer.id)}
        className="flex items-center space-x-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition-colors"
      >
        <Building className="h-3 w-3" />
        <span className="text-xs font-medium">{customer.customerName}</span>
        <ExternalLink className="h-3 w-3 opacity-60" />
      </button>
      
      {/* Hover tooltip */}
      <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
          <div className="font-medium">{customer.customerName}</div>
          <div className="text-gray-300">Company: {customer.companyName || 'N/A'}</div>
          <div className="text-gray-300">Email: {customer.email}</div>
          <div className="text-gray-300">Phone: {customer.phone}</div>
          <div className="text-gray-300">Type: {customer.customerType || 'Standard'}</div>
        </div>
      </div>
    </div>
  );

  // Service categories badge component
  const ServiceCategoriesBadge = ({ invoice }: { invoice: Invoice }) => {
    const categories = [...new Set(invoice.items.map(item => item.category))];
    const primaryCategory = categories[0];
    const hasMultiple = categories.length > 1;

    return (
      <div className="group relative">
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg border border-purple-200">
          <ShoppingBag className="h-3 w-3" />
          <span className="text-xs font-medium">
            {primaryCategory}
            {hasMultiple && ` +${categories.length - 1}`}
          </span>
        </div>
        
        {/* Hover tooltip */}
        <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
            <div className="font-medium">Service Categories:</div>
            {categories.map((category, index) => (
              <div key={index} className="text-gray-300">• {category}</div>
            ))}
            <div className="text-gray-300 mt-1">
              Total items: {invoice.items.length}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Payment method badge
  const PaymentMethodBadge = ({ method }: { method: PaymentMethod }) => {
    const getMethodColor = (method: PaymentMethod) => {
      switch (method) {
        case PaymentMethod.BANK_TRANSFER:
          return 'bg-green-100 text-green-800';
        case PaymentMethod.CASH:
          return 'bg-blue-100 text-blue-800';
        case PaymentMethod.CREDIT_CARD:
          return 'bg-purple-100 text-purple-800';
        case PaymentMethod.CHECK:
          return 'bg-orange-100 text-orange-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    };

    return (
      <div className="group relative">
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border ${getMethodColor(method)}`}>
          <CreditCard className="h-3 w-3" />
          <span className="text-xs font-medium">{method.replace('_', ' ')}</span>
        </div>
        
        {/* Hover tooltip */}
        <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
            <div className="font-medium">Payment Method: {method.replace('_', ' ')}</div>
            <div className="text-gray-300">Preferred for this customer</div>
          </div>
        </div>
      </div>
    );
  };

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedInvoices(new Set(invoices.map(invoice => invoice.id)));
    } else {
      setSelectedInvoices(new Set());
    }
  };

  // Handle single invoice selection
  const handleInvoiceSelect = (invoiceId: string, checked: boolean) => {
    const newSelected = new Set(selectedInvoices);
    if (checked) {
      newSelected.add(invoiceId);
    } else {
      newSelected.delete(invoiceId);
    }
    setSelectedInvoices(newSelected);
  };

  // Handle bulk delete
  const handleBulkDelete = () => {
    if (selectedInvoices.size > 0) {
      const confirmed = confirm(`Are you sure you want to delete ${selectedInvoices.size} invoice(s)?`);
      if (confirmed) {
        selectedInvoices.forEach(invoiceId => onDelete(invoiceId));
        setSelectedInvoices(new Set());
      }
    }
  };

  // Handle bulk export
  const handleBulkExport = () => {
    // Filter invoices by selected IDs and export
    const selectedInvoiceData = invoices.filter(invoice => selectedInvoices.has(invoice.id));
    console.log('Exporting selected invoices:', selectedInvoiceData);
    // Implement export logic
  };

  // Filter invoices based on search and filters
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || invoice.status === filterStatus;
    const matchesCustomer = filterCustomer === 'ALL' || invoice.customerId === filterCustomer;
    return matchesSearch && matchesStatus && matchesCustomer;
  });

  // Calculate totals for filtered invoices
  const totals = filteredInvoices.reduce((acc, invoice) => {
    acc.totalAmount += invoice.totalAmount;
    acc.totalTax += invoice.taxAmount;
    acc.totalDiscount += invoice.discountAmount;
    const profitability = calculateProfitability(invoice);
    acc.totalProfit += profitability.profit;
    return acc;
  }, { totalAmount: 0, totalTax: 0, totalDiscount: 0, totalProfit: 0 });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => onFilterStatusChange(e.target.value as InvoiceStatus | 'ALL')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">All Status</option>
            {Object.values(InvoiceStatus).map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          
          <select
            value={filterCustomer}
            onChange={(e) => onFilterCustomerChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">All Customers</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{customer.customerName}</option>
            ))}
          </select>
          
          <Button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            variant="secondary"
            size="sm"
          >
            <Filter className="h-4 w-4 mr-2" />
            Advanced
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Invoices</p>
              <p className="text-2xl font-bold text-gray-900">{filteredInvoices.length}</p>
            </div>
            <FileText className="h-8 w-8 text-gray-400" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600">SAR {totals.totalAmount.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tax</p>
              <p className="text-2xl font-bold text-blue-600">SAR {totals.totalTax.toLocaleString()}</p>
            </div>
            <Calculator className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Profit</p>
              <p className="text-2xl font-bold text-purple-600">SAR {totals.totalProfit.toLocaleString()}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedInvoices.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-blue-800">
                {selectedInvoices.size} invoice(s) selected
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleBulkExport}
                variant="secondary"
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Selected
              </Button>
              <Button
                onClick={handleBulkDelete}
                variant="secondary"
                size="sm"
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Results Info */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {filteredInvoices.length} of {invoices.length} invoices
        </p>
        <Button
          onClick={onExport}
          variant="secondary"
          size="sm"
        >
          <Download className="h-4 w-4 mr-2" />
          Export All
        </Button>
      </div>

      {/* Invoices Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedInvoices.size === filteredInvoices.length && filteredInvoices.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer & Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service Categories
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Profit Margin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice) => {
                const profitability = calculateProfitability(invoice);
                const isSelected = selectedInvoices.has(invoice.id);
                
                return (
                  <tr key={invoice.id} className={`hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handleInvoiceSelect(invoice.id, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</div>
                          <div className="text-sm text-gray-500">{invoice.items.length} items</div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <CustomerBadge customer={customers.find(c => c.id === invoice.customerId) || {
                        id: invoice.customerId,
                        customerName: invoice.customerName,
                        email: invoice.customerEmail || '',
                        phone: invoice.customerPhone || '',
                        companyName: invoice.customerCompany || ''
                      } as Customer} />
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <ServiceCategoriesBadge invoice={invoice} />
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm text-gray-900">{new Date(invoice.invoiceDate).toLocaleDateString()}</div>
                            <div className="text-sm text-gray-500">Due: {new Date(invoice.dueDate).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <PaymentMethodBadge method={invoice.paymentMethod} />
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        SAR {invoice.totalAmount.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        Tax: SAR {invoice.taxAmount.toLocaleString()}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(invoice.status)}
                        <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium">
                        <span className={`${
                          profitability.margin >= 20 ? 'text-green-600' : 
                          profitability.margin >= 10 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {profitability.margin.toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        SAR {profitability.profit.toLocaleString()}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onView(invoice)}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="View Invoice"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => onEdit(invoice)}
                          className="text-green-600 hover:text-green-900 transition-colors"
                          title="Edit Invoice"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => onAnalyze(invoice)}
                          className="text-purple-600 hover:text-purple-900 transition-colors"
                          title="Analyze Invoice"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => onDelete(invoice.id)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                          title="Delete Invoice"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredInvoices.length === 0 && (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No invoices found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceTable; 