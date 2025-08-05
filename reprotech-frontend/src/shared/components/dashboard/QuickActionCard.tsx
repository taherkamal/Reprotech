import React from 'react';
import { ChevronRight, ExternalLink, Plus, ArrowRight } from 'lucide-react';

export interface QuickActionCardProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  onClick: () => void;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo' | 'gray' | 'white';
  variant?: 'default' | 'outlined' | 'minimal' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  badge?: string | number;
  badgeColor?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
  showArrow?: boolean;
  external?: boolean;
  count?: number;
  actionType?: 'create' | 'view' | 'edit' | 'navigate' | 'custom';
  className?: string;
}

export const QuickActionCard: React.FC<QuickActionCardProps> = ({
  title,
  description,
  icon,
  onClick,
  color = 'blue',
  variant = 'default',
  size = 'md',
  disabled = false,
  loading = false,
  badge,
  badgeColor = 'blue',
  showArrow = true,
  external = false,
  count,
  actionType = 'custom',
  className = ''
}) => {
  // Color mappings
  const colorClasses = {
    blue: {
      default: 'bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-900',
      outlined: 'bg-white border-blue-200 hover:bg-blue-50 text-blue-700',
      minimal: 'bg-white hover:bg-blue-50 text-blue-700',
      gradient: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700',
      icon: 'text-blue-600',
      iconBg: 'bg-blue-100'
    },
    green: {
      default: 'bg-green-50 border-green-200 hover:bg-green-100 text-green-900',
      outlined: 'bg-white border-green-200 hover:bg-green-50 text-green-700',
      minimal: 'bg-white hover:bg-green-50 text-green-700',
      gradient: 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700',
      icon: 'text-green-600',
      iconBg: 'bg-green-100'
    },
    yellow: {
      default: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100 text-yellow-900',
      outlined: 'bg-white border-yellow-200 hover:bg-yellow-50 text-yellow-700',
      minimal: 'bg-white hover:bg-yellow-50 text-yellow-700',
      gradient: 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700',
      icon: 'text-yellow-600',
      iconBg: 'bg-yellow-100'
    },
    red: {
      default: 'bg-red-50 border-red-200 hover:bg-red-100 text-red-900',
      outlined: 'bg-white border-red-200 hover:bg-red-50 text-red-700',
      minimal: 'bg-white hover:bg-red-50 text-red-700',
      gradient: 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700',
      icon: 'text-red-600',
      iconBg: 'bg-red-100'
    },
    purple: {
      default: 'bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-900',
      outlined: 'bg-white border-purple-200 hover:bg-purple-50 text-purple-700',
      minimal: 'bg-white hover:bg-purple-50 text-purple-700',
      gradient: 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700',
      icon: 'text-purple-600',
      iconBg: 'bg-purple-100'
    },
    indigo: {
      default: 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-900',
      outlined: 'bg-white border-indigo-200 hover:bg-indigo-50 text-indigo-700',
      minimal: 'bg-white hover:bg-indigo-50 text-indigo-700',
      gradient: 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white hover:from-indigo-600 hover:to-indigo-700',
      icon: 'text-indigo-600',
      iconBg: 'bg-indigo-100'
    },
    gray: {
      default: 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-900',
      outlined: 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700',
      minimal: 'bg-white hover:bg-gray-50 text-gray-700',
      gradient: 'bg-gradient-to-r from-gray-500 to-gray-600 text-white hover:from-gray-600 hover:to-gray-700',
      icon: 'text-gray-600',
      iconBg: 'bg-gray-100'
    },
    white: {
      default: 'bg-white border-gray-200 hover:bg-gray-50 text-gray-900',
      outlined: 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700',
      minimal: 'bg-white hover:bg-gray-50 text-gray-700',
      gradient: 'bg-white text-gray-900 hover:bg-gray-50',
      icon: 'text-gray-600',
      iconBg: 'bg-gray-100'
    }
  };

  // Badge color mappings
  const badgeColorClasses = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
    purple: 'bg-purple-100 text-purple-800',
    gray: 'bg-gray-100 text-gray-800'
  };

  // Size mappings
  const sizeClasses = {
    sm: {
      padding: 'p-4',
      iconSize: 'h-8 w-8',
      iconPadding: 'p-1.5',
      titleSize: 'text-sm',
      descSize: 'text-xs'
    },
    md: {
      padding: 'p-6',
      iconSize: 'h-10 w-10',
      iconPadding: 'p-2',
      titleSize: 'text-base',
      descSize: 'text-sm'
    },
    lg: {
      padding: 'p-8',
      iconSize: 'h-12 w-12',
      iconPadding: 'p-2.5',
      titleSize: 'text-lg',
      descSize: 'text-base'
    }
  };

  const colors = colorClasses[color];
  const sizes = sizeClasses[size];
  const badgeColors = badgeColorClasses[badgeColor];

  // Get action icon based on type
  const getActionIcon = () => {
    if (external) return <ExternalLink className="h-4 w-4" />;
    if (!showArrow) return null;
    
    switch (actionType) {
      case 'create':
        return <Plus className="h-4 w-4" />;
      case 'navigate':
        return <ArrowRight className="h-4 w-4" />;
      default:
        return <ChevronRight className="h-4 w-4" />;
    }
  };

  // Handle click
  const handleClick = () => {
    if (!disabled && !loading) {
      onClick();
    }
  };

  const baseClasses = `
    relative rounded-lg border transition-all duration-200 cursor-pointer
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
    ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    ${loading ? 'cursor-wait' : ''}
  `;

  const variantClasses = variant === 'minimal' ? '' : 'border';

  return (
    <div
      onClick={handleClick}
      className={`
        ${baseClasses}
        ${variantClasses}
        ${colors[variant]}
        ${sizes.padding}
        ${className}
      `}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {/* Badge */}
      {badge && (
        <div className="absolute -top-2 -right-2">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeColors}`}>
            {badge}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {/* Icon */}
          <div className={`
            ${variant === 'gradient' ? 'bg-white bg-opacity-20' : colors.iconBg} 
            ${sizes.iconPadding} 
            rounded-lg flex-shrink-0
          `}>
            <div className={`
              ${sizes.iconSize} 
              ${variant === 'gradient' ? 'text-white' : colors.icon}
            `}>
              {loading ? (
                <div className="animate-spin rounded-full h-full w-full border-2 border-current border-t-transparent"></div>
              ) : (
                icon
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className={`${sizes.titleSize} font-medium truncate`}>
                {title}
              </h3>
              {count !== undefined && (
                <span className={`
                  ${sizes.descSize} 
                  ${variant === 'gradient' ? 'text-white text-opacity-80' : 'text-gray-500'}
                  font-medium
                `}>
                  ({count})
                </span>
              )}
            </div>
            {description && (
              <p className={`
                ${sizes.descSize} 
                ${variant === 'gradient' ? 'text-white text-opacity-80' : 'text-gray-500'} 
                mt-1 truncate
              `}>
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Action Icon */}
        {(showArrow || external) && !loading && (
          <div className={`
            ${variant === 'gradient' ? 'text-white text-opacity-80' : 'text-gray-400'}
            flex-shrink-0 ml-2
          `}>
            {getActionIcon()}
          </div>
        )}
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-50 rounded-lg flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-400 border-t-transparent"></div>
        </div>
      )}
    </div>
  );
};

export default QuickActionCard; 