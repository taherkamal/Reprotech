import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useDebounce } from 'use-debounce';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useFloating, autoUpdate, offset, flip, shift } from '@floating-ui/react';
import Fuse from 'fuse.js';
import { toast } from 'sonner';
import { ErrorBoundary } from 'react-error-boundary';
import { 
  Check, 
  ChevronsUpDown, 
  Search, 
  X, 
  Loader2, 
  AlertCircle, 
  Users,
  Building,
  Mail,
  Phone,
  Badge,
  Star,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge as UIBadge } from '@/components/ui/Badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  selectorsService,
  enhancedSelectorsService,
  type EnhancedCustomerData as ServiceCustomerData,
  type CustomerSearchParams,
  type CustomerSelectorResponse
} from '@/services/enhancedSelectorsService';

// Enhanced Customer Interface
export interface EnhancedCustomerData {
  id: string;
  value: string;
  label: string;
  displayName?: string;
  email?: string;
  phone?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  avatar?: string;
  type?: 'PREMIUM' | 'STANDARD' | 'VIP';
  lastActivity?: string;
  animalsCount?: number;
  tags?: string[];
  location?: string;
  priority?: number;
  address?: string;
  city?: string;
  country?: string;
  isVip?: boolean;
  lastContactDate?: string;
  totalSpent?: number;
  preferredContactMethod?: 'email' | 'phone' | 'whatsapp';
}

// Advanced Props Interface
export interface EnhancedCustomerSelectorProps {
  // Core Selection Props
  value?: string;
  onValueChange?: (value: string) => void;
  
  // Legacy Interface Support
  onSelect?: (customer: EnhancedCustomerData) => void;
  defaultValue?: string;
  
  // UI Configuration
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  
  // Form Integration
  label?: string;
  description?: string;
  required?: boolean;
  error?: string;
  
  // Advanced Features
  searchable?: boolean;
  clearable?: boolean;
  multiple?: boolean;
  virtualized?: boolean;
  maxHeight?: number;
  
  // Filtering & Sorting
  filterByStatus?: ('ACTIVE' | 'INACTIVE' | 'PENDING')[];
  filterByType?: ('PREMIUM' | 'STANDARD' | 'VIP')[];
  sortBy?: 'name' | 'priority' | 'lastActivity' | 'animalsCount';
  sortOrder?: 'asc' | 'desc';
  
  // Display Options
  showAvatar?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showStatus?: boolean;
  showAnimalsCount?: boolean;
  showTags?: boolean;
  
  // Performance Options
  enableInfiniteScroll?: boolean;
  pageSize?: number;
  preloadItems?: number;
  
  // Callbacks
  onSearch?: (query: string) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onClear?: () => void;
}

// Fuzzy Search Configuration
const fuseOptions = {
  keys: [
    { name: 'label', weight: 0.4 },
    { name: 'displayName', weight: 0.3 },
    { name: 'email', weight: 0.2 },
    { name: 'phone', weight: 0.1 }
  ],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 1
};

// Error Fallback Component
const ErrorFallback = ({ error, resetErrorBoundary }: any) => (
  <div className="p-4 text-center border border-red-200 rounded-lg bg-red-50">
    <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
    <h3 className="text-sm font-medium text-red-800 mb-1">Customer Selector Error</h3>
    <p className="text-xs text-red-600 mb-3">{error.message}</p>
    <Button size="sm" variant="outline" onClick={resetErrorBoundary}>
      Try Again
    </Button>
  </div>
);

// Customer Item Component
const CustomerItem = React.memo(({ 
  customer, 
  isSelected, 
  onClick, 
  showAvatar = true,
  showEmail = true,
  showPhone = false,
  showStatus = true,
  showAnimalsCount = false,
  showTags = false,
  style
}: {
  customer: EnhancedCustomerData;
  isSelected: boolean;
  onClick: () => void;
  showAvatar?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showStatus?: boolean;
  showAnimalsCount?: boolean;
  showTags?: boolean;
  style?: React.CSSProperties;
}) => {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-gray-100 text-gray-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type?: string) => {
    switch (type) {
      case 'VIP': return <Star className="h-3 w-3 text-yellow-500" />;
      case 'PREMIUM': return <Badge className="h-3 w-3 text-blue-500" />;
      default: return <Users className="h-3 w-3 text-gray-500" />;
    }
  };

  return (
    <motion.div
      style={style}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        "flex items-center space-x-3 p-3 cursor-pointer hover:bg-accent rounded-lg transition-colors",
        isSelected && "bg-accent"
      )}
      onClick={onClick}
    >
      {/* Selection Indicator */}
      <div className="flex-shrink-0">
        <Check
          className={cn(
            "h-4 w-4 transition-opacity",
            isSelected ? "opacity-100" : "opacity-0"
          )}
        />
      </div>

      {/* Avatar */}
      {showAvatar && (
        <Avatar className="h-8 w-8">
          <AvatarImage src={customer.avatar} />
          <AvatarFallback className="text-xs">
            {customer.label.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Customer Information */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium truncate">
            {customer.displayName || customer.label}
          </p>
          {customer.type && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  {getTypeIcon(customer.type)}
                </TooltipTrigger>
                <TooltipContent>
                  <p>{customer.type} Customer</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        
        {showEmail && customer.email && (
          <div className="flex items-center space-x-1 mt-1">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
          </div>
        )}
        
        {showPhone && customer.phone && (
          <div className="flex items-center space-x-1 mt-1">
            <Phone className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">{customer.phone}</p>
          </div>
        )}

        {showTags && customer.tags && customer.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {customer.tags.slice(0, 3).map((tag, index) => (
              <UIBadge key={index} variant="secondary" className="text-xs px-1 py-0">
                {tag}
              </UIBadge>
            ))}
            {customer.tags.length > 3 && (
              <UIBadge variant="outline" className="text-xs px-1 py-0">
                +{customer.tags.length - 3}
              </UIBadge>
            )}
          </div>
        )}
      </div>

      {/* Status & Metadata */}
      <div className="flex flex-col items-end space-y-1">
        {showStatus && customer.status && (
          <UIBadge className={cn("text-xs px-2 py-0", getStatusColor(customer.status))}>
            {customer.status}
          </UIBadge>
        )}
        
        {showAnimalsCount && customer.animalsCount !== undefined && (
          <div className="flex items-center space-x-1">
            <Users className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{customer.animalsCount}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
});

CustomerItem.displayName = 'CustomerItem';

// Main Enhanced Customer Selector Component
export function EnhancedCustomerSelector({
  value,
  onValueChange,
  onSelect,
  defaultValue,
  placeholder = "Select customer...",
  disabled = false,
  className,
  size = 'md',
  variant = 'default',
  label,
  description,
  required = false,
  error,
  searchable = true,
  clearable = false,
  virtualized = true,
  maxHeight = 300,
  filterByStatus,
  filterByType,
  sortBy = 'name',
  sortOrder = 'asc',
  showAvatar = true,
  showEmail = true,
  showPhone = false,
  showStatus = true,
  showAnimalsCount = false,
  showTags = false,
  enableInfiniteScroll = false,
  pageSize = 50,
  onSearch,
  onOpen,
  onClose,
  onClear
}: EnhancedCustomerSelectorProps) {
  // State Management
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery] = useDebounce(searchQuery, 300);
  
  // Refs
  const parentRef = useRef<HTMLDivElement>(null);
  
  // Current value handling (backward compatibility)
  const currentValue = value || defaultValue;
  
  // Floating UI
  const { refs, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    middleware: [offset(5), flip(), shift()],
    whileElementsMounted: autoUpdate,
  });

  // Data Fetching with React Query
  const {
    data: apiResponse,
    isLoading,
    error: queryError,
    refetch
  } = useQuery({
    queryKey: ['customers', debouncedSearchQuery, filterByStatus, filterByType],
    queryFn: () => enhancedSelectorsService.getCustomerSelector({
      search: debouncedSearchQuery,
      status: filterByStatus,
      type: filterByType,
      limit: pageSize
    }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Transform service data to component interface
  const customers = useMemo(() => {
    if (!apiResponse?.data) return [];
    
    return apiResponse.data.map((customer: ServiceCustomerData): EnhancedCustomerData => ({
      id: customer.id,
      value: customer.value,
      label: customer.label,
      displayName: customer.displayName || customer.label,
      email: customer.email,
      phone: customer.phone,
      status: (customer.status as 'ACTIVE' | 'INACTIVE' | 'PENDING') || 'ACTIVE',
      avatar: customer.avatar,
      type: customer.type || 'STANDARD',
      animalsCount: customer.animalsCount || 0,
      address: typeof customer.address === 'object' ? 
        `${customer.address?.street || ''} ${customer.address?.city || ''}`.trim() : 
        customer.address,
      city: customer.address?.city,
      country: customer.address?.country,
      tags: customer.tags || [],
      priority: customer.priority || 1,
      lastActivity: customer.lastActivity || new Date().toISOString(),
      // Set defaults for missing properties
      isVip: false,
      lastContactDate: new Date().toISOString(),
      totalSpent: 0,
      preferredContactMethod: 'email' as const,
    }));
  }, [apiResponse]);

  // Fuzzy Search Implementation
  const fuse = useMemo(() => new Fuse(customers, fuseOptions), [customers]);
  
  const filteredAndSortedCustomers = useMemo(() => {
    let result = customers;

    // Apply fuzzy search
    if (debouncedSearchQuery && customers.length > 0) {
      const searchResults = fuse.search(debouncedSearchQuery);
      result = searchResults.map(({ item }) => item);
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = (a.displayName || a.label).localeCompare(b.displayName || b.label);
          break;
        case 'priority':
          comparison = (a.priority || 0) - (b.priority || 0);
          break;
        case 'lastActivity':
          comparison = new Date(a.lastActivity || 0).getTime() - new Date(b.lastActivity || 0).getTime();
          break;
        case 'animalsCount':
          comparison = (a.animalsCount || 0) - (b.animalsCount || 0);
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [customers, debouncedSearchQuery, fuse, sortBy, sortOrder]);

  // Virtualization
  const virtualizer = useVirtualizer({
    count: filteredAndSortedCustomers.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60,
    overscan: 5,
  });

  // Selected customer
  const selectedCustomer = useMemo(() => 
    customers.find(c => c.id === currentValue), 
    [customers, currentValue]
  );

  // Event Handlers
  const handleSelect = useCallback((customer: EnhancedCustomerData) => {
    const customerId = customer.id;
    
    // New interface
    onValueChange?.(customerId);
    
    // Legacy interface
    onSelect?.(customer);
    
    setOpen(false);
    
    toast.success(`Selected ${customer.displayName || customer.label}`);
  }, [onValueChange, onSelect]);

  const handleClear = useCallback(() => {
    onValueChange?.('');
    onSelect?.(undefined as any);
    onClear?.();
    toast.info('Customer selection cleared');
  }, [onValueChange, onSelect, onClear]);

  const handleOpenChange = useCallback((newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      onOpen?.();
    } else {
      onClose?.();
      setSearchQuery('');
    }
  }, [onOpen, onClose]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  }, [onSearch]);

  // Size variants
  const sizeClasses = {
    sm: 'h-8 text-xs px-2',
    md: 'h-10 text-sm px-3',
    lg: 'h-12 text-base px-4'
  };

  // Render the component
  const selectorComponent = (
    <div className={cn("relative w-full", className)}>
      {/* Trigger Button */}
      <Button
        ref={refs.setReference}
        variant={variant === 'default' ? 'outline' : variant}
        role="combobox"
        aria-expanded={open}
        className={cn(
          "w-full justify-between font-normal",
          sizeClasses[size],
          error && "border-red-500 focus:border-red-500 focus:ring-red-500",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        disabled={disabled}
        onClick={() => handleOpenChange(!open)}
      >
        <div className="flex items-center space-x-2 flex-1 min-w-0">
          {selectedCustomer ? (
            <>
              {showAvatar && (
                <Avatar className="h-5 w-5">
                  <AvatarImage src={selectedCustomer.avatar} />
                  <AvatarFallback className="text-xs">
                    {selectedCustomer.label.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              )}
              <span className="truncate">
                {selectedCustomer.displayName || selectedCustomer.label}
              </span>
              {selectedCustomer.status && showStatus && (
                <UIBadge variant="secondary" className="text-xs">
                  {selectedCustomer.status}
                </UIBadge>
              )}
            </>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </div>
        
        <div className="flex items-center space-x-1 flex-shrink-0">
          {clearable && selectedCustomer && (
            <Button
              size="sm"
              variant="ghost"
              className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
          <ChevronsUpDown className="h-4 w-4 opacity-50" />
        </div>
      </Button>

      {/* Dropdown Content */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={refs.setFloating}
            style={floatingStyles}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              "z-50 w-full min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md",
              "focus:outline-none"
            )}
          >
            {/* Search Input */}
            {searchable && (
              <div className="flex items-center border-b px-3 py-2">
                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                <Input
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="flex-1 border-0 p-0 text-sm bg-transparent focus-visible:outline-none focus-visible:ring-0"
                  autoFocus
                />
                {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              </div>
            )}

            {/* Results */}
            <ScrollArea className="max-h-[300px]">
              {queryError ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  <AlertCircle className="h-4 w-4 mx-auto mb-2" />
                  Error loading customers
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() => refetch()}
                  >
                    Retry
                  </Button>
                </div>
              ) : filteredAndSortedCustomers.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading customers...
                    </div>
                  ) : (
                    <>No customers found.</>
                  )}
                </div>
              ) : virtualized ? (
                <div
                  ref={parentRef}
                  className="w-full"
                  style={{
                    height: `${Math.min(maxHeight, virtualizer.getTotalSize())}px`,
                    overflow: 'auto',
                  }}
                >
                  <div
                    style={{
                      height: `${virtualizer.getTotalSize()}px`,
                      width: '100%',
                      position: 'relative',
                    }}
                  >
                    {virtualizer.getVirtualItems().map((virtualItem) => {
                      const customer = filteredAndSortedCustomers[virtualItem.index];
                      return (
                        <CustomerItem
                          key={customer.id}
                          customer={customer}
                          isSelected={currentValue === customer.id}
                          onClick={() => handleSelect(customer)}
                          showAvatar={showAvatar}
                          showEmail={showEmail}
                          showPhone={showPhone}
                          showStatus={showStatus}
                          showAnimalsCount={showAnimalsCount}
                          showTags={showTags}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: `${virtualItem.size}px`,
                            transform: `translateY(${virtualItem.start}px)`,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-1">
                  {filteredAndSortedCustomers.map((customer) => (
                    <CustomerItem
                      key={customer.id}
                      customer={customer}
                      isSelected={currentValue === customer.id}
                      onClick={() => handleSelect(customer)}
                      showAvatar={showAvatar}
                      showEmail={showEmail}
                      showPhone={showPhone}
                      showStatus={showStatus}
                      showAnimalsCount={showAnimalsCount}
                      showTags={showTags}
                    />
                  ))}
                </div>
              )}
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // Legacy wrapper with label and error
  if (label || description || error || required) {
    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </label>
        )}
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        {selectorComponent}
        {error && (
          <p className="text-sm font-medium text-destructive">{error}</p>
        )}
      </div>
    );
  }

  return selectorComponent;
}

// Error Boundary Wrapper
export function CustomerSelector(props: EnhancedCustomerSelectorProps) {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <EnhancedCustomerSelector {...props} />
    </ErrorBoundary>
  );
}
