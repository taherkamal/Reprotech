import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, X, Check } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface EnhancedSelectWithCustomProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  allowCustom?: boolean;
  customPlaceholder?: string;
  error?: string;
  warning?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  helpText?: string;
  maxCustomOptions?: number;
}

export const EnhancedSelectWithCustom: React.FC<EnhancedSelectWithCustomProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  allowCustom = true,
  customPlaceholder = 'Add custom value...',
  error,
  warning,
  required = false,
  disabled = false,
  className = '',
  helpText,
  maxCustomOptions = 10
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customOptions, setCustomOptions] = useState<SelectOption[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  // Combine predefined and custom options
  const allOptions = [...options, ...customOptions];
  
  // Filter options based on search term
  const filteredOptions = allOptions.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Find the selected option
  const selectedOption = allOptions.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowCustomInput(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (showCustomInput && customInputRef.current) {
      customInputRef.current.focus();
    }
  }, [showCustomInput]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setShowCustomInput(false);
    setSearchTerm('');
  };

  const handleAddCustom = () => {
    if (customValue.trim() && customOptions.length < maxCustomOptions) {
      const newCustomOption: SelectOption = {
        value: customValue.trim(),
        label: customValue.trim()
      };
      
      setCustomOptions(prev => [...prev, newCustomOption]);
      handleSelect(newCustomOption.value);
      setCustomValue('');
      setShowCustomInput(false);
    }
  };

  const handleRemoveCustom = (optionValue: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setCustomOptions(prev => prev.filter(opt => opt.value !== optionValue));
    
    // If the removed option was selected, clear the selection
    if (value === optionValue) {
      onChange('');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && showCustomInput) {
      event.preventDefault();
      handleAddCustom();
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setShowCustomInput(false);
      setSearchTerm('');
    }
  };

  const isCustomOption = (optionValue: string) => {
    return customOptions.some(opt => opt.value === optionValue);
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`w-full px-3 py-2 text-left border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
            disabled
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-white hover:border-gray-400 cursor-pointer'
          } ${
            error
              ? 'border-red-500 focus:ring-red-500'
              : warning
              ? 'border-yellow-500 focus:ring-yellow-500'
              : 'border-gray-300'
          }`}
        >
          <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`} />
        </button>

        {isOpen && (
          <div
            ref={dropdownRef}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search options..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Options List */}
            <div className="max-h-48 overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <div
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    className={`px-3 py-2 cursor-pointer hover:bg-gray-100 flex items-center justify-between ${
                      value === option.value ? 'bg-blue-50 text-blue-700' : 'text-gray-900'
                    }`}
                  >
                    <span className="flex items-center">
                      {option.label}
                      {isCustomOption(option.value) && (
                        <span className="ml-2 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                          Custom
                        </span>
                      )}
                    </span>
                    {value === option.value && (
                      <Check className="h-4 w-4 text-blue-600" />
                    )}
                    {isCustomOption(option.value) && (
                      <button
                        onClick={(e) => handleRemoveCustom(option.value, e)}
                        className="ml-2 p-1 hover:bg-red-100 rounded-full"
                        title="Remove custom option"
                      >
                        <X className="h-3 w-3 text-red-500" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="px-3 py-2 text-gray-500 text-sm">
                  No options found
                </div>
              )}
            </div>

            {/* Custom Value Input */}
            {allowCustom && (
              <div className="border-t border-gray-200">
                {showCustomInput ? (
                  <div className="p-2">
                    <div className="flex items-center space-x-2">
                      <input
                        ref={customInputRef}
                        type="text"
                        value={customValue}
                        onChange={(e) => setCustomValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={customPlaceholder}
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={handleAddCustom}
                        disabled={!customValue.trim() || customOptions.length >= maxCustomOptions}
                        className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => {
                          setShowCustomInput(false);
                          setCustomValue('');
                        }}
                        className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Cancel
                      </button>
                    </div>
                    {customOptions.length >= maxCustomOptions && (
                      <p className="text-xs text-red-500 mt-1">
                        Maximum {maxCustomOptions} custom options reached
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    disabled={customOptions.length >= maxCustomOptions}
                    className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-blue-50 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add custom value</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error/Warning Messages */}
      {error && (
        <p className="text-sm text-red-600 mt-1">{error}</p>
      )}
      {warning && (
        <p className="text-sm text-yellow-600 mt-1">{warning}</p>
      )}
      {helpText && (
        <p className="text-sm text-gray-500 mt-1">{helpText}</p>
      )}
    </div>
  );
}; 
