import React, { useState, useEffect, useMemo } from 'react';
import { Check, ChevronsUpDown, Building, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/Badge";
import { selectorsService, CustomerSelector as CustomerSelectorType } from '@/services/fastApiServices';

interface CustomerSelectorProps {
  // New interface (preferred)
  value?: string;
  onValueChange?: (value: string | undefined) => void;
  
  // Legacy interface (for backward compatibility)
  onSelect?: (customer: CustomerSelectorType | null) => void;
  defaultValue?: any;
  label?: string;
  required?: boolean;
  error?: string;
  
  // Common props
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  filters?: {
    customer_type?: string;
    status?: string;
    tier?: string;
    city?: string;
    country?: string;
    primary_species?: string;
  };
  showDetails?: boolean;
  multiple?: boolean;
  selectedValues?: string[];
  onMultipleValueChange?: (values: string[]) => void;
}

export function CustomerSelector({
  // New interface props
  value,
  onValueChange,
  
  // Legacy interface props
  onSelect,
  defaultValue,
  label,
  required,
  error,
  
  // Common props
  placeholder = "Select customer...",
  disabled = false,
  className,
  filters,
  showDetails = true,
  multiple = false,
  selectedValues = [],
  onMultipleValueChange
}: CustomerSelectorProps) {
  const [open, setOpen] = useState(false);
  const [customers, setCustomers] = useState<CustomerSelectorType[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Memoize filters to prevent infinite re-renders
  const stableFilters = useMemo(() => filters || {}, [filters]);

  // Fetch customers from FastAPI
  const fetchCustomers = async (query?: string) => {
    try {
      setLoading(true);
      const params = {
        ...stableFilters,
        query,
        limit: 50,
        include_inactive: false
      };
      
      const response = await selectorsService.getCustomerSelector(params);
      setCustomers(response);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [stableFilters]);

  useEffect(() => {
    if (open && searchQuery) {
      const timeoutId = setTimeout(() => {
        fetchCustomers(searchQuery);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, open]);

  // Determine the current value (support both new and legacy interfaces)
  const currentValue = value ?? (defaultValue?.id || defaultValue?.customerId || defaultValue?.customerID);
  
  const selectedCustomer = customers.find(customer => customer.id === currentValue);
  const selectedCustomers = customers.filter(customer => selectedValues.includes(customer.id));

  const handleSelect = (customerId: string) => {
    const selectedCustomer = customers.find(c => c.id === customerId);
    
    if (multiple) {
      const newValues = selectedValues.includes(customerId)
        ? selectedValues.filter(id => id !== customerId)
        : [...selectedValues, customerId];
      onMultipleValueChange?.(newValues);
    } else {
      // Handle new interface
      if (onValueChange) {
        onValueChange(customerId === currentValue ? undefined : customerId);
      }
      
      // Handle legacy interface
      if (onSelect && selectedCustomer) {
        const isDeselecting = customerId === currentValue;
        onSelect(isDeselecting ? null : selectedCustomer);
      }
      
      setOpen(false);
    }
  };

  const getCustomerTypeIcon = (type: string) => {
    switch (type) {
      case 'FARM':
      case 'RANCH':
        return <Building className="h-3 w-3" />;
      case 'VETERINARY_CLINIC':
      case 'RESEARCH_INSTITUTE':
      case 'UNIVERSITY':
        return <Users className="h-3 w-3" />;
      default:
        return <Building className="h-3 w-3" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'VIP':
        return 'text-purple-600 bg-purple-100';
      case 'ENTERPRISE':
        return 'text-blue-600 bg-blue-100';
      case 'PREMIUM':
        return 'text-green-600 bg-green-100';
      case 'STANDARD':
        return 'text-gray-600 bg-gray-100';
      case 'BASIC':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatCustomerDisplay = (customer: CustomerSelectorType) => {
    if (showDetails) {
      return (
        <div className="flex flex-col">
          <div className="font-medium flex items-center gap-2">
            <Building className="h-3 w-3" />
            {customer.label}
            {customer.displayName && customer.displayName !== customer.label && (
              <span className="text-sm text-muted-foreground">
                ({customer.displayName})
              </span>
            )}
          </div>
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {customer.status}
            </Badge>
            {customer.email && (
              <span className="flex items-center gap-1">
                <span>✉</span>
                {customer.email}
              </span>
            )}
            {customer.phone && (
              <span className="flex items-center gap-1">
                <span>📞</span>
                {customer.phone}
              </span>
            )}
          </div>
        </div>
      );
    }
    return customer.label;
  };

  if (multiple) {
    return (
      <div className={cn("w-full", className)}>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={disabled}
            >
              {selectedCustomers.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {selectedCustomers.slice(0, 3).map(customer => (
                    <Badge key={customer.id} variant="secondary" className="text-xs">
                      {customer.label}
                    </Badge>
                  ))}
                  {selectedCustomers.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{selectedCustomers.length - 3} more
                    </Badge>
                  )}
                </div>
              ) : (
                placeholder
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput
                placeholder="Search customers..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandList>
                <CommandEmpty>
                  {loading ? "Loading..." : "No customers found."}
                </CommandEmpty>
                <CommandGroup>
                  {customers.map((customer) => (
                    <CommandItem
                      key={customer.id}
                      value={`${customer.label} ${customer.displayName || ''} ${customer.email || ''} ${customer.phone || ''}`}
                      onSelect={() => handleSelect(customer.id)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedValues.includes(customer.id) ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {formatCustomerDisplay(customer)}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  // Legacy support: wrap component with label and error display
  const selectorComponent = (
    <div className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled}
          >
            {selectedCustomer ? formatCustomerDisplay(selectedCustomer) : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search customers..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <CommandEmpty>
                {loading ? "Loading..." : "No customers found."}
              </CommandEmpty>
              <CommandGroup>
                {customers.map((customer) => (
                  <CommandItem
                    key={customer.id}
                    value={`${customer.label} ${customer.displayName || ''} ${customer.email || ''} ${customer.phone || ''}`}
                    onSelect={() => handleSelect(customer.id)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        currentValue === customer.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {formatCustomerDisplay(customer)}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );

  // If using legacy interface, wrap with label and error
  if (label || error || required) {
    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        {selectorComponent}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  return selectorComponent;
} 
