import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, XCircle, Shield } from 'lucide-react';

// Validation message types
export interface ValidationMessage {
  type: 'error' | 'warning' | 'success' | 'info';
  message: string;
  field?: string;
}

// Validation error display component
export interface ValidationErrorProps {
  error: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ValidationError: React.FC<ValidationErrorProps> = ({ 
  error, 
  className = '', 
  size = 'sm' 
}) => {
  if (!error) return null;

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div className={`flex items-center space-x-1 text-red-600 ${sizeClasses[size]} ${className}`}>
      <AlertCircle className={`${iconSizes[size]} flex-shrink-0`} />
      <span>{error}</span>
    </div>
  );
};

// Validation warning display component
export interface ValidationWarningProps {
  warning: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ValidationWarning: React.FC<ValidationWarningProps> = ({ 
  warning, 
  className = '', 
  size = 'sm' 
}) => {
  if (!warning) return null;

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div className={`flex items-center space-x-1 text-yellow-600 ${sizeClasses[size]} ${className}`}>
      <AlertTriangle className={`${iconSizes[size]} flex-shrink-0`} />
      <span>{warning}</span>
    </div>
  );
};

// Validation success display component
export interface ValidationSuccessProps {
  message: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ValidationSuccess: React.FC<ValidationSuccessProps> = ({ 
  message, 
  className = '', 
  size = 'sm' 
}) => {
  if (!message) return null;

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div className={`flex items-center space-x-1 text-green-600 ${sizeClasses[size]} ${className}`}>
      <CheckCircle className={`${iconSizes[size]} flex-shrink-0`} />
      <span>{message}</span>
    </div>
  );
};

// Multiple validation messages component
export interface ValidationMessagesProps {
  messages: ValidationMessage[];
  className?: string;
  showIcons?: boolean;
  maxMessages?: number;
}

export const ValidationMessages: React.FC<ValidationMessagesProps> = ({ 
  messages, 
  className = '', 
  showIcons = true,
  maxMessages = 5 
}) => {
  if (!messages || messages.length === 0) return null;

  const displayMessages = messages.slice(0, maxMessages);
  const hasMore = messages.length > maxMessages;

  return (
    <div className={`space-y-1 ${className}`}>
      {displayMessages.map((message, index) => (
        <ValidationMessageItem 
          key={index}
          message={message}
          showIcon={showIcons}
        />
      ))}
      {hasMore && (
        <div className="text-xs text-gray-500 mt-1">
          +{messages.length - maxMessages} more validation issue(s)
        </div>
      )}
    </div>
  );
};

// Individual validation message item
interface ValidationMessageItemProps {
  message: ValidationMessage;
  showIcon?: boolean;
}

const ValidationMessageItem: React.FC<ValidationMessageItemProps> = ({ message, showIcon = true }) => {
  const typeConfig = {
    error: {
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    },
    warning: {
      icon: AlertTriangle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    success: {
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    info: {
      icon: Shield,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    }
  };

  const config = typeConfig[message.type];
  const Icon = config.icon;

  return (
    <div className={`flex items-center space-x-2 p-2 rounded text-xs ${config.bgColor} ${config.borderColor} border`}>
      {showIcon && <Icon className={`h-3 w-3 ${config.color} flex-shrink-0`} />}
      <span className={config.color}>
        {message.field && <span className="font-medium">{message.field}: </span>}
        {message.message}
      </span>
    </div>
  );
};

// Form field validation styles
export const getValidationFieldStyles = (hasError: boolean, hasWarning: boolean = false) => {
  if (hasError) {
    return {
      className: 'border-red-500 focus:border-red-500 focus:ring-red-500',
      containerClass: 'relative'
    };
  }
  
  if (hasWarning) {
    return {
      className: 'border-yellow-500 focus:border-yellow-500 focus:ring-yellow-500',
      containerClass: 'relative'
    };
  }
  
  return {
    className: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
    containerClass: 'relative'
  };
};

// Validation indicator badge
export interface ValidationIndicatorProps {
  hasError: boolean;
  hasWarning: boolean;
  isValid: boolean;
  className?: string;
}

export const ValidationIndicator: React.FC<ValidationIndicatorProps> = ({ 
  hasError, 
  hasWarning, 
  isValid, 
  className = '' 
}) => {
  if (hasError) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <XCircle className="h-4 w-4 text-red-500" />
        <span className="text-xs text-red-600 font-medium">Invalid</span>
      </div>
    );
  }
  
  if (hasWarning) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <AlertTriangle className="h-4 w-4 text-yellow-500" />
        <span className="text-xs text-yellow-600 font-medium">Warning</span>
      </div>
    );
  }
  
  if (isValid) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <CheckCircle className="h-4 w-4 text-green-500" />
        <span className="text-xs text-green-600 font-medium">Valid</span>
      </div>
    );
  }
  
  return null;
};

// Validation summary component
export interface ValidationSummaryProps {
  totalFields: number;
  validFields: number;
  errorCount: number;
  warningCount: number;
  className?: string;
}

export const ValidationSummary: React.FC<ValidationSummaryProps> = ({ 
  totalFields, 
  validFields, 
  errorCount, 
  warningCount, 
  className = '' 
}) => {
  const isAllValid = errorCount === 0 && validFields === totalFields;
  const hasWarnings = warningCount > 0;

  return (
    <div className={`bg-gray-50 border border-gray-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-900">Validation Summary</h4>
        <ValidationIndicator 
          hasError={errorCount > 0} 
          hasWarning={hasWarnings && errorCount === 0} 
          isValid={isAllValid} 
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Fields:</span>
            <span className="font-medium">{totalFields}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Valid Fields:</span>
            <span className="font-medium text-green-600">{validFields}</span>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-600">Errors:</span>
            <span className="font-medium text-red-600">{errorCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Warnings:</span>
            <span className="font-medium text-yellow-600">{warningCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Validation banner for form-wide messages
export interface ValidationBannerProps {
  type: 'error' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
  actions?: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

export const ValidationBanner: React.FC<ValidationBannerProps> = ({ 
  type, 
  title, 
  message, 
  actions, 
  onClose, 
  className = '' 
}) => {
  const typeConfig = {
    error: {
      icon: XCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      titleColor: 'text-red-900'
    },
    warning: {
      icon: AlertTriangle,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      titleColor: 'text-yellow-900'
    },
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      titleColor: 'text-green-900'
    },
    info: {
      icon: Shield,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-800',
      titleColor: 'text-blue-900'
    }
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 ${className}`}>
      <div className="flex items-start">
        <Icon className={`h-5 w-5 ${config.textColor} mt-0.5 flex-shrink-0`} />
        <div className="ml-3 flex-1">
          <h3 className={`text-sm font-medium ${config.titleColor}`}>{title}</h3>
          <p className={`text-sm mt-1 ${config.textColor}`}>{message}</p>
          {actions && <div className="mt-3">{actions}</div>}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`ml-3 ${config.textColor} hover:opacity-70`}
          >
            <XCircle className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// CSS classes for consistent styling
export const ValidationStyles = {
  // Form field classes
  field: {
    base: 'w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors',
    valid: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
    error: 'border-red-500 focus:border-red-500 focus:ring-red-500',
    warning: 'border-yellow-500 focus:border-yellow-500 focus:ring-yellow-500',
    disabled: 'bg-gray-100 text-gray-500 cursor-not-allowed'
  },
  
  // Label classes
  label: {
    base: 'block text-sm font-medium mb-1',
    required: 'after:content-["*"] after:ml-1 after:text-red-500',
    optional: 'after:content-["(optional)"] after:ml-1 after:text-gray-400 after:text-xs'
  },
  
  // Container classes
  container: {
    field: 'space-y-1',
    section: 'space-y-4',
    form: 'space-y-6'
  }
};

export default ValidationStyles; 