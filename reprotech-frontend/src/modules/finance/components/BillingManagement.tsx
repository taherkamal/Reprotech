import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Eye, 
  Trash2, 
  Download, 
  Send, 
  Copy, 
  MoreVertical,
  Calendar,
  User,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Receipt,
  FileText,
  Mail,
  Phone,
  RefreshCw,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Banknote,
  CreditCard,
  Wallet
} from 'lucide-react';
import InvoiceForm from './InvoiceForm';

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  issueDate: string;
  dueDate: string;
  paymentMethod: string;
  description: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
}

interface BillingStats {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  overdueAmount: number;
  draftCount: number;
  sentCount: number;
  paidCount: number;
  overdueCount: number;
}

interface BillingManagementProps {
  onInvoiceCreate?: (invoice: Invoice) => void;
  onInvoiceUpdate?: (invoice: Invoice) => void;
  onInvoiceDelete?: (invoiceId: string) => void;
}

const BillingManagement: React.FC<BillingManagementProps> = ({
  onInvoiceCreate,
  onInvoiceUpdate,
  onInvoiceDelete
}) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'view'>('create');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<BillingStats>({
    totalInvoices: 0,
    totalAmount: 0,
    paidAmount: 0,
    overdueAmount: 0,
    draftCount: 0,
    sentCount: 0,
    paidCount: 0,
    overdueCount: 0
  });

  // Mock data for demonstration
  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    setLoading(true);
    
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockInvoices: Invoice[] = [
      {
        id: '1',
        invoiceNumber: 'INV-2025-001',
        customerName: 'Al-Rajhi Veterinary Clinic',
        customerEmail: 'billing@alrajhi-vet.com',
        amount: 15750.00,
        status: 'paid',
        issueDate: '2025-01-01',
        dueDate: '2025-01-31',
        paymentMethod: 'Bank Transfer',
        description: 'Reproductive services package',
        totalAmount: 15750.00,
        paidAmount: 15750.00,
        remainingAmount: 0
      },
      {
        id: '2',
        invoiceNumber: 'INV-2025-002',
        customerName: 'Desert Livestock Farm',
        customerEmail: 'finance@desertlivestock.sa',
        amount: 8500.00,
        status: 'sent',
        issueDate: '2025-01-05',
        dueDate: '2025-02-04',
        paymentMethod: 'Cash',
        description: 'Embryo transfer services',
        totalAmount: 8500.00,
        paidAmount: 0,
        remainingAmount: 8500.00
      },
      {
        id: '3',
        invoiceNumber: 'INV-2025-003',
        customerName: 'Al-Watania Dairy Farm',
        customerEmail: 'accounts@alwatania.sa',
        amount: 12200.00,
        status: 'overdue',
        issueDate: '2024-12-15',
        dueDate: '2025-01-14',
        paymentMethod: 'Bank Transfer',
        description: 'Genetic analysis services',
        totalAmount: 12200.00,
        paidAmount: 0,
        remainingAmount: 12200.00
      },
      {
        id: '4',
        invoiceNumber: 'INV-2025-004',
        customerName: 'Saudi Arabian Camel Company',
        customerEmail: 'billing@saudicamel.com',
        amount: 22750.00,
        status: 'draft',
        issueDate: '2025-01-10',
        dueDate: '2025-02-09',
        paymentMethod: 'Bank Transfer',
        description: 'Comprehensive breeding program',
        totalAmount: 22750.00,
        paidAmount: 0,
        remainingAmount: 22750.00
      },
      {
        id: '5',
        invoiceNumber: 'INV-2025-005',
        customerName: 'Modern Livestock Solutions',
        customerEmail: 'finance@modernlivestock.sa',
        amount: 5800.00,
        status: 'sent',
        issueDate: '2025-01-08',
        dueDate: '2025-02-07',
        paymentMethod: 'Credit Card',
        description: 'Laboratory services',
        totalAmount: 5800.00,
        paidAmount: 0,
        remainingAmount: 5800.00
      }
    ];

    setInvoices(mockInvoices);
    setFilteredInvoices(mockInvoices);
    calculateStats(mockInvoices);
    setLoading(false);
  };

  const calculateStats = (invoices: Invoice[]) => {
    const stats: BillingStats = {
      totalInvoices: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.amount, 0),
      paidAmount: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0),
      overdueAmount: invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0),
      draftCount: invoices.filter(inv => inv.status === 'draft').length,
      sentCount: invoices.filter(inv => inv.status === 'sent').length,
      paidCount: invoices.filter(inv => inv.status === 'paid').length,
      overdueCount: invoices.filter(inv => inv.status === 'overdue').length
    };
    setStats(stats);
  };

  useEffect(() => {
    filterInvoices();
  }, [searchTerm, statusFilter, dateFilter, invoices]);

  const filterInvoices = () => {
    let filtered = [...invoices];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(invoice =>
        invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(invoice => invoice.status === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const today = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(invoice => 
            new Date(invoice.issueDate) >= filterDate
          );
          break;
        case 'week':
          filterDate.setDate(today.getDate() - 7);
          filtered = filtered.filter(invoice => 
            new Date(invoice.issueDate) >= filterDate
          );
          break;
        case 'month':
          filterDate.setMonth(today.getMonth() - 1);
          filtered = filtered.filter(invoice => 
            new Date(invoice.issueDate) >= filterDate
          );
          break;
      }
    }

    setFilteredInvoices(filtered);
  };

  const handleCreateInvoice = () => {
    setSelectedInvoice(null);
    setFormMode('create');
    setShowInvoiceForm(true);
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setFormMode('edit');
    setShowInvoiceForm(true);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setFormMode('view');
    setShowInvoiceForm(true);
  };

  const handleDeleteInvoice = (invoice: Invoice) => {
    if (window.confirm(`Are you sure you want to delete invoice ${invoice.invoiceNumber}?`)) {
      setInvoices(prev => prev.filter(inv => inv.id !== invoice.id));
      if (onInvoiceDelete) {
        onInvoiceDelete(invoice.id);
      }
    }
  };

  const handleInvoiceSubmit = (data: any) => {
    if (formMode === 'create') {
      const newInvoice: Invoice = {
        id: Date.now().toString(),
        invoiceNumber: data.invoiceNumber,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        amount: data.totalAmount,
        status: data.status,
        issueDate: data.invoiceDate,
        dueDate: data.dueDate,
        paymentMethod: data.paymentMethod,
        description: data.lineItems.map((item: any) => item.description).join(', '),
        totalAmount: data.totalAmount,
        paidAmount: data.status === 'paid' ? data.totalAmount : 0,
        remainingAmount: data.status === 'paid' ? 0 : data.totalAmount
      };
      
      setInvoices(prev => [...prev, newInvoice]);
      if (onInvoiceCreate) {
        onInvoiceCreate(newInvoice);
      }
    } else if (formMode === 'edit' && selectedInvoice) {
      const updatedInvoice: Invoice = {
        ...selectedInvoice,
        invoiceNumber: data.invoiceNumber,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        amount: data.totalAmount,
        status: data.status,
        issueDate: data.invoiceDate,
        dueDate: data.dueDate,
        paymentMethod: data.paymentMethod,
        description: data.lineItems.map((item: any) => item.description).join(', '),
        totalAmount: data.totalAmount,
        paidAmount: data.status === 'paid' ? data.totalAmount : 0,
        remainingAmount: data.status === 'paid' ? 0 : data.totalAmount
      };
      
      setInvoices(prev => prev.map(inv => inv.id === selectedInvoice.id ? updatedInvoice : inv));
      if (onInvoiceUpdate) {
        onInvoiceUpdate(updatedInvoice);
      }
    }
    
    setShowInvoiceForm(false);
    setSelectedInvoice(null);
  };

  const handleSendInvoice = async (invoice: Invoice) => {
    setLoading(true);
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedInvoice = { ...invoice, status: 'sent' as const };
      setInvoices(prev => prev.map(inv => inv.id === invoice.id ? updatedInvoice : inv));
      
      alert(`Invoice ${invoice.invoiceNumber} sent successfully to ${invoice.customerEmail}!`);
    } catch (error) {
      console.error('Error sending invoice:', error);
      alert('Error sending invoice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = (invoice: Invoice) => {
    const pdfContent = `INVOICE ${invoice.invoiceNumber}\n\n` +
                      `Customer: ${invoice.customerName}\n` +
                      `Email: ${invoice.customerEmail}\n` +
                      `Date: ${invoice.issueDate}\n` +
                      `Due Date: ${invoice.dueDate}\n\n` +
                      `Description: ${invoice.description}\n\n` +
                      `Amount: ${invoice.amount.toFixed(2)} SAR\n` +
                      `Status: ${invoice.status.toUpperCase()}\n` +
                      `Payment Method: ${invoice.paymentMethod}`;

    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${invoice.invoiceNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText className="h-4 w-4 text-gray-500" />;
      case 'sent': return <Send className="h-4 w-4 text-blue-500" />;
      case 'paid': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'overdue': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600">Total Invoices</p>
              <p className="text-lg lg:text-2xl font-bold text-gray-900">{stats.totalInvoices}</p>
            </div>
            <div className="h-10 w-10 lg:h-12 lg:w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Receipt className="h-5 w-5 lg:h-6 lg:w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-3 lg:mt-4 flex items-center">
            <ArrowUpRight className="h-3 w-3 lg:h-4 lg:w-4 text-green-500 mr-1" />
            <span className="text-xs lg:text-sm text-green-600">+12% from last month</span>
          </div>
        </div>

        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600">Total Amount</p>
              <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(stats.totalAmount)}</p>
            </div>
            <div className="h-10 w-10 lg:h-12 lg:w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 lg:h-6 lg:w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-3 lg:mt-4 flex items-center">
            <ArrowUpRight className="h-3 w-3 lg:h-4 lg:w-4 text-green-500 mr-1" />
            <span className="text-xs lg:text-sm text-green-600">+8.5% from last month</span>
          </div>
        </div>

        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600">Paid Amount</p>
              <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(stats.paidAmount)}</p>
            </div>
            <div className="h-10 w-10 lg:h-12 lg:w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 lg:h-6 lg:w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-3 lg:mt-4 flex items-center">
            <span className="text-xs lg:text-sm text-gray-600">
              {stats.paidCount} of {stats.totalInvoices} paid
            </span>
          </div>
        </div>

        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600">Overdue Amount</p>
              <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(stats.overdueAmount)}</p>
            </div>
            <div className="h-10 w-10 lg:h-12 lg:w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="h-5 w-5 lg:h-6 lg:w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-3 lg:mt-4 flex items-center">
            <AlertCircle className="h-3 w-3 lg:h-4 lg:w-4 text-red-500 mr-1" />
            <span className="text-xs lg:text-sm text-red-600">{stats.overdueCount} overdue</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
            
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={loadInvoices}
              disabled={loading}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            
            <button
              onClick={handleCreateInvoice}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>New Invoice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-gray-700">Invoice</th>
                <th className="text-left p-4 text-sm font-medium text-gray-700">Customer</th>
                <th className="text-left p-4 text-sm font-medium text-gray-700">Amount</th>
                <th className="text-left p-4 text-sm font-medium text-gray-700">Status</th>
                <th className="text-left p-4 text-sm font-medium text-gray-700">Due Date</th>
                <th className="text-left p-4 text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-gray-200 hover:bg-gray-50">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <Receipt className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium text-gray-900">{invoice.invoiceNumber}</div>
                        <div className="text-sm text-gray-500">{invoice.issueDate}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <div className="font-medium text-gray-900">{invoice.customerName}</div>
                      <div className="text-sm text-gray-500">{invoice.customerEmail}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-gray-900">{formatCurrency(invoice.amount)}</div>
                    <div className="text-sm text-gray-500">{invoice.paymentMethod}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(invoice.status)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                        {invoice.status.toUpperCase()}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm text-gray-900">{invoice.dueDate}</div>
                    {invoice.status === 'overdue' && (
                      <div className="text-xs text-red-600">Past due</div>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewInvoice(invoice)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditInvoice(invoice)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDownloadInvoice(invoice)}
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                        title="Download"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      {invoice.status === 'draft' && (
                        <button
                          onClick={() => handleSendInvoice(invoice)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="Send"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteInvoice(invoice)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No invoices found</p>
            <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Invoice Form Modal */}
      {showInvoiceForm && (
        <InvoiceForm
          isOpen={showInvoiceForm}
          onClose={() => setShowInvoiceForm(false)}
          onSubmit={handleInvoiceSubmit}
          initialData={selectedInvoice ? {
            id: selectedInvoice.id,
            invoiceNumber: selectedInvoice.invoiceNumber,
            invoiceDate: selectedInvoice.issueDate,
            dueDate: selectedInvoice.dueDate,
            customerName: selectedInvoice.customerName,
            customerEmail: selectedInvoice.customerEmail,
            customerPhone: '',
            customerAddress: '',
            customerTaxId: '',
            paymentTerms: 'Net 30',
            currency: 'SAR',
            taxRate: 15,
            discountType: 'percentage' as const,
            discountValue: 0,
            notes: selectedInvoice.description,
            status: selectedInvoice.status,
            lineItems: [
              {
                id: '1',
                description: selectedInvoice.description,
                quantity: 1,
                unitPrice: selectedInvoice.amount,
                taxRate: 15,
                discount: 0,
                total: selectedInvoice.amount
              }
            ],
            subtotal: selectedInvoice.amount,
            taxAmount: 0,
            totalAmount: selectedInvoice.amount,
            paymentMethod: selectedInvoice.paymentMethod,
            referenceNumber: ''
          } : undefined}
          mode={formMode}
        />
      )}
    </div>
  );
};

export default BillingManagement; 