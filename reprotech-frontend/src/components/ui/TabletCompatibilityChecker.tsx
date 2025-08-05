import React, { useState, useEffect } from 'react';
import { 
  Tablet, 
  Wifi, 
  WifiOff, 
  Globe, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  Info,
  Smartphone,
  Monitor,
  Search,
  Zap,
  Shield
} from 'lucide-react';

interface CompatibilityCheck {
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  icon: React.ReactNode;
}

interface TabletCompatibilityCheckerProps {
  onComplete?: (allPassed: boolean) => void;
}

const TabletCompatibilityChecker: React.FC<TabletCompatibilityCheckerProps> = ({ onComplete }) => {
  const [checks, setChecks] = useState<CompatibilityCheck[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deviceInfo, setDeviceInfo] = useState<any>({});

  useEffect(() => {
    performCompatibilityChecks();
  }, []);

  const performCompatibilityChecks = async () => {
    setIsLoading(true);
    
    const newChecks: CompatibilityCheck[] = [];
    
    // Device Detection
    const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
    const isMobile = window.innerWidth < 768;
    const isDesktop = window.innerWidth >= 1024;
    
    newChecks.push({
      name: 'Device Type',
      status: isTablet ? 'pass' : 'warning',
      message: isTablet ? 'Tablet detected' : isMobile ? 'Mobile device' : 'Desktop device',
      icon: isTablet ? <Tablet className="h-4 w-4" /> : isMobile ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />
    });

    // Screen Size Check
    newChecks.push({
      name: 'Screen Resolution',
      status: window.innerWidth >= 768 ? 'pass' : 'warning',
      message: `${window.innerWidth}x${window.innerHeight}`,
      icon: <Monitor className="h-4 w-4" />
    });

    // Browser Detection
    const userAgent = navigator.userAgent;
    const isChrome = userAgent.includes('Chrome');
    const isFirefox = userAgent.includes('Firefox');
    const isSafari = userAgent.includes('Safari') && !userAgent.includes('Chrome');
    const isEdge = userAgent.includes('Edge');
    
    let browserIcon = <Globe className="h-4 w-4" />;
    let browserName = 'Unknown';
    
    if (isChrome) {
      browserIcon = <Search className="h-4 w-4" />;
      browserName = 'Chrome';
    } else if (isFirefox) {
      browserIcon = <Zap className="h-4 w-4" />;
      browserName = 'Firefox';
    } else if (isSafari) {
      browserIcon = <Shield className="h-4 w-4" />;
      browserName = 'Safari';
    }

    newChecks.push({
      name: 'Browser',
      status: (isChrome || isFirefox || isSafari) ? 'pass' : 'warning',
      message: browserName,
      icon: browserIcon
    });

    // JavaScript Support
    const jsSupport = typeof window !== 'undefined' && 
                     typeof document !== 'undefined' && 
                     typeof localStorage !== 'undefined';
    
    newChecks.push({
      name: 'JavaScript Support',
      status: jsSupport ? 'pass' : 'fail',
      message: jsSupport ? 'Fully supported' : 'Limited support',
      icon: jsSupport ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />
    });

    // Touch Support
    const touchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    newChecks.push({
      name: 'Touch Support',
      status: touchSupport ? 'pass' : 'warning',
      message: touchSupport ? 'Touch enabled' : 'No touch support',
      icon: touchSupport ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />
    });

    // Local Storage
    let localStorageWorks = false;
    try {
      localStorage.setItem('test', 'test');
      localStorage.removeItem('test');
      localStorageWorks = true;
    } catch (e) {
      localStorageWorks = false;
    }
    
    newChecks.push({
      name: 'Local Storage',
      status: localStorageWorks ? 'pass' : 'warning',
      message: localStorageWorks ? 'Available' : 'Blocked or unavailable',
      icon: localStorageWorks ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />
    });

    // Network Connectivity
    const isOnline = navigator.onLine;
    
    newChecks.push({
      name: 'Network Status',
      status: isOnline ? 'pass' : 'fail',
      message: isOnline ? 'Connected' : 'Offline',
      icon: isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />
    });

    // Viewport Meta Tag
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    
    newChecks.push({
      name: 'Viewport Configuration',
      status: viewportMeta ? 'pass' : 'warning',
      message: viewportMeta ? 'Configured' : 'Missing viewport meta tag',
      icon: viewportMeta ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />
    });

    // CSS Support
    const cssSupport = typeof window.getComputedStyle !== 'undefined';
    
    newChecks.push({
      name: 'CSS Support',
      status: cssSupport ? 'pass' : 'fail',
      message: cssSupport ? 'Full support' : 'Limited support',
      icon: cssSupport ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />
    });

    // Device Information
    setDeviceInfo({
      screenSize: `${window.innerWidth}x${window.innerHeight}`,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      touchPoints: navigator.maxTouchPoints
    });

    setChecks(newChecks);
    setIsLoading(false);

    const allPassed = newChecks.every(check => check.status === 'pass');
    if (onComplete) {
      onComplete(allPassed);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
        return 'text-green-600 bg-green-50';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50';
      case 'fail':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'fail':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-lg">Checking tablet compatibility...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <Tablet className="h-12 w-12 text-blue-600 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-gray-900">Tablet Compatibility Check</h2>
        <p className="text-gray-600 mt-2">
          Checking your device for optimal Reprotech experience
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {checks.map((check, index) => (
          <div key={index} className="flex items-center space-x-3 p-3 rounded-lg border">
            <div className="flex-shrink-0">
              {check.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">{check.name}</h3>
                <div className={`px-2 py-1 rounded-full text-xs ${getStatusColor(check.status)}`}>
                  {check.status.toUpperCase()}
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-1">{check.message}</p>
            </div>
            <div className="flex-shrink-0">
              {getStatusIcon(check.status)}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">Device Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
          <div>Screen: {deviceInfo.screenSize}</div>
          <div>Platform: {deviceInfo.platform}</div>
          <div>Language: {deviceInfo.language}</div>
          <div>Touch Points: {deviceInfo.touchPoints}</div>
          <div>Cookies: {deviceInfo.cookieEnabled ? 'Enabled' : 'Disabled'}</div>
          <div>Online: {deviceInfo.onLine ? 'Yes' : 'No'}</div>
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
            Show User Agent
          </summary>
          <div className="mt-2 text-xs text-gray-500 bg-white p-2 rounded break-all">
            {deviceInfo.userAgent}
          </div>
        </details>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={performCompatibilityChecks}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Recheck Compatibility</span>
        </button>
      </div>
    </div>
  );
};

export default TabletCompatibilityChecker; 