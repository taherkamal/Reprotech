import React, { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';

// Lazy load heavy components
const ServiceManagement = lazy(() => import('../services-management/ServiceManagement'));
const EnhancedInvoicing = lazy(() => import('../invoices/EnhancedInvoicing'));
const AdvancedFinancialAnalytics = lazy(() => import('../analytics/AdvancedFinancialAnalytics'));
const ContractManagement = lazy(() => import('../contract/ContractManagement'));
const LedgerCustomerView = lazy(() => import('../ledger/LedgerCustomerView'));
const LedgerSupplierView = lazy(() => import('../ledger/LedgerSupplierView'));
const CostCenterAnalyticsDashboard = lazy(() => import('../cost-center/CostCenterAnalytics'));
const PayrollLedgerSync = lazy(() => import('../ledger/PayrollLedgerSync'));
const ExpenseClaimsManagement = lazy(() => import('../components/ExpenseClaimsManagement'));
const PaymentsDashboard = lazy(() => import('../payments/PaymentsDashboard'));

// Loading component
const LoadingSpinner: React.FC<{ componentName?: string }> = ({ componentName = 'component' }) => (
  <div className="flex items-center justify-center h-64">
    <div className="text-center">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
      <p className="text-gray-600">Loading {componentName}...</p>
    </div>
  </div>
);

// Error boundary for lazy loaded components
class LazyErrorBoundary extends React.Component<
  { children: React.ReactNode; componentName: string },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; componentName: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`Error loading ${this.props.componentName}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 mb-2">
              <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 18.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-red-900 mb-2">Failed to load {this.props.componentName}</h3>
            <p className="text-sm text-red-700 mb-4">Please try refreshing the page.</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component wrapper for lazy loading
const withLazyLoading = <P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) => {
  return React.forwardRef<any, P>((props, ref) => (
    <LazyErrorBoundary componentName={componentName}>
      <Suspense fallback={<LoadingSpinner componentName={componentName} />}>
        <Component {...props} ref={ref} />
      </Suspense>
    </LazyErrorBoundary>
  ));
};

// Lazy wrapped components
export const LazyServiceManagement = withLazyLoading(ServiceManagement, 'Service Management');
export const LazyEnhancedInvoicing = withLazyLoading(EnhancedInvoicing, 'Enhanced Invoicing');
export const LazyAdvancedFinancialAnalytics = withLazyLoading(AdvancedFinancialAnalytics, 'Advanced Analytics');
export const LazyContractManagement = withLazyLoading(ContractManagement, 'Contract Management');
export const LazyLedgerCustomerView = withLazyLoading(LedgerCustomerView, 'Customer Ledger');
export const LazyLedgerSupplierView = withLazyLoading(LedgerSupplierView, 'Supplier Ledger');
export const LazyCostCenterAnalyticsDashboard = withLazyLoading(CostCenterAnalyticsDashboard, 'Cost Center Analytics');
export const LazyPayrollLedgerSync = withLazyLoading(PayrollLedgerSync, 'Payroll Sync');
export const LazyExpenseClaimsManagement = withLazyLoading(ExpenseClaimsManagement, 'Expense Claims');
export const LazyPaymentsDashboard = withLazyLoading(PaymentsDashboard, 'Payments Dashboard');

// Performance monitoring hook
export const usePerformanceMonitor = (componentName: string) => {
  React.useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      
      if (loadTime > 1000) {
        console.warn(`${componentName} took ${loadTime.toFixed(2)}ms to load (>1s threshold)`);
      } else {
        console.log(`${componentName} loaded in ${loadTime.toFixed(2)}ms`);
      }
    };
  }, [componentName]);
};

// Memory usage monitoring
export const useMemoryMonitor = () => {
  React.useEffect(() => {
    const checkMemory = () => {
      if ('memory' in performance) {
        const memInfo = (performance as any).memory;
        const usedMB = Math.round(memInfo.usedJSHeapSize / 1048576);
        const totalMB = Math.round(memInfo.totalJSHeapSize / 1048576);
        
        console.log(`Memory usage: ${usedMB}MB / ${totalMB}MB`);
        
        if (usedMB > 100) {
          console.warn(`High memory usage detected: ${usedMB}MB`);
        }
      }
    };
    
    const interval = setInterval(checkMemory, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
};

export default {
  LazyServiceManagement,
  LazyEnhancedInvoicing,
  LazyAdvancedFinancialAnalytics,
  LazyContractManagement,
  LazyLedgerCustomerView,
  LazyLedgerSupplierView,
  LazyCostCenterAnalyticsDashboard,
  LazyPayrollLedgerSync,
  LazyExpenseClaimsManagement,
  LazyPaymentsDashboard,
  usePerformanceMonitor,
  useMemoryMonitor
}; 