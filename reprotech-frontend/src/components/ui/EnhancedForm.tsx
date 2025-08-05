import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Eye, 
  EyeOff, 
  Search, 
  X, 
  Check, 
  AlertCircle, 
  Info, 
  ChevronDown,
  ChevronUp,
  Calendar,
  Clock,
  Upload,
  FileText,
  Image,
  Paperclip,
  Mic,
  MicOff,
  Camera,
  MapPin,
  Zap,
  Loader2,
  Star,
  Heart,
  Bookmark,
  Tag,
  Hash,
  AtSign,
  Phone,
  Mail,
  Globe,
  Link,
  DollarSign,
  Percent,
  Plus,
  Minus,
  MoreHorizontal
} from 'lucide-react';
import { useDesignSystem, useMobileDetection, Typography, Surface, useAnimation } from './DesignSystem';
import { Button } from './Button';
import { cn } from '@/lib/utils';

// =============================================================================
// FORM VALIDATION UTILITIES
// =============================================================================

interface ValidationRule {
  type: 'required' | 'email' | 'url' | 'phone' | 'number' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  value?: any;
  message: string;
  validator?: (value: any) => boolean;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const validateField = (value: any, rules: ValidationRule[]): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          errors.push(rule.message);
        }
        break;
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push(rule.message);
        }
        break;
      case 'url':
        if (value && !/^https?:\/\/.+/.test(value)) {
          errors.push(rule.message);
        }
        break;
      case 'phone':
        if (value && !/^\+?[\d\s-()]+$/.test(value)) {
          errors.push(rule.message);
        }
        break;
      case 'number':
        if (value && isNaN(Number(value))) {
          errors.push(rule.message);
        }
        break;
      case 'minLength':
        if (value && value.length < rule.value) {
          errors.push(rule.message);
        }
        break;
      case 'maxLength':
        if (value && value.length > rule.value) {
          errors.push(rule.message);
        }
        break;
      case 'pattern':
        if (value && !rule.value.test(value)) {
          errors.push(rule.message);
        }
        break;
      case 'custom':
        if (rule.validator && !rule.validator(value)) {
          errors.push(rule.message);
        }
        break;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

// =============================================================================
// ENHANCED INPUT COMPONENTS
// =============================================================================

interface EnhancedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  description?: string;
  error?: string;
  success?: string;
  warning?: string;
  required?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  variant?: 'default' | 'filled' | 'outlined' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  clearable?: boolean;
  onClear?: () => void;
  loading?: boolean;
  validationRules?: ValidationRule[];
  showValidation?: boolean;
  helpText?: string;
  maxLength?: number;
  showCounter?: boolean;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'email' | 'tel' | 'url' | 'search';
  pattern?: string;
}

export const EnhancedInput: React.FC<EnhancedInputProps> = ({
  label,
  description,
  error,
  success,
  warning,
  required = false,
  startIcon,
  endIcon,
  variant = 'default',
  size = 'md',
  clearable = false,
  onClear,
  loading = false,
  validationRules = [],
  showValidation = true,
  helpText,
  maxLength,
  showCounter = false,
  className,
  value,
  onChange,
  onBlur,
  onFocus,
  ...props
}) => {
  const { isMobile } = useMobileDetection();
  const [validationResult, setValidationResult] = useState<ValidationResult>({ isValid: true, errors: [], warnings: [] });
  const [isFocused, setIsFocused] = useState(false);
  const [internalValue, setInternalValue] = useState(value || '');

  // Validate on value change
  useEffect(() => {
    if (showValidation && validationRules.length > 0) {
      const result = validateField(value, validationRules);
      setValidationResult(result);
    }
  }, [value, validationRules, showValidation]);

  // Update internal value when external value changes
  useEffect(() => {
    setInternalValue(value || '');
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInternalValue(newValue);
    onChange?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleClear = () => {
    setInternalValue('');
    onClear?.();
  };

  const sizeClasses = {
    sm: 'h-8 px-3 py-1 text-sm',
    md: 'h-10 px-3 py-2',
    lg: 'h-12 px-4 py-3 text-lg',
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
    filled: 'border-0 bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:bg-white',
    outlined: 'border-2 border-gray-300 bg-transparent focus:ring-0 focus:border-blue-500',
    ghost: 'border-0 bg-transparent focus:ring-2 focus:ring-blue-500 focus:bg-white',
  };

  const statusClasses = error || !validationResult.isValid 
    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
    : success 
    ? 'border-green-500 focus:ring-green-500 focus:border-green-500'
    : warning || validationResult.warnings.length > 0
    ? 'border-yellow-500 focus:ring-yellow-500 focus:border-yellow-500'
    : '';

  const hasValue = String(internalValue).length > 0;
  const showClearButton = clearable && hasValue && !loading;

  return (
    <div className="space-y-1">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Description */}
      {description && (
        <Typography variant="caption" color="secondary">
          {description}
        </Typography>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Start Icon */}
        {startIcon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {startIcon}
          </div>
        )}

        {/* Input */}
        <input
          {...props}
          value={internalValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={cn(
            'w-full rounded-md transition-colors',
            sizeClasses[size],
            variantClasses[variant],
            statusClasses,
            startIcon && 'pl-10',
            (endIcon || showClearButton || loading) && 'pr-10',
            isFocused && 'ring-2',
            className
          )}
          maxLength={maxLength}
          aria-invalid={!validationResult.isValid}
          aria-describedby={
            [
              error && 'error-message',
              success && 'success-message',
              warning && 'warning-message',
              helpText && 'help-text',
              validationResult.errors.length > 0 && 'validation-errors',
              validationResult.warnings.length > 0 && 'validation-warnings',
            ].filter(Boolean).join(' ') || undefined
          }
        />

        {/* End Icons */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          {loading && (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          )}
          
          {showClearButton && (
            <button
              type="button"
              onClick={handleClear}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          
          {endIcon && !loading && (
            <div className="text-gray-400">
              {endIcon}
            </div>
          )}
        </div>
      </div>

      {/* Counter */}
      {showCounter && maxLength && (
        <div className="text-right">
          <Typography variant="caption" color="secondary">
            {String(internalValue).length}/{maxLength}
          </Typography>
        </div>
      )}

      {/* Messages */}
      <div className="space-y-1">
        {/* Error Messages */}
        {(error || validationResult.errors.length > 0) && (
          <div id="error-message" className="flex items-start space-x-2 text-red-600">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              {error || validationResult.errors.join(', ')}
            </div>
          </div>
        )}

        {/* Success Messages */}
        {success && (
          <div id="success-message" className="flex items-start space-x-2 text-green-600">
            <Check className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">{success}</div>
          </div>
        )}

        {/* Warning Messages */}
        {(warning || validationResult.warnings.length > 0) && (
          <div id="warning-message" className="flex items-start space-x-2 text-yellow-600">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              {warning || validationResult.warnings.join(', ')}
            </div>
          </div>
        )}

        {/* Help Text */}
        {helpText && (
          <div id="help-text" className="flex items-start space-x-2 text-gray-500">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">{helpText}</div>
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// ENHANCED TEXTAREA COMPONENT
// =============================================================================

interface EnhancedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  description?: string;
  error?: string;
  success?: string;
  warning?: string;
  required?: boolean;
  validationRules?: ValidationRule[];
  showValidation?: boolean;
  helpText?: string;
  showCounter?: boolean;
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
}

export const EnhancedTextarea: React.FC<EnhancedTextareaProps> = ({
  label,
  description,
  error,
  success,
  warning,
  required = false,
  validationRules = [],
  showValidation = true,
  helpText,
  showCounter = false,
  autoResize = false,
  minRows = 3,
  maxRows = 10,
  className,
  value,
  onChange,
  maxLength,
  ...props
}) => {
  const { isMobile } = useMobileDetection();
  const [validationResult, setValidationResult] = useState<ValidationResult>({ isValid: true, errors: [], warnings: [] });
  const [internalValue, setInternalValue] = useState(value || '');

  // Validate on value change
  useEffect(() => {
    if (showValidation && validationRules.length > 0) {
      const result = validateField(value, validationRules);
      setValidationResult(result);
    }
  }, [value, validationRules, showValidation]);

  // Update internal value when external value changes
  useEffect(() => {
    setInternalValue(value || '');
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setInternalValue(newValue);
    
    // Auto-resize functionality
    if (autoResize) {
      const textarea = e.target;
      const minHeight = minRows * 24; // Approximate line height
      const maxHeight = maxRows * 24;
      
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = Math.min(Math.max(scrollHeight, minHeight), maxHeight) + 'px';
    }
    
    onChange?.(e);
  };

  const statusClasses = error || !validationResult.isValid 
    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
    : success 
    ? 'border-green-500 focus:ring-green-500 focus:border-green-500'
    : warning || validationResult.warnings.length > 0
    ? 'border-yellow-500 focus:ring-yellow-500 focus:border-yellow-500'
    : '';

  return (
    <div className="space-y-1">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Description */}
      {description && (
        <Typography variant="caption" color="secondary">
          {description}
        </Typography>
      )}

      {/* Textarea */}
      <textarea
        {...props}
        value={internalValue}
        onChange={handleChange}
        rows={autoResize ? undefined : minRows}
        className={cn(
          'w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-vertical',
          statusClasses,
          autoResize && 'resize-none',
          className
        )}
        maxLength={maxLength}
        aria-invalid={!validationResult.isValid}
        aria-describedby={
          [
            error && 'error-message',
            success && 'success-message',
            warning && 'warning-message',
            helpText && 'help-text',
            validationResult.errors.length > 0 && 'validation-errors',
            validationResult.warnings.length > 0 && 'validation-warnings',
          ].filter(Boolean).join(' ') || undefined
        }
      />

      {/* Counter */}
      {showCounter && maxLength && (
        <div className="text-right">
          <Typography variant="caption" color="secondary">
            {String(internalValue).length}/{maxLength}
          </Typography>
        </div>
      )}

      {/* Messages */}
      <div className="space-y-1">
        {/* Error Messages */}
        {(error || validationResult.errors.length > 0) && (
          <div id="error-message" className="flex items-start space-x-2 text-red-600">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              {error || validationResult.errors.join(', ')}
            </div>
          </div>
        )}

        {/* Success Messages */}
        {success && (
          <div id="success-message" className="flex items-start space-x-2 text-green-600">
            <Check className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">{success}</div>
          </div>
        )}

        {/* Warning Messages */}
        {(warning || validationResult.warnings.length > 0) && (
          <div id="warning-message" className="flex items-start space-x-2 text-yellow-600">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              {warning || validationResult.warnings.join(', ')}
            </div>
          </div>
        )}

        {/* Help Text */}
        {helpText && (
          <div id="help-text" className="flex items-start space-x-2 text-gray-500">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">{helpText}</div>
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// ENHANCED SELECT COMPONENT
// =============================================================================

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  description?: string;
  group?: string;
}

interface EnhancedSelectProps {
  label?: string;
  description?: string;
  error?: string;
  success?: string;
  warning?: string;
  required?: boolean;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  validationRules?: ValidationRule[];
  showValidation?: boolean;
  helpText?: string;
  searchable?: boolean;
  clearable?: boolean;
  multiple?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export const EnhancedSelect: React.FC<EnhancedSelectProps> = ({
  label,
  description,
  error,
  success,
  warning,
  required = false,
  placeholder = 'Select an option...',
  options,
  value,
  onChange,
  validationRules = [],
  showValidation = true,
  helpText,
  searchable = false,
  clearable = false,
  multiple = false,
  size = 'md',
  disabled = false,
  loading = false,
  className,
}) => {
  const { isMobile } = useMobileDetection();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResult>({ isValid: true, errors: [], warnings: [] });

  // Validate on value change
  useEffect(() => {
    if (showValidation && validationRules.length > 0) {
      const result = validateField(value, validationRules);
      setValidationResult(result);
    }
  }, [value, validationRules, showValidation]);

  const filteredOptions = useMemo(() => {
    if (!searchQuery) return options;
    return options.filter(option =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      option.value.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [options, searchQuery]);

  const selectedOption = options.find(opt => opt.value === value);

  const handleSelect = (optionValue: string) => {
    onChange?.(optionValue);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = () => {
    onChange?.('');
    setIsOpen(false);
  };

  const sizeClasses = {
    sm: 'h-8 px-3 py-1 text-sm',
    md: 'h-10 px-3 py-2',
    lg: 'h-12 px-4 py-3 text-lg',
  };

  const statusClasses = error || !validationResult.isValid 
    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
    : success 
    ? 'border-green-500 focus:ring-green-500 focus:border-green-500'
    : warning || validationResult.warnings.length > 0
    ? 'border-yellow-500 focus:ring-yellow-500 focus:border-yellow-500'
    : '';

  return (
    <div className="space-y-1">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Description */}
      {description && (
        <Typography variant="caption" color="secondary">
          {description}
        </Typography>
      )}

      {/* Select Container */}
      <div className="relative">
        {/* Trigger Button */}
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled || loading}
          className={cn(
            'w-full flex items-center justify-between border border-gray-300 bg-white rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors',
            sizeClasses[size],
            statusClasses,
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span className={cn(
            'flex items-center space-x-2',
            !selectedOption && 'text-gray-400'
          )}>
            {selectedOption?.icon}
            <span>{selectedOption?.label || placeholder}</span>
          </span>
          
          <div className="flex items-center space-x-2">
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            )}
            
            {clearable && selectedOption && !loading && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            
            <ChevronDown className={cn(
              'h-4 w-4 transition-transform',
              isOpen && 'rotate-180'
            )} />
          </div>
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {/* Search Input */}
            {searchable && (
              <div className="p-2 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search options..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Options */}
            <div className="py-1" role="listbox">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2 text-gray-500 text-sm">No options found</div>
              ) : (
                filteredOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    disabled={option.disabled}
                    className={cn(
                      'w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors',
                      option.value === value && 'bg-blue-50 text-blue-600',
                      option.disabled && 'opacity-50 cursor-not-allowed'
                    )}
                    role="option"
                    aria-selected={option.value === value}
                  >
                    {option.icon}
                    <div>
                      <div className="font-medium">{option.label}</div>
                      {option.description && (
                        <div className="text-sm text-gray-500">{option.description}</div>
                      )}
                    </div>
                    {option.value === value && (
                      <Check className="h-4 w-4 ml-auto" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="space-y-1">
        {/* Error Messages */}
        {(error || validationResult.errors.length > 0) && (
          <div id="error-message" className="flex items-start space-x-2 text-red-600">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              {error || validationResult.errors.join(', ')}
            </div>
          </div>
        )}

        {/* Success Messages */}
        {success && (
          <div id="success-message" className="flex items-start space-x-2 text-green-600">
            <Check className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">{success}</div>
          </div>
        )}

        {/* Warning Messages */}
        {(warning || validationResult.warnings.length > 0) && (
          <div id="warning-message" className="flex items-start space-x-2 text-yellow-600">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              {warning || validationResult.warnings.join(', ')}
            </div>
          </div>
        )}

        {/* Help Text */}
        {helpText && (
          <div id="help-text" className="flex items-start space-x-2 text-gray-500">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="text-sm">{helpText}</div>
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// FORM LAYOUT COMPONENTS
// =============================================================================

interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  collapsible = false,
  defaultExpanded = true,
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const animation = useAnimation({ type: 'slideIn', duration: 'fast' });

  return (
    <div className={cn('space-y-4', className)}>
      {title && (
        <div className="flex items-center justify-between">
          <div>
            <Typography variant="h6" className="font-semibold">
              {title}
            </Typography>
            {description && (
              <Typography variant="caption" color="secondary">
                {description}
              </Typography>
            )}
          </div>
          
          {collapsible && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              rightIcon={isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          )}
        </div>
      )}

      {isExpanded && (
        <div className={animation.className} style={animation.style}>
          {children}
        </div>
      )}
    </div>
  );
};

interface FormRowProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const FormRow: React.FC<FormRowProps> = ({
  children,
  columns = 1,
  gap = 'md',
  className,
}) => {
  const { isMobile } = useMobileDetection();
  
  const gapClasses = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
  };

  const colClasses = {
    1: 'grid-cols-1',
    2: isMobile ? 'grid-cols-1' : 'grid-cols-2',
    3: isMobile ? 'grid-cols-1' : 'grid-cols-3',
    4: isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={cn(
      'grid',
      colClasses[columns],
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
};

// =============================================================================
// EXPORTS
// =============================================================================

export {
  type ValidationRule,
  type ValidationResult,
  type EnhancedInputProps,
  type EnhancedTextareaProps,
  type EnhancedSelectProps,
  type SelectOption,
  type FormSectionProps,
  type FormRowProps,
}; 