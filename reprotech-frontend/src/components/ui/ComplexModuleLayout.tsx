import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  BarChart3, 
  Filter, 
  Search, 
  Download, 
  Upload, 
  Settings, 
  More, 
  Eye,
  EyeOff,
  Grid,
  List,
  Columns,
  Maximize2,
  Minimize2,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Plus,
  Minus,
  Edit,
  Trash2,
  Star,
  Bookmark,
  Tag,
  Filter as FilterIcon,
  SortAsc,
  SortDesc,
  RefreshCw,
  Save,
  Calendar,
  Clock,
  User,
  Users,
  Building,
  MapPin,
  Phone,
  Mail,
  Globe,
  DollarSign,
  Percent,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  AlertTriangle,
  CheckCircle,
  Info,
  HelpCircle,
  ExternalLink,
  Copy,
  Share,
  Print,
  FileText,
  Image,
  Paperclip,
  Mic,
  Camera,
  QrCode,
  ScanLine,
  Layers,
  Package,
  Truck,
  CreditCard,
  Receipt,
  Wallet,
  Target,
  Award,
  Flag,
  Bell,
  Hash,
  AtSign,
  Link,
  Loader2
} from 'lucide-react';
import { 
  useDesignSystem, 
  useMobileDetection, 
  Typography, 
  Surface, 
  ResponsiveContainer, 
  ResponsiveGrid,
  useAnimation 
} from './DesignSystem';
import { Button } from './Button';
import { MobileTabs, MobileHeader, MobileActionSheet, MobileBottomSheet } from './MobileOptimizedLayout';
import { cn } from '@/lib/utils';

// =============================================================================
// COMPLEX MODULE INTERFACES
// =============================================================================

interface ModuleAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'secondary' | 'destructive';
  disabled?: boolean;
  loading?: boolean;
  badge?: number;
  tooltip?: string;
}

interface ModuleFilter {
  id: string;
  label: string;
  type: 'search' | 'select' | 'date' | 'dateRange' | 'checkbox' | 'radio' | 'number' | 'custom';
  value?: any;
  options?: Array<{ value: string; label: string; icon?: React.ReactNode }>;
  placeholder?: string;
  onChange: (value: any) => void;
  clearable?: boolean;
  disabled?: boolean;
  width?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

interface ModuleColumn {
  id: string;
  label: string;
  sortable?: boolean;
  resizable?: boolean;
  width?: number | string;
  minWidth?: number;
  maxWidth?: number;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: any) => React.ReactNode;
  className?: string;
}

interface ModuleTab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number;
  disabled?: boolean;
  component?: React.ReactNode;
  actions?: ModuleAction[];
  filters?: ModuleFilter[];
  description?: string;
}

interface ModuleStats {
  label: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
    label?: string;
  };
  icon?: React.ReactNode;
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray';
  onClick?: () => void;
}

interface ComplexModuleLayoutProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  tabs: ModuleTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  stats?: ModuleStats[];
  globalActions?: ModuleAction[];
  globalFilters?: ModuleFilter[];
  showSearch?: boolean;
  searchPlaceholder?: string;
  onGlobalSearch?: (query: string) => void;
  loading?: boolean;
  className?: string;
  children?: React.ReactNode;
}

// =============================================================================
// STATS CARD COMPONENT
// =============================================================================

interface StatsCardProps {
  stat: ModuleStats;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const StatsCard: React.FC<StatsCardProps> = ({ stat, onClick, size = 'md' }) => {
  const { isMobile } = useMobileDetection();
  const animation = useAnimation({ type: 'scaleIn', duration: 'fast' });

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    gray: 'bg-gray-50 text-gray-600 border-gray-200',
  };

  const getChangeIcon = (type: 'increase' | 'decrease' | 'neutral') => {
    switch (type) {
      case 'increase':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'decrease':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <Surface
      interactive={!!onClick}
      className={cn(
        'border',
        sizeClasses[size],
        colorClasses[stat.color || 'blue'],
        onClick && 'cursor-pointer',
        animation.className
      )}
      style={animation.style}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <Typography 
            variant={isMobile ? 'caption' : 'body2'} 
            color="secondary" 
            className="font-medium"
          >
            {stat.label}
          </Typography>
          <Typography 
            variant={isMobile ? 'h6' : 'h5'} 
            className="font-bold mt-1"
          >
            {stat.value}
          </Typography>
          
          {stat.change && (
            <div className="flex items-center space-x-1 mt-2">
              {getChangeIcon(stat.change.type)}
              <Typography variant="caption" color="secondary">
                {stat.change.value > 0 ? '+' : ''}{stat.change.value}%
                {stat.change.label && ` ${stat.change.label}`}
              </Typography>
            </div>
          )}
        </div>
        
        {stat.icon && (
          <div className="flex-shrink-0 ml-3">
            {stat.icon}
          </div>
        )}
      </div>
    </Surface>
  );
};

// =============================================================================
// FILTER BAR COMPONENT
// =============================================================================

interface FilterBarProps {
  filters: ModuleFilter[];
  showFilters: boolean;
  onToggleFilters: () => void;
  onClearFilters: () => void;
  className?: string;
}

const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  showFilters,
  onToggleFilters,
  onClearFilters,
  className,
}) => {
  const { isMobile } = useMobileDetection();
  const [searchQuery, setSearchQuery] = useState('');

  const activeFiltersCount = filters.filter(filter => {
    if (filter.type === 'search') return Boolean(filter.value);
    if (filter.type === 'checkbox') return filter.value;
    return filter.value !== undefined && filter.value !== null && filter.value !== '';
  }).length;

  const renderFilter = (filter: ModuleFilter) => {
    const widthClasses = {
      sm: 'w-32',
      md: 'w-48',
      lg: 'w-64',
      xl: 'w-80',
      full: 'w-full',
    };

    switch (filter.type) {
      case 'search':
        return (
          <div className={cn('relative', widthClasses[filter.width || 'md'])}>
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={filter.value || ''}
              onChange={(e) => filter.onChange(e.target.value)}
              placeholder={filter.placeholder || 'Search...'}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        );
      
      case 'select':
        return (
          <select
            value={filter.value || ''}
            onChange={(e) => filter.onChange(e.target.value)}
            className={cn(
              'px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
              widthClasses[filter.width || 'md']
            )}
            disabled={filter.disabled}
          >
            <option value="">{filter.placeholder || 'Select...'}</option>
            {filter.options?.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      case 'date':
        return (
          <div className={cn('relative', widthClasses[filter.width || 'md'])}>
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="date"
              value={filter.value || ''}
              onChange={(e) => filter.onChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={filter.disabled}
            />
          </div>
        );
      
      case 'checkbox':
        return (
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filter.value || false}
              onChange={(e) => filter.onChange(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={filter.disabled}
            />
            <span className="text-sm font-medium text-gray-700">{filter.label}</span>
          </label>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Filter Toggle */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleFilters}
          leftIcon={<FilterIcon className="h-4 w-4" />}
          rightIcon={showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        >
          Filters
          {activeFiltersCount > 0 && (
            <span className="ml-2 bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </Button>
        
        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            leftIcon={<X className="h-4 w-4" />}
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Filter Controls */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
          {filters.map(filter => (
            <div key={filter.id} className="space-y-2">
              <Typography variant="caption" className="font-medium text-gray-700">
                {filter.label}
              </Typography>
              {renderFilter(filter)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// ACTION BAR COMPONENT
// =============================================================================

interface ActionBarProps {
  actions: ModuleAction[];
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const ActionBar: React.FC<ActionBarProps> = ({ actions, align = 'right', className }) => {
  const { isMobile } = useMobileDetection();
  const [showMoreActions, setShowMoreActions] = useState(false);

  const visibleActions = isMobile ? actions.slice(0, 2) : actions.slice(0, 4);
  const hiddenActions = isMobile ? actions.slice(2) : actions.slice(4);

  const alignClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
  };

  return (
    <div className={cn('flex items-center space-x-2', alignClasses[align], className)}>
      {visibleActions.map(action => (
        <Button
          key={action.id}
          variant={action.variant || 'default'}
          size={isMobile ? 'sm' : 'md'}
          onClick={action.onClick}
          disabled={action.disabled}
          loading={action.loading}
          leftIcon={action.icon}
          title={action.tooltip}
        >
          {!isMobile && action.label}
          {action.badge && (
            <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
              {action.badge}
            </span>
          )}
        </Button>
      ))}
      
      {hiddenActions.length > 0 && (
        <>
          <Button
            variant="ghost"
            size={isMobile ? 'sm' : 'md'}
            onClick={() => setShowMoreActions(true)}
            leftIcon={<More className="h-4 w-4" />}
          >
            {!isMobile && 'More'}
          </Button>
          
          <MobileActionSheet
            isOpen={showMoreActions}
            onClose={() => setShowMoreActions(false)}
            title="More Actions"
            actions={hiddenActions.map(action => ({
              id: action.id,
              label: action.label,
              icon: action.icon,
              onClick: action.onClick,
              variant: action.variant,
              disabled: action.disabled,
            }))}
          />
        </>
      )}
    </div>
  );
};

// =============================================================================
// MAIN COMPLEX MODULE LAYOUT
// =============================================================================

export const ComplexModuleLayout: React.FC<ComplexModuleLayoutProps> = ({
  title,
  description,
  icon,
  tabs,
  activeTab,
  onTabChange,
  stats = [],
  globalActions = [],
  globalFilters = [],
  showSearch = false,
  searchPlaceholder = 'Search...',
  onGlobalSearch,
  loading = false,
  className,
  children,
}) => {
  const { isMobile } = useMobileDetection();
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeTabData = tabs.find(tab => tab.id === activeTab);
  const allActions = [...globalActions, ...(activeTabData?.actions || [])];
  const allFilters = [...globalFilters, ...(activeTabData?.filters || [])];

  const handleGlobalSearch = useCallback((query: string) => {
    setSearchQuery(query);
    onGlobalSearch?.(query);
  }, [onGlobalSearch]);

  const handleClearFilters = useCallback(() => {
    allFilters.forEach(filter => {
      filter.onChange(filter.type === 'checkbox' ? false : '');
    });
    setSearchQuery('');
    onGlobalSearch?.('');
  }, [allFilters, onGlobalSearch]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <ResponsiveContainer>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {icon && <div className="flex-shrink-0">{icon}</div>}
            <div>
              <Typography variant="h2" className="font-bold">
                {title}
              </Typography>
              {description && (
                <Typography variant="body2" color="secondary">
                  {description}
                </Typography>
              )}
            </div>
          </div>
          
          {!isMobile && allActions.length > 0 && (
            <ActionBar actions={allActions} />
          )}
        </div>
      </ResponsiveContainer>

      {/* Stats Cards */}
      {stats.length > 0 && (
        <ResponsiveContainer>
          <ResponsiveGrid
            cols={{ 
              default: 1, 
              sm: 2, 
              md: 3, 
              lg: stats.length > 4 ? 4 : stats.length 
            }}
            gap="md"
          >
            {stats.map((stat, index) => (
              <StatsCard 
                key={index} 
                stat={stat} 
                onClick={stat.onClick}
                size={isMobile ? 'sm' : 'md'}
              />
            ))}
          </ResponsiveGrid>
        </ResponsiveContainer>
      )}

      {/* Global Search */}
      {showSearch && (
        <ResponsiveContainer>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleGlobalSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </ResponsiveContainer>
      )}

      {/* Filters */}
      {allFilters.length > 0 && (
        <ResponsiveContainer>
          <FilterBar
            filters={allFilters}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters(!showFilters)}
            onClearFilters={handleClearFilters}
          />
        </ResponsiveContainer>
      )}

      {/* Tabs */}
      <ResponsiveContainer>
        <Surface className="border-b border-gray-200">
          <MobileTabs
            tabs={tabs.map(tab => ({
              id: tab.id,
              label: tab.label,
              icon: tab.icon,
              badge: tab.badge,
              disabled: tab.disabled,
            }))}
            activeTab={activeTab}
            onTabChange={onTabChange}
            variant="underline"
          />
        </Surface>
      </ResponsiveContainer>

      {/* Mobile Actions */}
      {isMobile && allActions.length > 0 && (
        <ResponsiveContainer>
          <ActionBar actions={allActions} align="left" />
        </ResponsiveContainer>
      )}

      {/* Content */}
      <ResponsiveContainer>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <Typography variant="body1" color="secondary">
                Loading {title}...
              </Typography>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {activeTabData?.component}
            {children}
          </div>
        )}
      </ResponsiveContainer>
    </div>
  );
};

// =============================================================================
// SPECIALIZED LAYOUT COMPONENTS
// =============================================================================

interface FinanceModuleLayoutProps extends Omit<ComplexModuleLayoutProps, 'icon'> {
  totalRevenue?: number;
  totalExpenses?: number;
  netProfit?: number;
  profitMargin?: number;
  revenueGrowth?: number;
  expenseGrowth?: number;
}

export const FinanceModuleLayout: React.FC<FinanceModuleLayoutProps> = ({
  totalRevenue,
  totalExpenses,
  netProfit,
  profitMargin,
  revenueGrowth,
  expenseGrowth,
  stats = [],
  ...props
}) => {
  const financeStats: ModuleStats[] = [
    ...(totalRevenue !== undefined ? [{
      label: 'Total Revenue',
      value: `$${totalRevenue.toLocaleString()}`,
      change: revenueGrowth !== undefined ? {
        value: revenueGrowth,
        type: revenueGrowth > 0 ? 'increase' as const : 'decrease' as const,
        label: 'vs last period',
      } : undefined,
      icon: <TrendingUp className="h-6 w-6" />,
      color: 'green' as const,
    }] : []),
    ...(totalExpenses !== undefined ? [{
      label: 'Total Expenses',
      value: `$${totalExpenses.toLocaleString()}`,
      change: expenseGrowth !== undefined ? {
        value: expenseGrowth,
        type: expenseGrowth > 0 ? 'increase' as const : 'decrease' as const,
        label: 'vs last period',
      } : undefined,
      icon: <TrendingDown className="h-6 w-6" />,
      color: 'red' as const,
    }] : []),
    ...(netProfit !== undefined ? [{
      label: 'Net Profit',
      value: `$${netProfit.toLocaleString()}`,
      icon: <DollarSign className="h-6 w-6" />,
      color: netProfit > 0 ? 'green' as const : 'red' as const,
    }] : []),
    ...(profitMargin !== undefined ? [{
      label: 'Profit Margin',
      value: `${profitMargin.toFixed(1)}%`,
      icon: <Percent className="h-6 w-6" />,
      color: profitMargin > 20 ? 'green' as const : profitMargin > 10 ? 'yellow' as const : 'red' as const,
    }] : []),
    ...stats,
  ];

  return (
    <ComplexModuleLayout
      {...props}
      icon={<DollarSign className="h-8 w-8 text-green-600" />}
      stats={financeStats}
    />
  );
};

interface InventoryModuleLayoutProps extends Omit<ComplexModuleLayoutProps, 'icon'> {
  totalItems?: number;
  lowStockItems?: number;
  totalValue?: number;
  reorderAlerts?: number;
}

export const InventoryModuleLayout: React.FC<InventoryModuleLayoutProps> = ({
  totalItems,
  lowStockItems,
  totalValue,
  reorderAlerts,
  stats = [],
  ...props
}) => {
  const inventoryStats: ModuleStats[] = [
    ...(totalItems !== undefined ? [{
      label: 'Total Items',
      value: totalItems.toLocaleString(),
      icon: <Package className="h-6 w-6" />,
      color: 'blue' as const,
    }] : []),
    ...(lowStockItems !== undefined ? [{
      label: 'Low Stock Items',
      value: lowStockItems.toLocaleString(),
      icon: <AlertTriangle className="h-6 w-6" />,
      color: lowStockItems > 10 ? 'red' as const : 'yellow' as const,
    }] : []),
    ...(totalValue !== undefined ? [{
      label: 'Total Value',
      value: `$${totalValue.toLocaleString()}`,
      icon: <DollarSign className="h-6 w-6" />,
      color: 'green' as const,
    }] : []),
    ...(reorderAlerts !== undefined ? [{
      label: 'Reorder Alerts',
      value: reorderAlerts.toLocaleString(),
      icon: <Bell className="h-6 w-6" />,
      color: reorderAlerts > 5 ? 'red' as const : 'yellow' as const,
    }] : []),
    ...stats,
  ];

  return (
    <ComplexModuleLayout
      {...props}
      icon={<Package className="h-8 w-8 text-blue-600" />}
      stats={inventoryStats}
    />
  );
};

// =============================================================================
// EXPORTS
// =============================================================================

export {
  type ModuleAction,
  type ModuleFilter,
  type ModuleColumn,
  type ModuleTab,
  type ModuleStats,
  type ComplexModuleLayoutProps,
  type FinanceModuleLayoutProps,
  type InventoryModuleLayoutProps,
  StatsCard,
  FilterBar,
  ActionBar,
}; 