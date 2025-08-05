import React, { createContext, useContext, useEffect, useState } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// =============================================================================
// DESIGN SYSTEM CONTEXT & CONFIGURATION
// =============================================================================

interface DesignSystemConfig {
  theme: 'light' | 'dark' | 'auto';
  primaryColor: string;
  borderRadius: 'sm' | 'md' | 'lg' | 'xl';
  density: 'compact' | 'comfortable' | 'spacious';
  motion: 'none' | 'reduced' | 'full';
  breakpoints: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    '2xl': number;
  };
}

const defaultConfig: DesignSystemConfig = {
  theme: 'light',
  primaryColor: 'blue',
  borderRadius: 'md',
  density: 'comfortable',
  motion: 'full',
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },
};

const DesignSystemContext = createContext<{
  config: DesignSystemConfig;
  updateConfig: (updates: Partial<DesignSystemConfig>) => void;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}>({
  config: defaultConfig,
  updateConfig: () => {},
  isMobile: false,
  isTablet: false,
  isDesktop: true,
});

export const useDesignSystem = () => {
  const context = useContext(DesignSystemContext);
  if (!context) {
    throw new Error('useDesignSystem must be used within a DesignSystemProvider');
  }
  return context;
};

// =============================================================================
// DESIGN SYSTEM PROVIDER
// =============================================================================

interface DesignSystemProviderProps {
  children: React.ReactNode;
  config?: Partial<DesignSystemConfig>;
}

export const DesignSystemProvider: React.FC<DesignSystemProviderProps> = ({
  children,
  config: initialConfig = {},
}) => {
  const [config, setConfig] = useState<DesignSystemConfig>({
    ...defaultConfig,
    ...initialConfig,
  });
  
  const [screenSize, setScreenSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updateConfig = (updates: Partial<DesignSystemConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const isMobile = screenSize.width < config.breakpoints.md;
  const isTablet = screenSize.width >= config.breakpoints.md && screenSize.width < config.breakpoints.lg;
  const isDesktop = screenSize.width >= config.breakpoints.lg;

  // Apply CSS custom properties for theming
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    const { theme, primaryColor, borderRadius, density } = config;

    // Theme classes
    root.classList.remove('light', 'dark');
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }

    // Primary color
    root.style.setProperty('--primary-color', primaryColor);

    // Border radius
    const radiusValues = {
      sm: '0.25rem',
      md: '0.5rem',
      lg: '0.75rem',
      xl: '1rem',
    };
    root.style.setProperty('--border-radius', radiusValues[borderRadius]);

    // Density spacing
    const densityValues = {
      compact: '0.75',
      comfortable: '1',
      spacious: '1.25',
    };
    root.style.setProperty('--density-scale', densityValues[density]);

  }, [config]);

  return (
    <DesignSystemContext.Provider value={{ config, updateConfig, isMobile, isTablet, isDesktop }}>
      {children}
    </DesignSystemContext.Provider>
  );
};

// =============================================================================
// UNIFIED COMPONENT VARIANTS
// =============================================================================

// Base component variant system
const baseVariants = cva('', {
  variants: {
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
    },
    variant: {
      default: 'border-gray-200 bg-white text-gray-900',
      primary: 'border-blue-200 bg-blue-50 text-blue-900',
      secondary: 'border-gray-200 bg-gray-50 text-gray-900',
      success: 'border-green-200 bg-green-50 text-green-900',
      warning: 'border-yellow-200 bg-yellow-50 text-yellow-900',
      danger: 'border-red-200 bg-red-50 text-red-900',
      ghost: 'border-transparent bg-transparent',
    },
    density: {
      compact: 'p-2 gap-1',
      comfortable: 'p-3 gap-2',
      spacious: 'p-4 gap-3',
    },
    rounded: {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    },
  },
  defaultVariants: {
    size: 'md',
    variant: 'default',
    density: 'comfortable',
    rounded: 'md',
  },
});

// =============================================================================
// UNIFIED LAYOUT SYSTEM
// =============================================================================

interface ResponsiveContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: boolean;
  center?: boolean;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  maxWidth = 'xl',
  padding = true,
  center = true,
  className,
  children,
  ...props
}) => {
  const { isMobile } = useDesignSystem();
  
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-7xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full',
  };

  return (
    <div
      className={cn(
        'w-full',
        maxWidthClasses[maxWidth],
        center && 'mx-auto',
        padding && (isMobile ? 'px-4' : 'px-6'),
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// =============================================================================
// UNIFIED GRID SYSTEM
// =============================================================================

interface ResponsiveGridProps extends React.HTMLAttributes<HTMLDivElement> {
  cols?: {
    default: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end';
  justify?: 'start' | 'center' | 'end' | 'between';
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  cols = { default: 1 },
  gap = 'md',
  align = 'start',
  justify = 'start',
  className,
  children,
  ...props
}) => {
  const gapClasses = {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
  };

  const justifyClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
  };

  const gridColsClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    12: 'grid-cols-12',
  };

  return (
    <div
      className={cn(
        'grid',
        gridColsClasses[cols.default as keyof typeof gridColsClasses],
        cols.sm && `sm:grid-cols-${cols.sm}`,
        cols.md && `md:grid-cols-${cols.md}`,
        cols.lg && `lg:grid-cols-${cols.lg}`,
        cols.xl && `xl:grid-cols-${cols.xl}`,
        gapClasses[gap],
        alignClasses[align],
        justifyClasses[justify],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// =============================================================================
// UNIFIED SPACING SYSTEM
// =============================================================================

interface SpacingProps {
  p?: number;
  px?: number;
  py?: number;
  pt?: number;
  pb?: number;
  pl?: number;
  pr?: number;
  m?: number;
  mx?: number;
  my?: number;
  mt?: number;
  mb?: number;
  ml?: number;
  mr?: number;
}

export const getSpacingClasses = (props: SpacingProps): string => {
  const classes: string[] = [];

  if (props.p) classes.push(`p-${props.p}`);
  if (props.px) classes.push(`px-${props.px}`);
  if (props.py) classes.push(`py-${props.py}`);
  if (props.pt) classes.push(`pt-${props.pt}`);
  if (props.pb) classes.push(`pb-${props.pb}`);
  if (props.pl) classes.push(`pl-${props.pl}`);
  if (props.pr) classes.push(`pr-${props.pr}`);
  if (props.m) classes.push(`m-${props.m}`);
  if (props.mx) classes.push(`mx-${props.mx}`);
  if (props.my) classes.push(`my-${props.my}`);
  if (props.mt) classes.push(`mt-${props.mt}`);
  if (props.mb) classes.push(`mb-${props.mb}`);
  if (props.ml) classes.push(`ml-${props.ml}`);
  if (props.mr) classes.push(`mr-${props.mr}`);

  return classes.join(' ');
};

// =============================================================================
// UNIFIED TYPOGRAPHY SYSTEM
// =============================================================================

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2' | 'caption' | 'overline';
  component?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right' | 'justify';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'muted';
  truncate?: boolean;
  noWrap?: boolean;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body1',
  component,
  weight = 'normal',
  align = 'left',
  color = 'primary',
  truncate = false,
  noWrap = false,
  className,
  children,
  ...props
}) => {
  const { isMobile } = useDesignSystem();

  const variantClasses = {
    h1: isMobile ? 'text-2xl' : 'text-4xl',
    h2: isMobile ? 'text-xl' : 'text-3xl',
    h3: isMobile ? 'text-lg' : 'text-2xl',
    h4: isMobile ? 'text-base' : 'text-xl',
    h5: isMobile ? 'text-sm' : 'text-lg',
    h6: isMobile ? 'text-sm' : 'text-base',
    body1: 'text-base',
    body2: 'text-sm',
    caption: 'text-xs',
    overline: 'text-xs uppercase tracking-wider',
  };

  const weightClasses = {
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
    justify: 'text-justify',
  };

  const colorClasses = {
    primary: 'text-gray-900',
    secondary: 'text-gray-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    danger: 'text-red-600',
    muted: 'text-gray-500',
  };

  const defaultComponents = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    h5: 'h5',
    h6: 'h6',
    body1: 'p',
    body2: 'p',
    caption: 'span',
    overline: 'span',
  };

  const Component = component || defaultComponents[variant] || 'p';

  return (
    <Component
      className={cn(
        variantClasses[variant],
        weightClasses[weight],
        alignClasses[align],
        colorClasses[color],
        truncate && 'truncate',
        noWrap && 'whitespace-nowrap',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

// =============================================================================
// UNIFIED SURFACE SYSTEM
// =============================================================================

interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  border?: boolean;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  interactive?: boolean;
  loading?: boolean;
}

export const Surface: React.FC<SurfaceProps> = ({
  elevation = 'sm',
  variant = 'default',
  border = true,
  rounded = 'md',
  interactive = false,
  loading = false,
  className,
  children,
  ...props
}) => {
  const { config } = useDesignSystem();

  const elevationClasses = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  };

  const variantClasses = {
    default: 'bg-white border-gray-200',
    primary: 'bg-blue-50 border-blue-200',
    secondary: 'bg-gray-50 border-gray-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    danger: 'bg-red-50 border-red-200',
  };

  const roundedClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  };

  return (
    <div
      className={cn(
        'relative transition-all duration-200',
        elevationClasses[elevation],
        variantClasses[variant],
        roundedClasses[rounded],
        border && 'border',
        interactive && 'hover:shadow-md hover:scale-[1.01] cursor-pointer',
        loading && 'opacity-50 pointer-events-none',
        config.motion === 'none' && 'transition-none',
        className
      )}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-inherit">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
        </div>
      )}
      {children}
    </div>
  );
};

// =============================================================================
// UNIFIED ANIMATION SYSTEM
// =============================================================================

interface AnimationProps {
  type?: 'fadeIn' | 'slideIn' | 'scaleIn' | 'bounceIn';
  duration?: 'fast' | 'normal' | 'slow';
  delay?: number;
}

export const useAnimation = (props: AnimationProps = {}) => {
  const { config } = useDesignSystem();
  const { type = 'fadeIn', duration = 'normal', delay = 0 } = props;

  if (config.motion === 'none') {
    return { className: '', style: {} };
  }

  const durationClasses = {
    fast: 'duration-150',
    normal: 'duration-300',
    slow: 'duration-500',
  };

  const animationClasses = {
    fadeIn: 'animate-in fade-in',
    slideIn: 'animate-in slide-in-from-bottom-4',
    scaleIn: 'animate-in zoom-in-95',
    bounceIn: 'animate-in bounce-in',
  };

  return {
    className: cn(animationClasses[type], durationClasses[duration]),
    style: { animationDelay: `${delay}ms` },
  };
};

// =============================================================================
// ACCESSIBILITY UTILITIES
// =============================================================================

interface AccessibilityProps {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  'aria-hidden'?: boolean;
  role?: string;
  tabIndex?: number;
}

export const useAccessibility = (props: AccessibilityProps) => {
  return {
    'aria-label': props['aria-label'],
    'aria-labelledby': props['aria-labelledby'],
    'aria-describedby': props['aria-describedby'],
    'aria-expanded': props['aria-expanded'],
    'aria-hidden': props['aria-hidden'],
    role: props.role,
    tabIndex: props.tabIndex,
  };
};

// =============================================================================
// MOBILE DETECTION UTILITIES
// =============================================================================

export const useMobileDetection = () => {
  const { isMobile, isTablet, isDesktop } = useDesignSystem();
  
  return {
    isMobile,
    isTablet,
    isDesktop,
    isTouchDevice: isMobile || isTablet,
    isSmallScreen: isMobile,
    isMediumScreen: isTablet,
    isLargeScreen: isDesktop,
  };
};

// =============================================================================
// PERFORMANCE UTILITIES
// =============================================================================

export const usePerformance = () => {
  const { config } = useDesignSystem();
  
  const shouldReduceMotion = config.motion === 'none' || config.motion === 'reduced';
  const shouldPreferColors = config.theme === 'light';
  const shouldOptimizeImages = config.density === 'compact';
  
  return {
    shouldReduceMotion,
    shouldPreferColors,
    shouldOptimizeImages,
    perfMode: config.density === 'compact' ? 'high' : 'normal',
  };
};

// =============================================================================
// EXPORTS
// =============================================================================

export {
  baseVariants,
  type ResponsiveContainerProps,
  type ResponsiveGridProps,
  type SpacingProps,
  type TypographyProps,
  type SurfaceProps,
  type AnimationProps,
  type AccessibilityProps,
  type DesignSystemConfig,
};

export default {
  DesignSystemProvider,
  useDesignSystem,
  ResponsiveContainer,
  ResponsiveGrid,
  Typography,
  Surface,
  useAnimation,
  useAccessibility,
  useMobileDetection,
  usePerformance,
  getSpacingClasses,
}; 