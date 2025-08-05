import React from 'react';
import DashboardLayout from './DashboardLayout';
import { 
  KPIGroup, 
  ActivityTimeline, 
  SummaryTable, 
  QuickActionCard 
} from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { 
  DollarSign, 
  TrendingUp, 
  Receipt, 
  CreditCard, 
  FileText,
  PieChart,
  Calculator,
  Banknote,
  Plus,
  Eye,
  Download
} from 'lucide-react';

export const FinanceDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, error: kpisError, refetch: refetchKPIs } = useMockKPIs('finance');
  const { activities, loading: activitiesLoading, error: activitiesError } = useMockActivities('finance');
  const { events, chartData, loading: timelineLoading, error: timelineError } = useMockTimeline('finance');

  const breadcrumbs = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Finance Overview' }
  ];

  const filters = [
    {
      key: 'period',
      label: 'Period',
      type: 'select' as const,
      options: [
        { value: 'monthly', label: 'Monthly' },
        { value: 'quarterly', label: 'Quarterly' },
        { value: 'yearly', label: 'Yearly' }
      ]
    },
    {
      key: 'type',
      label: 'Transaction Type',
      type: 'select' as const,
      options: [
        { value: 'revenue', label: 'Revenue' },
        { value: 'expenses', label: 'Expenses' },
        { value: 'invoices', label: 'Invoices' },
        { value: 'payments', label: 'Payments' }
      ]
    }
  ];

  // Table columns for financial activities
  const activityColumns = [
    {
      key: 'module',
      title: 'Module',
      sortable: true,
      render: (value: string) => (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          {value}
        </span>
      )
    },
    {
      key: 'action',
      title: 'Action',
      sortable: true,
      className: 'font-medium text-gray-900'
    },
    {
      key: 'user',
      title: 'User',
      sortable: true
    },
    {
      key: 'timestamp',
      title: 'Time',
      sortable: true,
      render: (value: string) => new Date(value).toLocaleString()
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true
    }
  ];

  // Quick Actions
  const quickActions = [
    {
      title: 'Create Invoice',
      description: 'Generate a new customer invoice',
      icon: <FileText className="h-6 w-6" />,
      onClick: () => console.log('Create invoice'),
      color: 'green' as const,
      actionType: 'create' as const,
      variant: 'gradient' as const
    },
    {
      title: 'Payment Processing',
      description: 'Process pending payments',
      icon: <CreditCard className="h-6 w-6" />,
      onClick: () => console.log('Process payments'),
      color: 'blue' as const,
      actionType: 'navigate' as const,
      count: 12
    },
    {
      title: 'Financial Reports',
      description: 'View and generate reports',
      icon: <PieChart className="h-6 w-6" />,
      onClick: () => console.log('View reports'),
      color: 'purple' as const,
      actionType: 'view' as const
    },
    {
      title: 'Budget Analysis',
      description: 'Analyze budget vs actual',
      icon: <Calculator className="h-6 w-6" />,
      onClick: () => console.log('Budget analysis'),
      color: 'indigo' as const,
      actionType: 'navigate' as const
    },
    {
      title: 'Expense Tracking',
      description: 'Track and categorize expenses',
      icon: <Receipt className="h-6 w-6" />,
      onClick: () => console.log('Track expenses'),
      color: 'red' as const,
      actionType: 'navigate' as const,
      badge: '5'
    },
    {
      title: 'Cash Flow',
      description: 'Monitor cash flow trends',
      icon: <Banknote className="h-6 w-6" />,
      onClick: () => console.log('Cash flow'),
      color: 'yellow' as const,
      actionType: 'view' as const
    }
  ];

  // Helper function to get KPI icons
  const getKPIIcon = (kpiId: string) => {
    const iconMap = {
      'monthly-revenue': <DollarSign className="h-6 w-6" />,
      'outstanding-invoices': <FileText className="h-6 w-6" />,
      'profit-margin': <TrendingUp className="h-6 w-6" />,
      'cash-flow': <Banknote className="h-6 w-6" />
    };
    return iconMap[kpiId] || <DollarSign className="h-6 w-6" />;
  };

  return (
    <DashboardLayout
      title="Finance Dashboard"
      subtitle="Financial overview and management tools"
      breadcrumbs={breadcrumbs}
      filters={filters}
      showRefresh={true}
      showExport={true}
      onRefresh={refetchKPIs}
      onExport={() => console.log('Export financial data')}
    >
      <div className="space-y-8">
        {/* KPI Overview */}
        <section>
          <KPIGroup
            title="Financial Overview"
            subtitle="Key financial performance indicators"
            kpis={kpis.map(kpi => ({ ...kpi, icon: getKPIIcon(kpi.id) }))}
            loading={kpisLoading}
            error={kpisError || undefined}
            onRetry={refetchKPIs}
            columns={4}
            layout="grid"
          />
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h2>
            <p className="text-sm text-gray-600">Common financial tasks and shortcuts</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <QuickActionCard
                key={index}
                {...action}
              />
            ))}
          </div>
        </section>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Financial Activities */}
          <section>
            <SummaryTable
              title="Recent Transactions"
              subtitle="Latest financial activities and transactions"
              columns={activityColumns}
              data={activities}
              actions={[
                {
                  label: 'View Details',
                  icon: <Eye className="h-4 w-4" />,
                  onClick: (row: any) => console.log('View transaction', row),
                  color: 'blue' as const
                },
                {
                  label: 'Download',
                  icon: <Download className="h-4 w-4" />,
                  onClick: (row: any) => console.log('Download', row),
                  color: 'gray' as const
                }
              ]}
              loading={activitiesLoading}
              error={activitiesError || undefined}
              searchable={true}
              searchPlaceholder="Search transactions..."
              pageSize={8}
              onExport={() => console.log('Export transactions')}
            />
          </section>

          {/* Financial Timeline */}
          <section>
            <ActivityTimeline
              title="Financial Timeline"
              subtitle="Recent financial events and milestones"
              events={events}
              chartData={chartData}
              loading={timelineLoading}
              error={timelineError || undefined}
              viewMode="hybrid"
              maxEvents={10}
              showFilters={true}
              showExport={true}
              onEventClick={(event) => console.log('Financial event clicked', event)}
              onExport={() => console.log('Export financial timeline')}
            />
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FinanceDashboard; 