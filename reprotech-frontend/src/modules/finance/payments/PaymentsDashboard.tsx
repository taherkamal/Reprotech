import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar, 
  Users, 
  Building,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Download,
  Search,
  Filter,
  Eye,
  Plus,
  RefreshCw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';

// Types
interface PaymentRecord {
  id: string;
  paymentNumber: string;
  customerId: string;
  customerName: string;
  invoiceNumber?: string;
  amount: number;
  currency: string;
  paymentMethod: 'CASH' | 'BANK_TRANSFER' | 'CREDIT_CARD' | 'CHECK' | 'ONLINE';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  paymentDate: string;
  dueDate?: string;
  description: string;
  reference?: string;
  bankReference?: string;
  fees?: number;
  netAmount: number;
  category: 'SERVICE_PAYMENT' | 'ADVANCE_PAYMENT' | 'REFUND' | 'PENALTY' | 'OTHER';
}

interface PaymentAnalytics {
  totalPayments: number;
  totalAmount: number;
  pendingAmount: number;
  completedAmount: number;
  failedAmount: number;
  averagePaymentValue: number;
  paymentMethodDistribution: { method: string; count: number; amount: number }[];
  monthlyTrends: { month: string; amount: number; count: number }[];
  statusDistribution: { status: string; count: number; percentage: number }[];
  topCustomers: { customerName: string; totalAmount: number; paymentCount: number }[];
}

const PaymentsDashboard: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [analytics, setAnalytics] = useState<PaymentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<string>('30');
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Mock data - in real implementation, this would come from API
  useEffect(() => {
    const mockPayments: PaymentRecord[] = [
      {
        id: '1',
        paymentNumber: 'PAY-2025-001',
        customerId: 'CUST001',
        customerName: 'Al-Rajhi Veterinary Clinic',
        invoiceNumber: 'INV-2025-145',
        amount: 8500.00,
        currency: 'SAR',
        paymentMethod: 'BANK_TRANSFER',
        status: 'COMPLETED',
        paymentDate: '2025-01-08',
        dueDate: '2025-01-15',
        description: 'Payment for embryo transfer services',
        bankReference: 'TXN123456789',
        fees: 25.00,
        netAmount: 8475.00,
        category: 'SERVICE_PAYMENT'
      },
      {
        id: '2',
        paymentNumber: 'PAY-2025-002',
        customerId: 'CUST002',
        customerName: 'Kingdom Genetics Farm',
        invoiceNumber: 'INV-2025-146',
        amount: 12750.00,
        currency: 'SAR',
        paymentMethod: 'CREDIT_CARD',
        status: 'PENDING',
        paymentDate: '2025-01-09',
        description: 'Genetic analysis and consultation',
        fees: 191.25,
        netAmount: 12558.75,
        category: 'SERVICE_PAYMENT'
      },
      {
        id: '3',
        paymentNumber: 'PAY-2025-003',
        customerId: 'CUST003',
        customerName: 'Desert Rose Ranch',
        amount: 3200.00,
        currency: 'SAR',
        paymentMethod: 'CASH',
        status: 'COMPLETED',
        paymentDate: '2025-01-07',
        description: 'Advance payment for upcoming procedures',
        fees: 0,
        netAmount: 3200.00,
        category: 'ADVANCE_PAYMENT'
      },
      {
        id: '4',
        paymentNumber: 'PAY-2025-004',
        customerId: 'CUST004',
        customerName: 'Modern Livestock Solutions',
        invoiceNumber: 'INV-2025-142',
        amount: 1850.00,
        currency: 'SAR',
        paymentMethod: 'BANK_TRANSFER',
        status: 'FAILED',
        paymentDate: '2025-01-06',
        dueDate: '2025-01-20',
        description: 'Semen analysis and storage fees',
        fees: 15.00,
        netAmount: 1835.00,
        category: 'SERVICE_PAYMENT'
      },
      {
        id: '5',
        paymentNumber: 'PAY-2025-005',
        customerId: 'CUST001',
        customerName: 'Al-Rajhi Veterinary Clinic',
        amount: 450.00,
        currency: 'SAR',
        paymentMethod: 'CREDIT_CARD',
        status: 'REFUNDED',
        paymentDate: '2025-01-05',
        description: 'Refund for cancelled procedure',
        fees: 13.50,
        netAmount: 436.50,
        category: 'REFUND'
      }
    ];

    // Calculate analytics
    const totalPayments = mockPayments.length;
    const totalAmount = mockPayments.reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = mockPayments.filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);
    const completedAmount = mockPayments.filter(p => p.status === 'COMPLETED').reduce((sum, p) => sum + p.amount, 0);
    const failedAmount = mockPayments.filter(p => p.status === 'FAILED').reduce((sum, p) => sum + p.amount, 0);

    const mockAnalytics: PaymentAnalytics = {
      totalPayments,
      totalAmount,
      pendingAmount,
      completedAmount,
      failedAmount,
      averagePaymentValue: totalAmount / totalPayments,
      paymentMethodDistribution: [
        { method: 'Bank Transfer', count: 2, amount: 10350.00 },
        { method: 'Credit Card', count: 2, amount: 13200.00 },
        { method: 'Cash', count: 1, amount: 3200.00 }
      ],
      monthlyTrends: [
        { month: 'Dec 2024', amount: 15640.00, count: 8 },
        { month: 'Jan 2025', amount: 26750.00, count: 5 }
      ],
      statusDistribution: [
        { status: 'Completed', count: 2, percentage: 40 },
        { status: 'Pending', count: 1, percentage: 20 },
        { status: 'Failed', count: 1, percentage: 20 },
        { status: 'Refunded', count: 1, percentage: 20 }
      ],
      topCustomers: [
        { customerName: 'Al-Rajhi Veterinary Clinic', totalAmount: 8950.00, paymentCount: 2 },
        { customerName: 'Kingdom Genetics Farm', totalAmount: 12750.00, paymentCount: 1 },
        { customerName: 'Desert Rose Ranch', totalAmount: 3200.00, paymentCount: 1 }
      ]
    };

    setPayments(mockPayments);
    setAnalytics(mockAnalytics);
    setLoading(false);
  }, []);

  const getStatusColor = (status: PaymentRecord['status']) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      case 'REFUNDED': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: PaymentRecord['status']) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />;
      case 'PENDING': return <Clock className="w-4 h-4" />;
      case 'FAILED': return <XCircle className="w-4 h-4" />;
      case 'CANCELLED': return <XCircle className="w-4 h-4" />;
      case 'REFUNDED': return <TrendingDown className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getMethodIcon = (method: PaymentRecord['paymentMethod']) => {
    switch (method) {
      case 'BANK_TRANSFER': return <Building className="w-4 h-4" />;
      case 'CREDIT_CARD': return <CreditCard className="w-4 h-4" />;
      case 'CASH': return <DollarSign className="w-4 h-4" />;
      case 'CHECK': return <CheckCircle className="w-4 h-4" />;
      case 'ONLINE': return <TrendingUp className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.paymentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || payment.status === statusFilter;
    const matchesMethod = methodFilter === 'ALL' || payment.paymentMethod === methodFilter;
    
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const handleViewPayment = (payment: PaymentRecord) => {
    setSelectedPayment(payment);
    setShowDetailModal(true);
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  if (loading || !analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading payments dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <CreditCard className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payments Dashboard</h1>
            <p className="text-gray-600">Monitor and manage all payment transactions</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Plus className="w-4 h-4" />
            <span>New Payment</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Payments</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalPayments}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+12.5% from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.totalAmount)}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-sm text-gray-600">Avg: {formatCurrency(analytics.averagePaymentValue)}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{formatCurrency(analytics.pendingAmount)}</p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-sm text-gray-600">
              {payments.filter(p => p.status === 'PENDING').length} transactions
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(analytics.completedAmount)}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className="text-sm text-gray-600">
              {payments.filter(p => p.status === 'COMPLETED').length} transactions
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Distribution */}
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={analytics.paymentMethodDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="amount"
                nameKey="method"
              >
                {analytics.paymentMethodDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Trends */}
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Payment Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={analytics.monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line type="monotone" dataKey="amount" stroke="#3B82F6" name="Amount" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Customers */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Customers</h3>
        <div className="space-y-3">
          {analytics.topCustomers.map((customer, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{customer.customerName}</p>
                  <p className="text-sm text-gray-600">{customer.paymentCount} payments</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">{formatCurrency(customer.totalAmount)}</p>
                <p className="text-sm text-green-600">+{((customer.totalAmount / analytics.totalAmount) * 100).toFixed(1)}% share</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search payments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">All Methods</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CREDIT_CARD">Credit Card</option>
            <option value="CASH">Cash</option>
            <option value="CHECK">Check</option>
            <option value="ONLINE">Online</option>
          </select>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
          <button className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <Filter className="w-4 h-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Method
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{payment.paymentNumber}</div>
                      <div className="text-sm text-gray-500">{payment.invoiceNumber || 'No invoice'}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <Users className="h-4 w-4 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{payment.customerName}</div>
                        <div className="text-sm text-gray-500">{payment.category.replace('_', ' ')}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatCurrency(payment.amount)}</div>
                    <div className="text-sm text-gray-500">
                      Net: {formatCurrency(payment.netAmount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getMethodIcon(payment.paymentMethod)}
                      <span className="ml-2 text-sm text-gray-900">
                        {payment.paymentMethod.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                      {getStatusIcon(payment.status)}
                      <span className="ml-1">{payment.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{new Date(payment.paymentDate).toLocaleDateString()}</div>
                    {payment.dueDate && (
                      <div className="text-xs text-gray-400">
                        Due: {new Date(payment.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleViewPayment(payment)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-800" title="Download Receipt">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Detail Modal */}
      {showDetailModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Payment Details - {selectedPayment.paymentNumber}
              </h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {/* Payment Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Payment Information</h4>
                    <div className="space-y-2 text-sm">
                      <div><span className="text-gray-600">Payment Number:</span> {selectedPayment.paymentNumber}</div>
                      <div><span className="text-gray-600">Customer:</span> {selectedPayment.customerName}</div>
                      <div><span className="text-gray-600">Description:</span> {selectedPayment.description}</div>
                      <div><span className="text-gray-600">Category:</span> {selectedPayment.category.replace('_', ' ')}</div>
                      {selectedPayment.invoiceNumber && (
                        <div><span className="text-gray-600">Invoice:</span> {selectedPayment.invoiceNumber}</div>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Financial Details</h4>
                    <div className="space-y-2 text-sm">
                      <div><span className="text-gray-600">Amount:</span> {formatCurrency(selectedPayment.amount)}</div>
                      <div><span className="text-gray-600">Fees:</span> {formatCurrency(selectedPayment.fees || 0)}</div>
                      <div><span className="text-gray-600">Net Amount:</span> {formatCurrency(selectedPayment.netAmount)}</div>
                      <div><span className="text-gray-600">Method:</span> {selectedPayment.paymentMethod.replace('_', ' ')}</div>
                      <div><span className="text-gray-600">Status:</span> 
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedPayment.status)}`}>
                          {selectedPayment.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Important Dates</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-blue-600 font-medium">Payment Date</div>
                      <div className="text-gray-900">{new Date(selectedPayment.paymentDate).toLocaleDateString()}</div>
                    </div>
                    {selectedPayment.dueDate && (
                      <div className="p-3 bg-yellow-50 rounded-lg">
                        <div className="text-yellow-600 font-medium">Due Date</div>
                        <div className="text-gray-900">{new Date(selectedPayment.dueDate).toLocaleDateString()}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* References */}
                {selectedPayment.bankReference && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Transaction References</h4>
                    <div className="space-y-2 text-sm">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">Bank Reference:</span> {selectedPayment.bankReference}
                      </div>
                      {selectedPayment.reference && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">Internal Reference:</span> {selectedPayment.reference}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Download Receipt
                </button>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentsDashboard; 