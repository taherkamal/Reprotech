import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  Calendar, 
  Eye, 
  ExternalLink, 
  Building, 
  Clock, 
  CheckCircle,
  XCircle,
  FileText,
  CreditCard,
  ArrowRight,
  Users,
  BarChart3,
  PieChart
} from 'lucide-react';

interface FinancialSummary {
  customerId: string;
  customerName: string;
  totalRevenue: number;
  outstandingBalance: number;
  totalInvoices: number;
  paidInvoices: number;
  overdueInvoices: number;
  lastPaymentDate: string;
  lastInvoiceDate: string;
  averagePaymentDays: number;
  creditLimit: number;
  paymentScore: number;
}

interface RecentActivity {
  id: string;
  type: 'invoice' | 'payment' | 'contract';
  description: string;
  amount: number;
  date: string;
  status: string;
}

interface ContractSummary {
  id: string;
  contractNumber: string;
  totalValue: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  progress: number;
  dueDate: string;
}

export const FinancialReference: React.FC = () => {
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [contractSummaries, setContractSummaries] = useState<ContractSummary[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock customers data
  const customers = [
    { id: 'CUST-001', name: 'Al Watania Livestock', revenue: 125750 },
    { id: 'CUST-002', name: 'Emirates Genetics Center', revenue: 89420 },
    { id: 'CUST-003', name: 'Saudi Breeding Solutions', revenue: 67890 },
    { id: 'CUST-004', name: 'Gulf Agricultural Development', revenue: 45620 },
    { id: 'CUST-005', name: 'Advanced Livestock Technologies', revenue: 78350 }
  ];

  useEffect(() => {
    if (selectedCustomer) {
      fetchFinancialData(selectedCustomer);
    }
  }, [selectedCustomer]);

  const fetchFinancialData = async (customerId: string) => {
    setLoading(true);
    try {
      // Mock financial summary data
      const mockSummary: FinancialSummary = {
        customerId,
        customerName: customers.find(c => c.id === customerId)?.name || 'Unknown',
        totalRevenue: 125750,
        outstandingBalance: 15420,
        totalInvoices: 28,
        paidInvoices: 24,
        overdueInvoices: 2,
        lastPaymentDate: '2024-01-05',
        lastInvoiceDate: '2024-01-08',
        averagePaymentDays: 25,
        creditLimit: 50000,
        paymentScore: 85
      };

      // Mock recent activity
      const mockActivity: RecentActivity[] = [
        {
          id: '1',
          type: 'payment',
          description: 'Payment received for INV-2024-001',
          amount: 5250,
          date: '2024-01-05',
          status: 'completed'
        },
        {
          id: '2',
          type: 'invoice',
          description: 'Invoice generated for Embryo Transfer services',
          amount: 3420,
          date: '2024-01-08',
          status: 'sent'
        },
        {
          id: '3',
          type: 'contract',
          description: 'New service contract signed',
          amount: 25000,
          date: '2024-01-03',
          status: 'active'
        },
        {
          id: '4',
          type: 'payment',
          description: 'Partial payment for INV-2024-002',
          amount: 2100,
          date: '2024-01-02',
          status: 'completed'
        }
      ];

      // Mock contract summaries
      const mockContracts: ContractSummary[] = [
        {
          id: 'CONT-001',
          contractNumber: 'CONT-2024-001',
          totalValue: 25000,
          paidAmount: 15000,
          remainingAmount: 10000,
          status: 'active',
          progress: 60,
          dueDate: '2024-06-15'
        },
        {
          id: 'CONT-002',
          contractNumber: 'CONT-2024-002',
          totalValue: 18500,
          paidAmount: 18500,
          remainingAmount: 0,
          status: 'completed',
          progress: 100,
          dueDate: '2024-01-30'
        }
      ];

      setFinancialSummary(mockSummary);
      setRecentActivity(mockActivity);
      setContractSummaries(mockContracts);
    } catch (error) {
      console.error('Error fetching financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'invoice': return <Receipt className="h-4 w-4 text-blue-600" />;
      case 'payment': return <DollarSign className="h-4 w-4 text-green-600" />;
      case 'contract': return <FileText className="h-4 w-4 text-purple-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'sent': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header with Customer Selection */}
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Customer Financial Reference</h3>
            <p className="text-gray-600 mt-1">
              View customer financial summaries and navigate to detailed finance management
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => window.location.href = '/finance'}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Finance Module</span>
            </button>
            <button 
              onClick={() => window.location.href = '/finance?tab=contracts'}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <FileText className="h-4 w-4" />
              <span>Contracts</span>
            </button>
          </div>
        </div>

        {/* Customer Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Customer
          </label>
          <select
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choose a customer...</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name} - {formatCurrency(customer.revenue)} revenue
              </option>
            ))}
          </select>
        </div>

        {/* Quick Access Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-semibold text-green-900 mb-2">📊 Financial Overview</h4>
            <p className="text-green-700 text-sm mb-3">
              Complete financial management with invoicing, payments, and analytics
            </p>
            <button 
              onClick={() => {
                const url = selectedCustomer 
                  ? `/finance?customerId=${selectedCustomer}&customerName=${encodeURIComponent(customers.find(c => c.id === selectedCustomer)?.name || '')}`
                  : '/finance';
                window.location.href = url;
              }}
              className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <BarChart3 className="h-4 w-4" />
              <span>View Financial Details</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">📋 Contract Management</h4>
            <p className="text-blue-700 text-sm mb-3">
              Create and manage service contracts with payment terms and conditions
            </p>
            <button 
              onClick={() => {
                const url = selectedCustomer 
                  ? `/finance?tab=contracts&customerId=${selectedCustomer}&customerName=${encodeURIComponent(customers.find(c => c.id === selectedCustomer)?.name || '')}`
                  : '/finance?tab=contracts';
                window.location.href = url;
              }}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Users className="h-4 w-4" />
              <span>Manage Contracts</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Financial Summary */}
      {selectedCustomer && !loading && financialSummary && (
        <div className="space-y-6">
          {/* Financial Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalRevenue)}</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">Strong performance</span>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Outstanding</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.outstandingBalance)}</p>
                </div>
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-gray-600">{financialSummary.overdueInvoices} overdue invoices</span>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Payment Score</p>
                  <p className={`text-2xl font-bold ${getPaymentScoreColor(financialSummary.paymentScore)}`}>
                    {financialSummary.paymentScore}%
                  </p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-gray-600">Avg: {financialSummary.averagePaymentDays} days</span>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Invoices</p>
                  <p className="text-2xl font-bold text-gray-900">{financialSummary.totalInvoices}</p>
                </div>
                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Receipt className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-gray-600">{financialSummary.paidInvoices} paid, {financialSummary.overdueInvoices} overdue</span>
              </div>
            </div>
          </div>

          {/* Recent Activity and Contracts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Financial Activity */}
            <div className="bg-white rounded-lg shadow border p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Recent Activity</h4>
                <button 
                  onClick={() => window.location.href = `/finance?customerId=${selectedCustomer}`}
                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                >
                  <span>View All</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
              <div className="space-y-3">
                {recentActivity.slice(0, 4).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getActivityIcon(activity.type)}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                        <p className="text-xs text-gray-600">{new Date(activity.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{formatCurrency(activity.amount)}</p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                        {activity.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contract Summaries */}
            <div className="bg-white rounded-lg shadow border p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Active Contracts</h4>
                <button 
                  onClick={() => window.location.href = `/finance?tab=contracts&customerId=${selectedCustomer}`}
                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                >
                  <span>Manage</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
              <div className="space-y-3">
                {contractSummaries.map((contract) => (
                  <div key={contract.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-900">{contract.contractNumber}</p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(contract.status)}`}>
                        {contract.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-600">Total: {formatCurrency(contract.totalValue)}</span>
                      <span className="text-xs text-gray-600">Due: {new Date(contract.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${contract.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-600">{contract.progress}%</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Remaining: {formatCurrency(contract.remainingAmount)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow border p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Quick Financial Actions</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={() => window.location.href = `/finance?tab=enhanced-invoicing&customerId=${selectedCustomer}`}
                className="flex items-center justify-center space-x-2 p-4 border border-green-300 rounded-lg hover:bg-green-50 transition-colors"
              >
                <Receipt className="h-5 w-5 text-green-600" />
                <span className="text-green-700 font-medium">Create Invoice</span>
              </button>
              
              <button 
                onClick={() => window.location.href = `/finance?tab=contracts&action=create&customerId=${selectedCustomer}`}
                className="flex items-center justify-center space-x-2 p-4 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <FileText className="h-5 w-5 text-blue-600" />
                <span className="text-blue-700 font-medium">New Contract</span>
              </button>
              
              <button 
                onClick={() => window.location.href = `/finance?tab=analytics&customerId=${selectedCustomer}`}
                className="flex items-center justify-center space-x-2 p-4 border border-purple-300 rounded-lg hover:bg-purple-50 transition-colors"
              >
                <PieChart className="h-5 w-5 text-purple-600" />
                <span className="text-purple-700 font-medium">View Analytics</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading financial data...</span>
          </div>
        </div>
      )}

      {/* No Customer Selected */}
      {!selectedCustomer && !loading && (
        <div className="bg-white rounded-lg shadow border p-6">
          <div className="text-center py-12">
            <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Customer</h3>
            <p className="text-gray-600 mb-6">
              Choose a customer from the dropdown above to view their financial summary
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
              <button 
                onClick={() => window.location.href = '/finance'}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Browse All Finances
              </button>
              <button 
                onClick={() => window.location.href = '/finance?tab=contracts'}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                View All Contracts
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Integration Information */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <ExternalLink className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Finance Module Integration</h4>
            <p className="text-blue-700 text-sm mb-4">
              This is a reference view of customer financial data. For complete financial management, 
              contract creation, payment processing, and detailed analytics, use the dedicated Finance Module.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="text-sm text-blue-700">
                <span className="font-medium">💰 Financial Management:</span> Invoicing, payments, accounting
              </div>
              <div className="text-sm text-blue-700">
                <span className="font-medium">📋 Contract Management:</span> Service contracts, terms, progress
              </div>
              <div className="text-sm text-blue-700">
                <span className="font-medium">📊 Analytics:</span> Financial reports, performance metrics
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialReference; 