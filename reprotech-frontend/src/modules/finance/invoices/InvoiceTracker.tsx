import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  AlertCircle,
  DollarSign,
  FileText,
  Users,
  Building2,
  CreditCard,
  Target,
  Award,
  Activity,
  Eye,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Invoice,
  InvoiceStatus,
  Customer,
  PaymentMethod
} from '../types';

interface InvoiceTrackerProps {
  invoices: Invoice[];
  customers: Customer[];
  onRefresh: () => void;
  onExport: () => void;
  onViewInvoice: (invoice: Invoice) => void;
}

interface InvoiceMetrics {
  totalRevenue: number;
  totalProfit: number;
  averageMargin: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  paymentRate: number;
  averagePaymentTime: number;
}

interface StatusDistribution {
  status: InvoiceStatus;
  count: number;
  percentage: number;
  totalAmount: number;
}

interface CustomerMetrics {
  customerId: string;
  customerName: string;
  totalInvoices: number;
  totalAmount: number;
  avgAmount: number;
  paymentRate: number;
  lastInvoiceDate: Date;
}

export const InvoiceTracker: React.FC<InvoiceTrackerProps> = ({
  invoices,
  customers,
  onRefresh,
  onExport,
  onViewInvoice
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [metrics, setMetrics] = useState<InvoiceMetrics | null>(null);
  const [statusDistribution, setStatusDistribution] = useState<StatusDistribution[]>([]);
  const [customerMetrics, setCustomerMetrics] = useState<CustomerMetrics[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [overdueInvoices, setOverdueInvoices] = useState<Invoice[]>([]);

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

  // Filter invoices by date period
  const getFilteredInvoices = () => {
    const now = new Date();
    const periodStart = new Date();
    
    switch (selectedPeriod) {
      case '7d':
        periodStart.setDate(now.getDate() - 7);
        break;
      case '30d':
        periodStart.setDate(now.getDate() - 30);
        break;
      case '90d':
        periodStart.setDate(now.getDate() - 90);
        break;
      case '1y':
        periodStart.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return invoices.filter(invoice => 
      new Date(invoice.invoiceDate) >= periodStart
    );
  };

  // Calculate metrics
  useEffect(() => {
    const filteredInvoices = getFilteredInvoices();
    
    if (filteredInvoices.length === 0) {
      setMetrics({
        totalRevenue: 0,
        totalProfit: 0,
        averageMargin: 0,
        totalInvoices: 0,
        paidInvoices: 0,
        pendingInvoices: 0,
        overdueInvoices: 0,
        paymentRate: 0,
        averagePaymentTime: 0
      });
      return;
    }

    const totalRevenue = filteredInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
    const totalProfit = filteredInvoices.reduce((sum, invoice) => sum + calculateProfitability(invoice).profit, 0);
    const averageMargin = filteredInvoices.reduce((sum, invoice) => sum + calculateProfitability(invoice).margin, 0) / filteredInvoices.length;
    
    const paidInvoices = filteredInvoices.filter(inv => inv.status === InvoiceStatus.PAID).length;
    const pendingInvoices = filteredInvoices.filter(inv => inv.status === InvoiceStatus.PENDING).length;
    const overdueInvoices = filteredInvoices.filter(inv => inv.status === InvoiceStatus.OVERDUE).length;
    
    const paymentRate = (paidInvoices / filteredInvoices.length) * 100;
    
    // Calculate average payment time (mock calculation)
    const averagePaymentTime = 18; // Days (mock data)

    setMetrics({
      totalRevenue,
      totalProfit,
      averageMargin,
      totalInvoices: filteredInvoices.length,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      paymentRate,
      averagePaymentTime
    });

    // Calculate status distribution
    const statusCounts = filteredInvoices.reduce((acc, invoice) => {
      acc[invoice.status] = (acc[invoice.status] || 0) + 1;
      return acc;
    }, {} as Record<InvoiceStatus, number>);

    const statusDistribution: StatusDistribution[] = Object.entries(statusCounts).map(([status, count]) => {
      const statusInvoices = filteredInvoices.filter(inv => inv.status === status);
      const totalAmount = statusInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
      return {
        status: status as InvoiceStatus,
        count,
        percentage: (count / filteredInvoices.length) * 100,
        totalAmount
      };
    });

    setStatusDistribution(statusDistribution);

    // Calculate customer metrics
    const customerStats = customers.map(customer => {
      const customerInvoices = filteredInvoices.filter(inv => inv.customerId === customer.id);
      const totalAmount = customerInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
      const paidCount = customerInvoices.filter(inv => inv.status === InvoiceStatus.PAID).length;
      const paymentRate = customerInvoices.length > 0 ? (paidCount / customerInvoices.length) * 100 : 0;
      const lastInvoice = customerInvoices.sort((a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime())[0];
      
      return {
        customerId: customer.id,
        customerName: customer.customerName,
        totalInvoices: customerInvoices.length,
        totalAmount,
        avgAmount: customerInvoices.length > 0 ? totalAmount / customerInvoices.length : 0,
        paymentRate,
        lastInvoiceDate: lastInvoice ? new Date(lastInvoice.invoiceDate) : new Date()
      };
    }).filter(customer => customer.totalInvoices > 0)
      .sort((a, b) => b.totalAmount - a.totalAmount);

    setCustomerMetrics(customerStats);

    // Recent invoices
    const recent = filteredInvoices.sort((a, b) => 
      new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime()
    ).slice(0, 5);
    setRecentInvoices(recent);

    // Overdue invoices
    const overdue = filteredInvoices.filter(inv => inv.status === InvoiceStatus.OVERDUE);
    setOverdueInvoices(overdue);
  }, [invoices, customers, selectedPeriod]);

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
        return <FileText className="w-4 h-4 text-gray-500" />;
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Invoice Tracker</h2>
          <p className="text-gray-600">Monitor invoice performance and customer payments</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as '7d' | '30d' | '90d' | '1y')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <Button
            onClick={onRefresh}
            variant="secondary"
            size="sm"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={onExport}
            variant="secondary"
            size="sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">SAR {metrics.totalRevenue.toLocaleString()}</p>
                <p className="text-sm text-gray-500 mt-1">
                  <TrendingUp className="h-3 w-3 inline mr-1" />
                  +12.5% from last period
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Profit</p>
                <p className="text-2xl font-bold text-purple-600">SAR {metrics.totalProfit.toLocaleString()}</p>
                <p className="text-sm text-gray-500 mt-1">
                  <TrendingUp className="h-3 w-3 inline mr-1" />
                  Margin: {metrics.averageMargin.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Payment Rate</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.paymentRate.toFixed(1)}%</p>
                <p className="text-sm text-gray-500 mt-1">
                  <CheckCircle className="h-3 w-3 inline mr-1" />
                  {metrics.paidInvoices} of {metrics.totalInvoices} paid
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Payment Time</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.averagePaymentTime} days</p>
                <p className="text-sm text-gray-500 mt-1">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {metrics.overdueInvoices} overdue
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Activity className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Invoice Status Distribution</h3>
          <div className="space-y-3">
            {statusDistribution.map((item) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center">
                  {getStatusIcon(item.status)}
                  <span className="ml-2 text-sm font-medium text-gray-700">{item.status}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{item.count} invoices</p>
                    <p className="text-xs text-gray-500">SAR {item.totalAmount.toLocaleString()}</p>
                  </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        item.status === InvoiceStatus.PAID ? 'bg-green-500' :
                        item.status === InvoiceStatus.PENDING ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-12">{item.percentage.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Customers</h3>
          <div className="space-y-3">
            {customerMetrics.slice(0, 5).map((customer) => (
              <div key={customer.customerId} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Building2 className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{customer.customerName}</p>
                    <p className="text-xs text-gray-500">{customer.totalInvoices} invoices</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">SAR {customer.totalAmount.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">{customer.paymentRate.toFixed(1)}% paid</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Invoices</h3>
          <div className="space-y-3">
            {recentInvoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FileText className="h-4 w-4 text-gray-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</p>
                    <p className="text-xs text-gray-500">{invoice.customerName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">SAR {invoice.totalAmount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{new Date(invoice.invoiceDate).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                    {invoice.status}
                  </span>
                  <button
                    onClick={() => onViewInvoice(invoice)}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Overdue Invoices */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Overdue Invoices
            {overdueInvoices.length > 0 && (
              <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {overdueInvoices.length}
              </span>
            )}
          </h3>
          <div className="space-y-3">
            {overdueInvoices.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <p className="text-gray-600">No overdue invoices</p>
              </div>
            ) : (
              overdueInvoices.slice(0, 5).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</p>
                      <p className="text-xs text-gray-500">{invoice.customerName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">SAR {invoice.totalAmount.toLocaleString()}</p>
                      <p className="text-xs text-red-600">
                        Due: {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => onViewInvoice(invoice)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Payment Method Distribution */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method Distribution</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.values(PaymentMethod).map((method) => {
            const methodInvoices = invoices.filter(inv => inv.paymentMethod === method);
            const methodTotal = methodInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
            const methodPercentage = invoices.length > 0 ? (methodInvoices.length / invoices.length) * 100 : 0;
            
            return (
              <div key={method} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 text-gray-600 mr-2" />
                    <span className="text-sm font-medium text-gray-700">{method}</span>
                  </div>
                  <span className="text-sm text-gray-500">{methodPercentage.toFixed(1)}%</span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">{methodInvoices.length} invoices</p>
                  <p className="text-sm font-medium text-gray-900">SAR {methodTotal.toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default InvoiceTracker; 