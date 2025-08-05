// Mobile utility functions for the finance module

export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768; // md breakpoint
};

export const isTablet = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 768 && window.innerWidth < 1024; // md to lg breakpoint
};

export const isDesktop = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 1024; // lg breakpoint and above
};

export const getTouchFriendlySize = (size: 'sm' | 'md' | 'lg'): string => {
  const mobile = isMobile();
  const sizeMap = {
    sm: mobile ? 'h-10 w-10' : 'h-8 w-8',
    md: mobile ? 'h-12 w-12' : 'h-10 w-10',
    lg: mobile ? 'h-14 w-14' : 'h-12 w-12'
  };
  return sizeMap[size];
};

export const getMobileTextSize = (size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'): string => {
  const mobile = isMobile();
  const sizeMap = {
    xs: mobile ? 'text-xs' : 'text-xs',
    sm: mobile ? 'text-sm' : 'text-sm',
    md: mobile ? 'text-base' : 'text-lg',
    lg: mobile ? 'text-lg' : 'text-xl',
    xl: mobile ? 'text-xl' : 'text-2xl'
  };
  return sizeMap[size];
};

export const getMobileSpacing = (spacing: 'xs' | 'sm' | 'md' | 'lg'): string => {
  const mobile = isMobile();
  const spacingMap = {
    xs: mobile ? 'p-2' : 'p-3',
    sm: mobile ? 'p-3' : 'p-4',
    md: mobile ? 'p-4' : 'p-6',
    lg: mobile ? 'p-6' : 'p-8'
  };
  return spacingMap[spacing];
};

export const responsiveGridCols = (
  mobile: number = 1, 
  tablet: number = 2, 
  desktop: number = 4
): string => {
  return `grid-cols-${mobile} md:grid-cols-${tablet} lg:grid-cols-${desktop}`;
};

export const responsiveFlexDirection = (
  mobile: 'row' | 'col' = 'col',
  desktop: 'row' | 'col' = 'row'
): string => {
  return `flex-${mobile} lg:flex-${desktop}`;
};

export const hiddenOnMobile = (): string => 'hidden lg:block';
export const hiddenOnDesktop = (): string => 'lg:hidden';
export const mobileOnly = (): string => 'block lg:hidden';
export const desktopOnly = (): string => 'hidden lg:block';

export const touchTargetSize = (): string => 'min-h-[44px] min-w-[44px]'; // Apple's recommended minimum touch target

export const mobileScrollable = (): string => 'overflow-x-auto scrollbar-hide';

export const responsiveText = (
  mobile: string,
  desktop: string
): string => `${mobile} lg:${desktop}`;

export const adaptiveModal = (): string => {
  return isMobile() 
    ? 'fixed inset-0 bg-white z-50 overflow-y-auto' 
    : 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
};

export const adaptiveModalContent = (): string => {
  return isMobile()
    ? 'h-full flex flex-col'
    : 'bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4';
};

export const mobileFormSpacing = (): string => 'space-y-4 lg:space-y-6';

export const mobileButtonGroup = (): string => 'flex flex-col space-y-2 lg:flex-row lg:space-y-0 lg:space-x-3';

export const formatCurrencyMobile = (amount: number): string => {
  const mobile = isMobile();
  if (mobile && amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M SAR`;
  } else if (mobile && amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}K SAR`;
  }
  return `${amount.toLocaleString()} SAR`;
};

// Device-specific optimizations
export const optimizeForDevice = () => {
  if (typeof window === 'undefined') return;

  // Disable zoom on iOS when focusing inputs
  const metaViewport = document.querySelector('meta[name="viewport"]');
  if (metaViewport && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
    metaViewport.setAttribute('content', 
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
    );
  }

  // Add touch-action styles for better scrolling
  document.body.style.touchAction = 'pan-x pan-y';
};

// Keyboard handling for mobile
export const handleMobileKeyboard = (callback: (isOpen: boolean) => void) => {
  if (typeof window === 'undefined') return;

  let initialViewportHeight = window.visualViewport?.height || window.innerHeight;

  const handleViewportChange = () => {
    const currentHeight = window.visualViewport?.height || window.innerHeight;
    const heightDifference = initialViewportHeight - currentHeight;
    const isKeyboardOpen = heightDifference > 150; // threshold for keyboard detection
    callback(isKeyboardOpen);
  };

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportChange);
    return () => window.visualViewport?.removeEventListener('resize', handleViewportChange);
  }

  window.addEventListener('resize', handleViewportChange);
  return () => window.removeEventListener('resize', handleViewportChange);
};

// Performance optimization for mobile
export const throttle = (func: Function, delay: number) => {
  let timeoutId: NodeJS.Timeout;
  let lastExecTime = 0;
  
  return function (this: any, ...args: any[]) {
    const currentTime = Date.now();
    
    if (currentTime - lastExecTime > delay) {
      func.apply(this, args);
      lastExecTime = currentTime;
    } else {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
        lastExecTime = Date.now();
      }, delay - (currentTime - lastExecTime));
    }
  };
};

export const debounce = (func: Function, delay: number) => {
  let timeoutId: NodeJS.Timeout;
  
  return function (this: any, ...args: any[]) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

export default {
  isMobile,
  isTablet,
  isDesktop,
  getTouchFriendlySize,
  getMobileTextSize,
  getMobileSpacing,
  responsiveGridCols,
  responsiveFlexDirection,
  hiddenOnMobile,
  hiddenOnDesktop,
  mobileOnly,
  desktopOnly,
  touchTargetSize,
  mobileScrollable,
  responsiveText,
  adaptiveModal,
  adaptiveModalContent,
  mobileFormSpacing,
  mobileButtonGroup,
  formatCurrencyMobile,
  optimizeForDevice,
  handleMobileKeyboard,
  throttle,
  debounce
}; 