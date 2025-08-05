import React, { useState, useEffect } from 'react';
import { AgingSummary, LedgerEntry } from '../types/ledgerTypes';
import { ledgerService } from '../services/ledgerService';
import { agingCalculationService } from '../services/agingCalculationService';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Calendar, 
  AlertTriangle, 
  Clock, 
  DollarSign, 
  FileText, 
  Download, 
  RefreshCw,
  TrendingUp,
  Users,
  Building,
  Eye
} from 'lucide-react';

interface AgingReportProps {
  entityType?: 'Customer' | 'Supplier';
  onViewDetails?: (entries: LedgerEntry[]) => void;
}

const AgingReport: React.FC<AgingReportProps> = ({ 
  entityType = 'Customer',
  onViewDetails 
}) => {
  const [agingSummary, setAgingSummary] = useState<AgingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);
  const [agingTrends, setAgingTrends] = useState<any[]>([]);
  const [entityRankings, setEntityRankings] = useState<any[]>([]);

  const loadAgingData = async () => {
    try {
      setLoading(true);
      const entries = await ledgerService.getLedgerByEntityType(entityType);
      const summary = agingCalculationService.getAgingSummary(entries);
      const trends = agingCalculationService.getAgingTrends(entries, 6);
      const rankings = agingCalculationService.getEntityAgingRanking(entries, entityType);
      
      setAgingSummary(summary);
      setAgingTrends(trends);
      setEntityRankings(rankings);
    } catch (error) {
      console.error('Error loading aging data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgingData();
  }, [entityType]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount);
  };

  const pieChartData = agingSummary ? [
    { name: 'Current (0-30 days)', value: agingSummary.current.total, color: '#10B981' },
    { name: 'Overdue (31-60 days)', value: agingSummary.overdue30.total, color: '#F59E0B' },
    { name: 'Overdue (61-90 days)', value: agingSummary.overdue60.total, color: '#EF4444' },
    { name: 'Overdue (91-120 days)', value: agingSummary.overdue90.total, color: '#B91C1C' },
    { name: 'Overdue (120+ days)', value: agingSummary.overdue120plus.total, color: '#7F1D1D' }
  ].filter(item => item.value > 0) : [];

  const barChartData = agingSummary ? [
    { bucket: 'Current', amount: agingSummary.current.total, count: agingSummary.current.count },
    { bucket: '31-60 days', amount: agingSummary.overdue30.total, count: agingSummary.overdue30.count },
    { bucket: '61-90 days', amount: agingSummary.overdue60.total, count: agingSummary.overdue60.count },
    { bucket: '91-120 days', amount: agingSummary.overdue90.total, count: agingSummary.overdue90.count },
    { bucket: '120+ days', amount: agingSummary.overdue120plus.total, count: agingSummary.overdue120plus.count }
  ] : [];

  const handleBucketClick = (bucketName: string, entries: LedgerEntry[]) => {
    setSelectedBucket(bucketName);
    onViewDetails?.(entries);
  };

  const exportAgingReport = () => {
    if (!agingSummary) return;

    const exportData = agingCalculationService.formatAgingForExport(agingSummary);
    const csvContent = [
      ['Aging Bucket', 'Amount', 'Count', 'Percentage'],
      ...exportData.map(item => [
        item.bucket,
        item.amount.toString(),
        item.count.toString(),
        `${item.percentage.toFixed(2)}%`
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aging-report-${entityType.toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!agingSummary) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No aging data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          {entityType === 'Customer' ? (
            <Users className="w-8 h-8 text-blue-600" />
          ) : (
            <Building className="w-8 h-8 text-green-600" />
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {entityType} Aging Report
            </h1>
            <p className="text-gray-600">
              Analyze overdue amounts and aging patterns for better credit control
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadAgingData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={exportAgingReport}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pending Amount</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(agingSummary.totalPending)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Overdue</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(agingSummary.totalOverdue)}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue &gt;30 days</p>
              <p className="text-2xl font-bold text-yellow-600">
                {formatCurrency(agingSummary.overdue30.total)}
              </p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Critical &gt;120 days</p>
              <p className="text-2xl font-bold text-red-800">
                {formatCurrency(agingSummary.overdue120plus.total)}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-800" />
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Aging Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aging Bucket
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Count
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { name: 'Current (0-30 days)', data: agingSummary.current, color: 'text-green-600' },
                { name: 'Overdue (31-60 days)', data: agingSummary.overdue30, color: 'text-yellow-600' },
                { name: 'Overdue (61-90 days)', data: agingSummary.overdue60, color: 'text-orange-600' },
                { name: 'Overdue (91-120 days)', data: agingSummary.overdue90, color: 'text-red-600' },
                { name: 'Overdue (120+ days)', data: agingSummary.overdue120plus, color: 'text-red-800' }
              ].map((bucket, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {bucket.name}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${bucket.color}`}>
                    {formatCurrency(bucket.data.total)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {bucket.data.count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {agingSummary.totalPending > 0 
                      ? `${((bucket.data.total / agingSummary.totalPending) * 100).toFixed(1)}%`
                      : '0%'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleBucketClick(bucket.name, bucket.data.entries)}
                      className="text-blue-600 hover:text-blue-700"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Aging Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Aging Analysis</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="bucket" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'amount') return formatCurrency(Number(value));
                  return value;
                }}
              />
              <Legend />
              <Bar dataKey="amount" fill="#3B82F6" name="Amount" />
              <Bar dataKey="count" fill="#10B981" name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Entity Rankings */}
      {entityRankings.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Top Overdue {entityType}s
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {entityType} Name
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Overdue
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Count
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Days
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Worst Days
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {entityRankings.slice(0, 10).map((entity, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {entity.entityName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-medium">
                      {formatCurrency(entity.totalOverdue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {entity.overdueCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {entity.averageDaysOverdue.toFixed(0)} days
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600">
                      {entity.worstOverdueDays} days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Aging Trends */}
      {agingTrends.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Aging Trends (6 Months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={agingTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'totalOverdue' || name === 'averageAmount') {
                    return formatCurrency(Number(value));
                  }
                  return value;
                }}
              />
              <Legend />
              <Bar dataKey="totalOverdue" fill="#EF4444" name="Total Overdue" />
              <Bar dataKey="overdueCount" fill="#F59E0B" name="Overdue Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default AgingReport; 