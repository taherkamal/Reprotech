import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AddableSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  options: Array<{ id: string; name: string; [key: string]: any }>;
  onAddNew?: (newItem: any) => Promise<any>;
  addNewLabel?: string;
  addNewFields?: Array<{
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'email' | 'phone' | 'select';
    required?: boolean;
    placeholder?: string;
    options?: Array<{ value: string; label: string }>;
  }>;
  disabled?: boolean;
  className?: string;
}

const AddableSelect: React.FC<AddableSelectProps> = ({
  value,
  onValueChange,
  placeholder,
  options,
  onAddNew,
  addNewLabel = 'Add New Item',
  addNewFields = [],
  disabled = false,
  className = ''
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form data when modal opens
  useEffect(() => {
    if (isAddModalOpen) {
      const initialData: Record<string, string> = {};
      addNewFields.forEach(field => {
        initialData[field.key] = '';
      });
      setFormData(initialData);
      setErrors({});
    }
  }, [isAddModalOpen, addNewFields]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    addNewFields.forEach(field => {
      if (field.required && !formData[field.key]?.trim()) {
        newErrors[field.key] = `${field.label} is required`;
      }
      
      // Email validation
      if (field.type === 'email' && formData[field.key] && 
          !/\S+@\S+\.\S+/.test(formData[field.key])) {
        newErrors[field.key] = 'Invalid email format';
      }
      
      // Phone validation (basic)
      if (field.type === 'phone' && formData[field.key] && 
          !/^[\+]?[\d\s\-\(\)]{10,}$/.test(formData[field.key])) {
        newErrors[field.key] = 'Invalid phone format';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddNew = async () => {
    if (!validateForm() || !onAddNew) return;
    
    try {
      setIsLoading(true);
      const newItem = await onAddNew(formData);
      
      // Auto-select the newly created item
      if (newItem && newItem.id) {
        onValueChange(newItem.id);
      }
      
      setIsAddModalOpen(false);
    } catch (error: any) {
      console.error('Error adding new item:', error);
      setErrors({ general: error.message || 'Failed to add new item' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    // Clear error for this field
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  return (
    <>
      <div className={`flex gap-2 ${className}`}>
        <Select value={value} onValueChange={onValueChange} disabled={disabled}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map(option => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        {onAddNew && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            disabled={disabled}
            className="flex-shrink-0 px-3"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Add New Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {addNewLabel}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {errors.general && (
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  {errors.general}
                </AlertDescription>
              </Alert>
            )}

            {addNewFields.map(field => (
              <div key={field.key} className="space-y-2">
                <label className="text-sm font-medium">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>

                {field.type === 'select' ? (
                  <Select 
                    value={formData[field.key]} 
                    onValueChange={(value) => handleFormChange(field.key, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : field.type === 'textarea' ? (
                  <Textarea
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                    value={formData[field.key]}
                    onChange={(e) => handleFormChange(field.key, e.target.value)}
                    rows={3}
                  />
                ) : (
                  <Input
                    type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                    value={formData[field.key]}
                    onChange={(e) => handleFormChange(field.key, e.target.value)}
                  />
                )}

                {errors[field.key] && (
                  <p className="text-sm text-red-600">{errors[field.key]}</p>
                )}
              </div>
            ))}

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsAddModalOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddNew}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add {addNewLabel.replace('Add New ', '')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddableSelect; 
