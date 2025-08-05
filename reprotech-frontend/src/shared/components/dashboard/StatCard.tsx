import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  AlertCircle,
  Info,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  previousValue?: string | number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string | number;
  trendLabel?: string;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo' | 'gray';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  error?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  showComparison?: boolean;
  comparisonPeriod?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  clickable?: boolean;
  onClick?: () => void;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  previousValue,
  icon,
  trend,
  trendValue,
  trendLabel = 'vs last period',
  color = 'blue',
  size = 'md',
  loading = false,
  error,
  subtitle,
  actionLabel,
  onAction,
  showComparison = true,
  comparisonPeriod = 'last month',
  prefix = '',
  suffix = '',
  decimals,
  clickable = false,
  onClick,
  className = ''
}) => {
  // Color mappings
  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'bg-blue-100 text-blue-600',
      text: 'text-blue-900',
      accent: 'text-blue-600'
    },
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      icon: 'bg-green-100 text-green-600',
      text: 'text-green-900',
      accent: 'text-green-600'
    },
    yellow: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      icon: 'bg-yellow-100 text-yellow-600',
      text: 'text-yellow-900',
      accent: 'text-yellow-600'
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'bg-red-100 text-red-600',
      text: 'text-red-900',
      accent: 'text-red-600'
    },
    purple: {
      bg: 'bg-purple-50',
      border: 'border-purple-200',
      icon: 'bg-purple-100 text-purple-600',
      text: 'text-purple-900',
      accent: 'text-purple-600'
    },
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      icon: 'bg-indigo-100 text-indigo-600',
      text: 'text-indigo-900',
      accent: 'text-indigo-600'
    },
    gray: {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      icon: 'bg-gray-100 text-gray-600',
      text: 'text-gray-900',
      accent: 'text-gray-600'
    }
  };

  // Size mappings
  const sizeClasses = {
    sm: {
      padding: 'p-4',
      iconSize: 'h-8 w-8',
      iconPadding: 'p-1.5',
      titleSize: 'text-sm',
      valueSize: 'text-xl',
      subtitleSize: 'text-xs'
    },
    md: {
      padding: 'p-6',
      iconSize: 'h-10 w-10',
      iconPadding: 'p-2',
      titleSize: 'text-base',
      valueSize: 'text-2xl',
      subtitleSize: 'text-sm'
    },
    lg: {
      padding: 'p-8',
      iconSize: 'h-12 w-12',
      iconPadding: 'p-2.5',
      titleSize: 'text-lg',
      valueSize: 'text-3xl',
      subtitleSize: 'text-base'
    }
  };

  const colors = colorClasses[color];
  const sizes = sizeClasses[size];

  // Format value with decimals if specified
  const formatValue = (val: string | number) => {
    if (typeof val === 'number' && decimals !== undefined) {
      return val.toFixed(decimals);
    }
    return val.toString();
  };

  // Calculate trend from previous value if not provided
  const calculateTrend = () => {
    if (trendValue) return trendValue;
    if (!previousValue || !showComparison) return null;
    
    const current = typeof value === 'number' ? value : parseFloat(value.toString());
    const previous = typeof previousValue === 'number' ? previousValue : parseFloat(previousValue.toString());
    
    if (isNaN(current) || isNaN(previous) || previous === 0) return null;
    
    const change = ((current - previous) / previous) * 100;
    return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
  };

  // Determine trend direction
  const getTrendDirection = () => {
    if (trend) return trend;
    if (!previousValue || !showComparison) return 'neutral';
    
    const current = typeof value === 'number' ? value : parseFloat(value.toString());
    const previous = typeof previousValue === 'number' ? previousValue : parseFloat(previousValue.toString());
    
    if (isNaN(current) || isNaN(previous)) return 'neutral';
    
    if (current > previous) return 'up';
    if (current < previous) return 'down';
    return 'neutral';
  };

  const trendDirection = getTrendDirection();
  const trendDisplayValue = calculateTrend();

  const getTrendIcon = () => {
    switch (trendDirection) {
      case 'up':
        return <TrendingUp className="h-4 w-4" />;
      case 'down':
        return <TrendingDown className="h-4 w-4" />;
      default:
        return <Minus className="h-4 w-4" />;
    }
  };

  const getTrendColor = () => {
    switch (trendDirection) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 ${sizes.padding} animate-pulse ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
          <div className={`${sizes.iconSize} bg-gray-200 rounded`}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg border border-red-200 ${sizes.padding} ${className}`}>
        <div className="flex items-center space-x-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <div>
            <h3 className="text-sm font-medium text-red-900">{title}</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`bg-white rounded-lg border ${colors.border} ${sizes.padding} transition-all duration-200 hover:shadow-md ${
        clickable ? 'cursor-pointer hover:shadow-lg' : ''
      } ${className}`}
      onClick={clickable ? onClick : undefined}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          {/* Title */}
          <h3 className={`${sizes.titleSize} font-medium text-gray-600 truncate`}>
            {title}
          </h3>
          
          {/* Value */}
          <div className="flex items-baseline space-x-1 mt-1">
            <span className={`${sizes.valueSize} font-bold ${colors.text}`}>
              {prefix}{formatValue(value)}{suffix}
            </span>
          </div>
          
          {/* Subtitle */}
          {subtitle && (
            <p className={`${sizes.subtitleSize} text-gray-500 mt-1`}>
              {subtitle}
            </p>
          )}
          
          {/* Trend */}
          {showComparison && trendDisplayValue && (
            <div className="flex items-center mt-2 space-x-1">
              <span className={`flex items-center space-x-1 ${getTrendColor()}`}>
                {getTrendIcon()}
                <span className="text-sm font-medium">{trendDisplayValue}</span>
              </span>
              <span className="text-xs text-gray-500">{trendLabel}</span>
            </div>
          )}
          
          {/* Action */}
          {actionLabel && onAction && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAction();
              }}
              className={`mt-3 text-sm ${colors.accent} hover:underline focus:outline-none`}
            >
              {actionLabel}
            </button>
          )}
        </div>
        
        {/* Icon */}
        {icon && (
          <div className={`${colors.icon} ${sizes.iconPadding} rounded-lg flex-shrink-0`}>
            <div className={sizes.iconSize}>
              {icon}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard; 