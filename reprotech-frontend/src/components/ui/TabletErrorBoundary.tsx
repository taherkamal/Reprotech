import React from 'react';
import { AlertTriangle, RefreshCw, Smartphone, Tablet } from 'lucide-react';

interface TabletErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  isTablet: boolean;
}

class TabletErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  TabletErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isTablet: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<TabletErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const isTablet = typeof window !== 'undefined' && 
                    window.innerWidth >= 768 && 
                    window.innerWidth < 1024;
    
    this.setState({
      error,
      errorInfo,
      isTablet
    });

    // Log tablet-specific error details
    console.error('[TABLET ERROR]', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      isTablet,
      screenSize: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown',
      userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'unknown',
      touchSupport: typeof window !== 'undefined' ? 'ontouchstart' in window : false
    });
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex-shrink-0">
                {this.state.isTablet ? (
                  <Tablet className="h-8 w-8 text-blue-600" />
                ) : (
                  <Smartphone className="h-8 w-8 text-gray-600" />
                )}
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {this.state.isTablet ? 'Tablet Display Issue' : 'Application Error'}
                </h1>
                <p className="text-sm text-gray-600">
                  {this.state.isTablet 
                    ? 'The app encountered an issue on your tablet'
                    : 'Something went wrong'
                  }
                </p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error Details</h3>
                  <p className="text-sm text-red-700 mt-1">
                    {this.state.error?.message || 'Unknown error occurred'}
                  </p>
                  {this.state.isTablet && (
                    <div className="mt-2 text-xs text-red-600">
                      <p>Screen: {typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'Unknown'}</p>
                      <p>Touch: {typeof window !== 'undefined' && 'ontouchstart' in window ? 'Supported' : 'Not supported'}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={this.handleReload}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Reload Application</span>
              </button>

              {this.state.isTablet && (
                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-md">
                  <p><strong>Tablet Solutions:</strong></p>
                  <ul className="mt-1 space-y-1">
                    <li>• Try clearing your browser cache</li>
                    <li>• Switch to Chrome or Firefox browser</li>
                    <li>• Try refreshing the page</li>
                    <li>• Check your internet connection</li>
                  </ul>
                </div>
              )}
            </div>

            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4">
                <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                  Show technical details
                </summary>
                <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-md max-h-40 overflow-y-auto">
                  <pre className="whitespace-pre-wrap">
                    {this.state.error?.stack}
                  </pre>
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default TabletErrorBoundary; 