import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Bell, 
  Settings, 
  User, 
  Home,
  Grid3X3,
  List,
  Filter,
  MoreHorizontal,
  Wifi,
  WifiOff,
  Battery,
  Signal,
  Smartphone,
  Tablet,
  Monitor,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Zap,
  Activity,
  Eye,
  EyeOff
} from 'lucide-react';
import { useDesignSystem, useMobileDetection, Typography, Surface, ResponsiveContainer } from './DesignSystem';
import { Button } from './Button';
import { Input } from './Input';
import { cn } from '@/lib/utils';

// =============================================================================
// MOBILE NAVIGATION INTERFACES
// =============================================================================

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
  children?: NavigationItem[];
  isActive?: boolean;
  disabled?: boolean;
}

interface MobileNavigationProps {
  items: NavigationItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  onClose?: () => void;
  showBadges?: boolean;
}

interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
  onBackClick?: () => void;
  showBack?: boolean;
  actions?: React.ReactNode;
  searchable?: boolean;
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
}

interface MobileTabsProps {
  tabs: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    badge?: number;
    disabled?: boolean;
  }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  scrollable?: boolean;
}

interface MobileActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  actions: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    variant?: 'default' | 'destructive' | 'primary';
    onClick: () => void;
    disabled?: boolean;
  }>;
}

interface MobileBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  height?: 'small' | 'medium' | 'large' | 'full';
  dismissible?: boolean;
}

// =============================================================================
// MOBILE HEADER COMPONENT
// =============================================================================

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  title,
  subtitle,
  onMenuClick,
  onBackClick,
  showBack = false,
  actions,
  searchable = false,
  onSearch,
  searchPlaceholder = 'Search...',
}) => {
  const { isMobile } = useMobileDetection();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  return (
    <Surface
      elevation="sm"
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between h-14 px-4">
        {/* Left Section */}
        <div className="flex items-center space-x-3">
          {showBack && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onBackClick}
              className="hover:bg-gray-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          
          {!showBack && onMenuClick && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onMenuClick}
              className="hover:bg-gray-100"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}

          {!isSearchOpen && (
            <div className="min-w-0 flex-1">
              <Typography variant="h6" className="truncate font-semibold">
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="secondary" className="truncate">
                  {subtitle}
                </Typography>
              )}
            </div>
          )}
        </div>

        {/* Search Bar */}
        {isSearchOpen && (
          <form onSubmit={handleSearchSubmit} className="flex-1 mx-4">
            <Input
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              startIcon={<Search className="h-4 w-4" />}
              endIcon={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setIsSearchOpen(false)}
                  className="hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              }
              autoFocus
              className="bg-gray-50 border-gray-200"
            />
          </form>
        )}

        {/* Right Section */}
        <div className="flex items-center space-x-2">
          {searchable && !isSearchOpen && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsSearchOpen(true)}
              className="hover:bg-gray-100"
            >
              <Search className="h-5 w-5" />
            </Button>
          )}
          
          {actions}
        </div>
      </div>
    </Surface>
  );
};

// =============================================================================
// MOBILE NAVIGATION COMPONENT
// =============================================================================

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  items,
  currentPath,
  onNavigate,
  onClose,
  showBadges = true,
}) => {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const renderNavigationItem = (item: NavigationItem, level: number = 0) => {
    const isActive = item.path === currentPath;
    const isExpanded = expandedItems.includes(item.id);
    const hasChildren = item.children && item.children.length > 0;

    return (
      <div key={item.id} className="select-none">
        <div
          className={cn(
            'flex items-center justify-between px-4 py-3 cursor-pointer transition-colors',
            isActive ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : 'text-gray-700',
            item.disabled && 'opacity-50 cursor-not-allowed',
            `pl-${4 + level * 4}` // Indent based on level
          )}
          onClick={() => {
            if (item.disabled) return;
            
            if (hasChildren) {
              toggleExpanded(item.id);
            } else {
              onNavigate(item.path);
              onClose?.();
            }
          }}
        >
          <div className="flex items-center space-x-3">
            {item.icon}
            <span className="font-medium">{item.label}</span>
            {showBadges && item.badge && (
              <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                {item.badge}
              </span>
            )}
          </div>
          
          {hasChildren && (
            <div className="text-gray-400">
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </div>
          )}
        </div>

        {/* Render children if expanded */}
        {hasChildren && isExpanded && (
          <div className="bg-gray-50">
            {item.children!.map(child => renderNavigationItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="space-y-1">
        {items.map(item => renderNavigationItem(item))}
      </div>
    </div>
  );
};

// =============================================================================
// MOBILE TABS COMPONENT
// =============================================================================

export const MobileTabs: React.FC<MobileTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  variant = 'default',
  scrollable = true,
}) => {
  const { isMobile } = useMobileDetection();

  const getTabClasses = (isActive: boolean, disabled: boolean) => {
    const baseClasses = 'flex items-center space-x-2 px-4 py-3 font-medium transition-colors';
    
    if (disabled) {
      return cn(baseClasses, 'text-gray-400 cursor-not-allowed');
    }

    switch (variant) {
      case 'pills':
        return cn(
          baseClasses,
          'rounded-full',
          isActive 
            ? 'bg-blue-600 text-white' 
            : 'text-gray-600 hover:bg-gray-100'
        );
      case 'underline':
        return cn(
          baseClasses,
          'border-b-2',
          isActive 
            ? 'border-blue-600 text-blue-600' 
            : 'border-transparent text-gray-600 hover:text-gray-900'
        );
      default:
        return cn(
          baseClasses,
          isActive 
            ? 'bg-blue-50 text-blue-600' 
            : 'text-gray-600 hover:bg-gray-50'
        );
    }
  };

  return (
    <div className={cn(
      'flex',
      scrollable && 'overflow-x-auto scrollbar-hide',
      variant === 'underline' && 'border-b border-gray-200'
    )}>
      <div className="flex space-x-1 min-w-full">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && onTabChange(tab.id)}
            className={cn(
              getTabClasses(tab.id === activeTab, tab.disabled || false),
              'whitespace-nowrap'
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

// =============================================================================
// MOBILE ACTION SHEET COMPONENT
// =============================================================================

export const MobileActionSheet: React.FC<MobileActionSheetProps> = ({
  isOpen,
  onClose,
  title,
  actions,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-md bg-white rounded-t-xl shadow-xl animate-in slide-in-from-bottom-full duration-300">
        {title && (
          <div className="px-6 py-4 border-b border-gray-200">
            <Typography variant="h6" className="text-center">
              {title}
            </Typography>
          </div>
        )}
        
        <div className="p-4 space-y-2">
          {actions.map(action => (
            <Button
              key={action.id}
              variant={action.variant || 'ghost'}
              onClick={() => {
                action.onClick();
                onClose();
              }}
              disabled={action.disabled}
              className="w-full justify-start"
              leftIcon={action.icon}
            >
              {action.label}
            </Button>
          ))}
        </div>
        
        <div className="p-4 border-t border-gray-200">
          <Button
            variant="secondary"
            onClick={onClose}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// MOBILE BOTTOM SHEET COMPONENT
// =============================================================================

export const MobileBottomSheet: React.FC<MobileBottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  children,
  height = 'medium',
  dismissible = true,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragY, setDragY] = useState(0);

  const heightClasses = {
    small: 'h-1/3',
    medium: 'h-1/2',
    large: 'h-2/3',
    full: 'h-full',
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!dismissible) return;
    setIsDragging(true);
    setDragY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !dismissible) return;
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - dragY;
    
    if (deltaY > 0) {
      // Only allow dragging down
      setDragY(currentY);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging || !dismissible) return;
    setIsDragging(false);
    
    // If dragged down significantly, close the sheet
    if (dragY > 100) {
      onClose();
    }
    
    setDragY(0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={dismissible ? onClose : undefined}
      />

      {/* Sheet */}
      <div 
        className={cn(
          'relative w-full max-w-md bg-white rounded-t-xl shadow-xl animate-in slide-in-from-bottom-full duration-300',
          heightClasses[height]
        )}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag Handle */}
        {dismissible && (
          <div className="flex justify-center py-2">
            <div className="w-8 h-1 bg-gray-300 rounded-full" />
          </div>
        )}

        {/* Header */}
        {title && (
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <Typography variant="h6">
                {title}
              </Typography>
              {dismissible && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// MOBILE LAYOUT WRAPPER
// =============================================================================

interface MobileLayoutProps {
  children: React.ReactNode;
  navigation?: NavigationItem[];
  currentPath?: string;
  onNavigate?: (path: string) => void;
  header?: MobileHeaderProps;
  showNavigation?: boolean;
  className?: string;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  navigation = [],
  currentPath = '',
  onNavigate = () => {},
  header,
  showNavigation = true,
  className,
}) => {
  const { isMobile } = useMobileDetection();
  const [isNavOpen, setIsNavOpen] = useState(false);

  const handleMenuClick = () => {
    setIsNavOpen(true);
  };

  const handleCloseNav = () => {
    setIsNavOpen(false);
  };

  return (
    <div className={cn('min-h-screen bg-gray-50', className)}>
      {/* Header */}
      {header && (
        <MobileHeader
          {...header}
          onMenuClick={showNavigation ? handleMenuClick : header.onMenuClick}
        />
      )}

      {/* Navigation Drawer */}
      {showNavigation && (
        <div
          className={cn(
            'fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-xl transform transition-transform duration-300',
            isNavOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <Typography variant="h6">Navigation</Typography>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCloseNav}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          <MobileNavigation
            items={navigation}
            currentPath={currentPath}
            onNavigate={onNavigate}
            onClose={handleCloseNav}
          />
        </div>
      )}

      {/* Backdrop */}
      {isNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={handleCloseNav}
        />
      )}

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};

// =============================================================================
// MOBILE FIELD TOOLBAR
// =============================================================================

interface MobileFieldToolbarProps {
  onScan?: () => void;
  onCamera?: () => void;
  onVoiceNote?: () => void;
  onGPS?: () => void;
  batteryLevel?: number;
  isOnline?: boolean;
  syncStatus?: 'idle' | 'syncing' | 'error';
  className?: string;
}

export const MobileFieldToolbar: React.FC<MobileFieldToolbarProps> = ({
  onScan,
  onCamera,
  onVoiceNote,
  onGPS,
  batteryLevel,
  isOnline = true,
  syncStatus = 'idle',
  className,
}) => {
  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-green-600';
    if (level > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSyncIcon = () => {
    switch (syncStatus) {
      case 'syncing':
        return <Activity className="h-4 w-4 animate-spin" />;
      case 'error':
        return <X className="h-4 w-4 text-red-600" />;
      default:
        return <Zap className="h-4 w-4 text-green-600" />;
    }
  };

  return (
    <Surface
      elevation="sm"
      className={cn('fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm', className)}
    >
      <div className="flex items-center justify-between p-4">
        {/* Field Tools */}
        <div className="flex items-center space-x-4">
          {onScan && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onScan}
              className="rounded-full bg-blue-50 hover:bg-blue-100"
            >
              <Grid3X3 className="h-5 w-5 text-blue-600" />
            </Button>
          )}
          
          {onCamera && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onCamera}
              className="rounded-full bg-green-50 hover:bg-green-100"
            >
              <Eye className="h-5 w-5 text-green-600" />
            </Button>
          )}
          
          {onVoiceNote && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onVoiceNote}
              className="rounded-full bg-purple-50 hover:bg-purple-100"
            >
              <Volume2 className="h-5 w-5 text-purple-600" />
            </Button>
          )}
          
          {onGPS && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onGPS}
              className="rounded-full bg-orange-50 hover:bg-orange-100"
            >
              <Activity className="h-5 w-5 text-orange-600" />
            </Button>
          )}
        </div>

        {/* Status Indicators */}
        <div className="flex items-center space-x-3">
          {/* Sync Status */}
          <div className="flex items-center space-x-1">
            {getSyncIcon()}
            <span className="text-xs text-gray-600">
              {syncStatus === 'syncing' ? 'Syncing...' : 'Synced'}
            </span>
          </div>
          
          {/* Connection Status */}
          <div className="flex items-center space-x-1">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-green-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-600" />
            )}
            <span className="text-xs text-gray-600">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          
          {/* Battery Level */}
          {batteryLevel !== undefined && (
            <div className="flex items-center space-x-1">
              <Battery className={cn('h-4 w-4', getBatteryColor(batteryLevel))} />
              <span className="text-xs text-gray-600">{batteryLevel}%</span>
            </div>
          )}
        </div>
      </div>
    </Surface>
  );
};

// =============================================================================
// EXPORTS
// =============================================================================

export {
  type NavigationItem,
  type MobileNavigationProps,
  type MobileHeaderProps,
  type MobileTabsProps,
  type MobileActionSheetProps,
  type MobileBottomSheetProps,
  type MobileLayoutProps,
  type MobileFieldToolbarProps,
}; 