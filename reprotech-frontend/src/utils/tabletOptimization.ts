// Tablet optimization utilities for Reprotech application
export interface TabletInfo {
  isTablet: boolean;
  isPadOS: boolean;
  isAndroidTablet: boolean;
  isWindowsTablet: boolean;
  screenSize: string;
  orientation: 'portrait' | 'landscape';
  touchSupport: boolean;
  devicePixelRatio: number;
}

export const getTabletInfo = (): TabletInfo => {
  const userAgent = navigator.userAgent;
  const width = window.innerWidth;
  const height = window.innerHeight;
  
  // Detect tablet types
  const isPadOS = /iPad|iPadOS/.test(userAgent) || 
                  (/Mac/.test(userAgent) && 'ontouchend' in document);
  const isAndroidTablet = /Android/.test(userAgent) && !/Mobile/.test(userAgent);
  const isWindowsTablet = /Windows/.test(userAgent) && /Touch/.test(userAgent);
  
  // Basic tablet detection
  const isTablet = isPadOS || isAndroidTablet || isWindowsTablet || 
                   (width >= 768 && width <= 1024);
  
  return {
    isTablet,
    isPadOS,
    isAndroidTablet,
    isWindowsTablet,
    screenSize: `${width}x${height}`,
    orientation: width > height ? 'landscape' : 'portrait',
    touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    devicePixelRatio: window.devicePixelRatio || 1
  };
};

export const optimizeForTablet = () => {
  const tabletInfo = getTabletInfo();
  
  if (!tabletInfo.isTablet) return;
  
  // Prevent zoom on input focus (especially for iOS)
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport && tabletInfo.isPadOS) {
    viewport.setAttribute('content', 
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
    );
  }
  
  // Add tablet-specific CSS classes
  document.body.classList.add('tablet-optimized');
  
  if (tabletInfo.isPadOS) {
    document.body.classList.add('ipad-optimized');
  }
  
  if (tabletInfo.isAndroidTablet) {
    document.body.classList.add('android-tablet-optimized');
  }
  
  // Optimize touch actions
  document.body.style.touchAction = 'pan-x pan-y';
  
  // Prevent overscroll bounce on iOS
  if (tabletInfo.isPadOS) {
    document.body.style.overscrollBehavior = 'none';
  }
  
  // Handle orientation changes
  window.addEventListener('orientationchange', () => {
    // Wait for orientation change to complete
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  });
  
  // Optimize for high DPI displays
  if (tabletInfo.devicePixelRatio > 1) {
    document.body.classList.add('high-dpi');
  }
};

export const addTabletEventListeners = () => {
  const tabletInfo = getTabletInfo();
  
  if (!tabletInfo.isTablet) return;
  
  // Handle tablet-specific touch events
  document.addEventListener('touchstart', (e) => {
    // Prevent double-tap zoom
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });
  
  // Handle tablet keyboard
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      // Adjust layout when virtual keyboard appears
      const keyboardHeight = window.innerHeight - window.visualViewport.height;
      if (keyboardHeight > 150) {
        document.body.classList.add('keyboard-open');
      } else {
        document.body.classList.remove('keyboard-open');
      }
    });
  }
};

export const diagnoseTabletIssues = () => {
  const issues: string[] = [];
  const tabletInfo = getTabletInfo();
  
  // Check for common tablet issues
  if (!tabletInfo.touchSupport) {
    issues.push('No touch support detected');
  }
  
  if (tabletInfo.devicePixelRatio > 2) {
    issues.push('High DPI display may cause rendering issues');
  }
  
  // Check local storage
  try {
    localStorage.setItem('tablet-test', 'test');
    localStorage.removeItem('tablet-test');
  } catch (e) {
    issues.push('Local storage not available');
  }
  
  // Check viewport configuration
  const viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport) {
    issues.push('Missing viewport meta tag');
  }
  
  // Check JavaScript support
  if (typeof window.fetch === 'undefined') {
    issues.push('Limited JavaScript support');
  }
  
  // Check network connectivity
  if (!navigator.onLine) {
    issues.push('No network connectivity');
  }
  
  return {
    tabletInfo,
    issues,
    recommendations: getTabletRecommendations(issues)
  };
};

const getTabletRecommendations = (issues: string[]): string[] => {
  const recommendations: string[] = [];
  
  if (issues.includes('No touch support detected')) {
    recommendations.push('Try using a different browser (Chrome or Firefox)');
  }
  
  if (issues.includes('Local storage not available')) {
    recommendations.push('Enable cookies and local storage in browser settings');
  }
  
  if (issues.includes('Missing viewport meta tag')) {
    recommendations.push('Contact support - viewport configuration issue');
  }
  
  if (issues.includes('Limited JavaScript support')) {
    recommendations.push('Enable JavaScript in browser settings');
  }
  
  if (issues.includes('No network connectivity')) {
    recommendations.push('Check internet connection and try again');
  }
  
  return recommendations;
};

export const isTabletCompatible = (): boolean => {
  const diagnosis = diagnoseTabletIssues();
  
  // Critical issues that prevent tablet usage
  const criticalIssues = [
    'Limited JavaScript support',
    'No network connectivity'
  ];
  
  return !diagnosis.issues.some(issue => criticalIssues.includes(issue));
};

export const getTabletPerformanceMetrics = () => {
  const startTime = performance.now();
  
  // Test basic performance
  const testDiv = document.createElement('div');
  testDiv.style.cssText = 'width: 100px; height: 100px; background: red;';
  document.body.appendChild(testDiv);
  
  const renderTime = performance.now() - startTime;
  
  document.body.removeChild(testDiv);
  
  return {
    renderTime,
    memory: (performance as any).memory ? {
      used: (performance as any).memory.usedJSHeapSize,
      total: (performance as any).memory.totalJSHeapSize,
      limit: (performance as any).memory.jsHeapSizeLimit
    } : null,
    connection: (navigator as any).connection ? {
      effectiveType: (navigator as any).connection.effectiveType,
      downlink: (navigator as any).connection.downlink,
      rtt: (navigator as any).connection.rtt
    } : null
  };
};

// Initialize tablet optimizations
export const initTabletOptimizations = () => {
  // Run optimizations when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      optimizeForTablet();
      addTabletEventListeners();
    });
  } else {
    optimizeForTablet();
    addTabletEventListeners();
  }
};

export default {
  getTabletInfo,
  optimizeForTablet,
  addTabletEventListeners,
  diagnoseTabletIssues,
  isTabletCompatible,
  getTabletPerformanceMetrics,
  initTabletOptimizations
}; 