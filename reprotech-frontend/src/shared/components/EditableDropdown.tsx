import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Check, Edit2 } from 'lucide-react';

interface EditableDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  onAddOption?: (newOption: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  allowCustom?: boolean;
  maxLength?: number;
}

export const EditableDropdown: React.FC<EditableDropdownProps> = ({
  value,
  onChange,
  options,
  onAddOption,
  placeholder = "Select an option",
  label,
  disabled = false,
  className = "",
  allowCustom = true,
  maxLength = 50
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newOption, setNewOption] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [editingIndex, setEditingIndex] = useState(-1);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsAdding(false);
        setIsEditing(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isAdding && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAdding]);

  const handleAddOption = () => {
    if (newOption.trim() && onAddOption) {
      onAddOption(newOption.trim());
      setNewOption('');
      setIsAdding(false);
    }
  };

  const handleEditOption = (index: number) => {
    setEditingIndex(index);
    setEditValue(options[index]);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (editValue.trim() && onAddOption) {
      // Remove the old option and add the new one
      const newOptions = [...options];
      newOptions.splice(editingIndex, 1, editValue.trim());
      // This would need to be handled by the parent component
      // For now, we'll just close the edit mode
      setIsEditing(false);
      setEditingIndex(-1);
      setEditValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (isAdding) {
        handleAddOption();
      } else if (isEditing) {
        handleSaveEdit();
      }
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setIsEditing(false);
      setNewOption('');
      setEditValue('');
      setEditingIndex(-1);
    }
  };

  const filteredOptions = options.filter(option => 
    option.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`w-full px-3 py-2 text-left border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white cursor-pointer hover:border-gray-400'
          }`}
        >
          <span className={value ? 'text-gray-900' : 'text-gray-500'}>
            {value || placeholder}
          </span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-2">
            <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
            {/* Search/Filter */}
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Search options..."
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </div>

            {/* Options */}
            <div className="py-1">
              {filteredOptions.map((option, index) => (
                <div key={option} className="flex items-center justify-between px-3 py-2 hover:bg-gray-100">
                  {isEditing && editingIndex === index ? (
                    <div className="flex items-center flex-1">
                      <input
                        ref={inputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        maxLength={maxLength}
                      />
                      <button
                        onClick={handleSaveEdit}
                        className="ml-2 p-1 text-green-600 hover:text-green-800"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditingIndex(-1);
                          setEditValue('');
                        }}
                        className="ml-1 p-1 text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          onChange(option);
                          setIsOpen(false);
                        }}
                        className="flex-1 text-left text-sm text-gray-900 hover:text-blue-600"
                      >
                        {option}
                      </button>
                      <button
                        onClick={() => handleEditOption(index)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                        title="Edit option"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              ))}

              {/* Add new option */}
              {isAdding ? (
                <div className="flex items-center px-3 py-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={newOption}
                    onChange={(e) => setNewOption(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Enter new option..."
                    className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    maxLength={maxLength}
                  />
                  <button
                    onClick={handleAddOption}
                    className="ml-2 p-1 text-green-600 hover:text-green-800"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setIsAdding(false);
                      setNewOption('');
                    }}
                    className="ml-1 p-1 text-red-600 hover:text-red-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                allowCustom && onAddOption && (
                  <button
                    onClick={() => setIsAdding(true)}
                    className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-blue-50 flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add new option
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 
