import React, { useState } from 'react';
import { Search, Command, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlobalSearchComponent } from './GlobalSearchComponent';

interface GlobalSearchButtonProps {
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const GlobalSearchButton: React.FC<GlobalSearchButtonProps> = ({
  className = '',
  variant = 'ghost',
  size = 'md',
  showLabel = true
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      setIsSearchOpen(true);
    }
  };

  // Add global keyboard listener
  React.useEffect(() => {
    const handleGlobalKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyPress);
    return () => document.removeEventListener('keydown', handleGlobalKeyPress);
  }, []);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsSearchOpen(true)}
        onKeyDown={handleKeyPress}
        className={`relative group ${className}`}
        title="Global Search (Ctrl+K)"
      >
        <div className="relative">
          <Search className="h-4 w-4 mr-2" />
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        
        {showLabel && (
          <div className="flex items-center space-x-2">
            <span className="hidden sm:inline">Global Search</span>
            <div className="hidden lg:flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded text-xs text-gray-500">
              <Command className="h-3 w-3" />
              <span>K</span>
            </div>
          </div>
        )}
        
        {/* Sparkle effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Sparkles className="h-3 w-3 text-blue-500 absolute top-0 right-0 animate-pulse" />
        </div>
      </Button>

      <GlobalSearchComponent
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}; 