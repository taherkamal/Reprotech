import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  BarChart3,
  PieChart,
  Calendar,
  Users,
  Building2,
  FileText,
  RefreshCw,
  Plus,
  Download,
  Target,
  Award,
  Activity,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
// Updated imports to use shared types
import {
  Customer,
  Invoice,
  Payment
} from '@/shared/types';

interface PaymentDashboardProps {
  payments: Payment[];
  customers: Customer[];
  invoices: Invoice[];
  onCreatePayment: () => void;
  onEditPayment: (payment: Payment) => void;
  onViewPayment: (payment: Payment) => void;
  onRefresh: () => void;
  onExport: () => void;
}

interface PaymentMetrics {
  totalPayments: number;
  totalAmount: number;
  completedPayments: number;
  pendingPayments: number;
  failedPayments: number;
  averagePaymentAmount: number;
  monthlyGrowth: number;
  collectionRate: number;
}

interface PaymentMethodStats {
  method: string;
  count: number;
  amount: number;
  percentage: number;
}

export const PaymentDashboard: React.FC<PaymentDashboardProps> = ({
  payments,
  customers,
  invoices,
  onCreatePayment,
  onEditPayment,
  onViewPayment,
  onRefresh,
  onExport
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [metrics, setMetrics] = useState<PaymentMetrics | null>(null);
  const [methodStats, setMethodStats] = useState<PaymentMethodStats[]>([]);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [topCustomers, setTopCustomers] = useState<{ customerId: string; customerName: string; totalAmount: number; paymentCount: number }[]>([]);

  // Filter payments by period
  const getFilteredPayments = () => {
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
    
    return payments.filter(payment => 
      new Date(payment.paymentDate) >= periodStart
    );
  };

  // Calculate metrics
  useEffect(() => {
    const filteredPayments = getFilteredPayments();
    
    if (filteredPayments.length === 0) {
      setMetrics({
        totalPayments: 0,
        totalAmount: 0,
        completedPayments: 0,
        pendingPayments: 0,
        failedPayments: 0,
        averagePaymentAmount: 0,
        monthlyGrowth: 0,
        collectionRate: 0
      });
      setMethodStats([]);
      setRecentPayments([]);
      setTopCustomers([]);
      return;
    }

    const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const completedPayments = filteredPayments.filter(p => p.status === 'Completed').length;
    const pendingPayments = filteredPayments.filter(p => p.status === 'Pending').length;
    const failedPayments = filteredPayments.filter(p => p.status === 'Failed').length;
    const averagePaymentAmount = totalAmount / filteredPayments.length;
    
    // Calculate monthly growth (mock calculation)
    const monthlyGrowth = 12.5; // Placeholder
    
    // Calculate collection rate (completed / total)
    const collectionRate = (completedPayments / filteredPayments.length) * 100;

    setMetrics({
      totalPayments: filteredPayments.length,
      totalAmount,
      completedPayments,
      pendingPayments,
      failedPayments,
      averagePaymentAmount,
      monthlyGrowth,
      collectionRate
    });

    // Calculate payment method statistics
    const methodCounts = filteredPayments.reduce((acc, payment) => {
      const method = payment.paymentMethod || 'Unknown';
      acc[method] = (acc[method] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const methodAmounts = filteredPayments.reduce((acc, payment) => {
      const method = payment.paymentMethod || 'Unknown';
      acc[method] = (acc[method] || 0) + payment.amount;
      return acc;
    }, {} as Record<string, number>);

    const methodStats: PaymentMethodStats[] = Object.entries(methodCounts).map(([method, count]) => ({
      method,
      count,
      amount: methodAmounts[method] || 0,
      percentage: (count / filteredPayments.length) * 100
    }));

    setMethodStats(methodStats);

    // Get recent payments
    const recent = filteredPayments
      .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
      .slice(0, 5);
    setRecentPayments(recent);

    // Calculate top customers
    const customerTotals = filteredPayments.reduce((acc, payment) => {
      const customerId = payment.customerId || 'Unknown';
      const customerName = payment.customerName || 'Unknown Customer';
      
      if (!acc[customerId]) {
        acc[customerId] = {
          customerId,
          customerName,
          totalAmount: 0,
          paymentCount: 0
        };
      }
      acc[customerId].totalAmount += payment.amount;
      acc[customerId].paymentCount += 1;
      return acc;
    }, {} as Record<string, { customerId: string; customerName: string; totalAmount: number; paymentCount: number }>);

    const topCustomers = Object.values(customerTotals)
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5);
    setTopCustomers(topCustomers);
  }, [payments, selectedPeriod]);

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'Pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'Failed':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get payment method icon
  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'Bank Transfer':
        return <Building2 className="w-4 h-4" />;
      case 'Credit Card':
        return <CreditCard className="w-4 h-4" />;
      case 'Check':
        return <FileText className="w-4 h-4" />;
      case 'Cash':
        return <DollarSign className="w-4 h-4" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment Dashboard</h2>
          <p className="text-gray-600">Monitor payment collection and performance</p>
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
          <Button
            onClick={onCreatePayment}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            Record Payment
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Payments</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalPayments}</p>
                <p className="text-sm text-gray-500 mt-1">
                  <TrendingUp className="h-3 w-3 inline mr-1" />
                  +{metrics.monthlyGrowth}% this month
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-green-600">SAR {metrics.totalAmount.toLocaleString()}</p>
                <p className="text-sm text-gray-500 mt-1">
                  <TrendingUp className="h-3 w-3 inline mr-1" />
                  Avg: SAR {metrics.averagePaymentAmount.toLocaleString()}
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
                <p className="text-sm font-medium text-gray-600">Collection Rate</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.collectionRate.toFixed(1)}%</p>
                <p className="text-sm text-gray-500 mt-1">
                  <CheckCircle className="h-3 w-3 inline mr-1" />
                  {metrics.completedPayments} completed
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Payments</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.pendingPayments}</p>
                <p className="text-sm text-gray-500 mt-1">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {metrics.failedPayments} failed
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Activity className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Method Distribution */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>
          <div className="space-y-3">
            {methodStats.map((stat) => (
              <div key={stat.method} className="flex items-center justify-between">
                <div className="flex items-center">
                  {getPaymentMethodIcon(stat.method)}
                  <span className="ml-2 text-sm font-medium text-gray-700">{stat.method}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{stat.count} payments</p>
                    <p className="text-xs text-gray-500">SAR {stat.amount.toLocaleString()}</p>
                  </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-blue-500"
                      style={{ width: `${stat.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-12">{stat.percentage.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Paying Customers</h3>
          <div className="space-y-3">
            {topCustomers.map((customer, index) => (
              <div key={customer.customerId} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">#{index + 1}</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{customer.customerName}</p>
                    <p className="text-xs text-gray-500">{customer.paymentCount} payments</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">SAR {customer.totalAmount.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">
                    Avg: SAR {(customer.totalAmount / customer.paymentCount).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payments */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
          <Button
            variant="secondary"
            size="sm"
          >
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {recentPayments.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No recent payments found</p>
            </div>
          ) : (
            recentPayments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    {getPaymentMethodIcon(payment.paymentMethod || 'Unknown')}
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">{payment.customerName || 'Unknown Customer'}</p>
                    <p className="text-xs text-gray-500">
                      {payment.invoiceNumber ? `Invoice: ${payment.invoiceNumber}` : 'General Payment'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">SAR {payment.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(payment.status)}
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}>
                      {payment.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onViewPayment(payment)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                      title="View Payment"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onEditPayment(payment)}
                      className="text-green-600 hover:text-green-800 transition-colors"
                      title="Edit Payment"
                    >
                      <FileText className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Payment Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">Completed Payments</p>
              <p className="text-2xl font-bold text-green-900">{metrics?.completedPayments || 0}</p>
              <p className="text-sm text-green-600 mt-1">
                Success Rate: {metrics ? ((metrics.completedPayments / metrics.totalPayments) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-800">Pending Payments</p>
              <p className="text-2xl font-bold text-yellow-900">{metrics?.pendingPayments || 0}</p>
              <p className="text-sm text-yellow-600 mt-1">
                Awaiting Processing
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-red-50 p-6 rounded-lg border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-800">Failed Payments</p>
              <p className="text-2xl font-bold text-red-900">{metrics?.failedPayments || 0}</p>
              <p className="text-sm text-red-600 mt-1">
                Requires Attention
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDashboard; 