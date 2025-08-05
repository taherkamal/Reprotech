import React from 'react';
import StatCard, { StatCardProps } from './StatCard';

export interface KPIGroupProps {
  title?: string;
  subtitle?: string;
  kpis: (StatCardProps & { id: string })[];
  layout?: 'grid' | 'horizontal' | 'vertical' | 'masonry';
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  spacing?: 'tight' | 'normal' | 'loose';
  showBorder?: boolean;
  backgroundColor?: 'white' | 'gray' | 'transparent';
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  className?: string;
}

export const KPIGroup: React.FC<KPIGroupProps> = ({
  title,
  subtitle,
  kpis,
  layout = 'grid',
  columns = 4,
  spacing = 'normal',
  showBorder = false,
  backgroundColor = 'transparent',
  loading = false,
  error,
  onRetry,
  className = ''
}) => {
  // Spacing mappings
  const spacingClasses = {
    tight: 'gap-3',
    normal: 'gap-4',
    loose: 'gap-6'
  };

  // Background mappings
  const backgroundClasses = {
    white: 'bg-white',
    gray: 'bg-gray-50',
    transparent: 'bg-transparent'
  };

  // Layout mappings
  const getLayoutClasses = () => {
    switch (layout) {
      case 'horizontal':
        return `flex ${spacingClasses[spacing]} overflow-x-auto`;
      case 'vertical':
        return `flex flex-col ${spacingClasses[spacing]}`;
      case 'masonry':
        return `columns-1 sm:columns-2 lg:columns-${Math.min(columns, 4)} ${spacingClasses[spacing]}`;
      case 'grid':
      default:
        return `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(columns, 6)} ${spacingClasses[spacing]}`;
    }
  };

  // Responsive column classes
  const getResponsiveColumns = () => {
    if (layout !== 'grid') return '';
    
    switch (columns) {
      case 1:
        return 'lg:grid-cols-1';
      case 2:
        return 'lg:grid-cols-2';
      case 3:
        return 'lg:grid-cols-3';
      case 4:
        return 'lg:grid-cols-4';
      case 5:
        return 'lg:grid-cols-5';
      case 6:
        return 'lg:grid-cols-6';
      default:
        return 'lg:grid-cols-4';
    }
  };

  // Loading skeleton
  const renderLoadingSkeleton = () => {
    const skeletonCount = layout === 'horizontal' ? Math.min(kpis.length || 4, 8) : (kpis.length || 4);
    
    return (
      <div className={getLayoutClasses()}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <StatCard
            key={index}
            title=""
            value=""
            loading={true}
          />
        ))}
      </div>
    );
  };

  // Error state
  const renderError = () => (
    <div className="text-center py-8">
      <div className="mx-auto h-12 w-12 text-red-400 mb-4">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L4.316 18.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load KPIs</h3>
      <p className="text-sm text-gray-500 mb-4">{error}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Try Again
        </button>
      )}
    </div>
  );

  // Empty state
  const renderEmpty = () => (
    <div className="text-center py-8">
      <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">No KPIs available</h3>
      <p className="text-sm text-gray-500">There are no metrics to display at this time.</p>
    </div>
  );

  const containerClasses = `
    ${backgroundClasses[backgroundColor]}
    ${showBorder ? 'border border-gray-200 rounded-lg p-6' : ''}
    ${className}
  `;

  return (
    <div className={containerClasses}>
      {/* Header */}
      {(title || subtitle) && (
        <div className="mb-6">
          {title && (
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-sm text-gray-600">
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Content */}
      {loading ? (
        renderLoadingSkeleton()
      ) : error ? (
        renderError()
      ) : kpis.length === 0 ? (
        renderEmpty()
      ) : (
        <div className={`${getLayoutClasses()} ${getResponsiveColumns()}`}>
          {kpis.map((kpi) => {
            const { id, ...kpiProps } = kpi;
            return (
              <div
                key={id}
                className={layout === 'masonry' ? 'break-inside-avoid mb-4' : ''}
              >
                <StatCard {...kpiProps} />
              </div>
            );
          })}
        </div>
      )}

      {/* Horizontal scroll indicators for mobile */}
      {layout === 'horizontal' && kpis.length > 0 && !loading && !error && (
        <div className="flex justify-center mt-4 sm:hidden">
          <div className="flex space-x-2">
            {kpis.map((_, index) => (
              <div
                key={index}
                className="w-2 h-2 rounded-full bg-gray-300"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default KPIGroup; 