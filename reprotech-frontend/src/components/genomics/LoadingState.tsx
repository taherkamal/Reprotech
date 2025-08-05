import React from 'react';
import { Dna, Loader } from 'lucide-react';

export const GenomicsLoading: React.FC<{ message?: string }> = ({ 
  message = "Loading Genomic Data..." 
}) => (
  <div className="flex flex-col items-center justify-center p-8 text-center">
    <div className="relative mb-4">
      <Dna className="h-12 w-12 text-blue-500 animate-spin" />
      <Loader className="h-6 w-6 text-blue-300 absolute top-3 left-3 animate-pulse" />
    </div>
    <div className="text-lg font-medium text-gray-700 mb-2">
      {message}
    </div>
    <div className="text-sm text-gray-500 animate-pulse">
      Processing genetic data and analysis parameters...
    </div>
  </div>
);

export const GenomicsEmpty: React.FC<{ 
  title?: string; 
  description?: string;
  action?: React.ReactNode;
}> = ({ 
  title = "No Genomic Data", 
  description = "Please select animals and ensure genomic data is available.",
  action
}) => (
  <div className="flex flex-col items-center justify-center p-8 text-center">
    <div className="mb-4 p-3 bg-gray-100 rounded-full">
      <Dna className="h-8 w-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 mb-4 max-w-md">{description}</p>
    {action && (
      <div className="mt-4">
        {action}
      </div>
    )}
  </div>
);

export const GenomicsError: React.FC<{ 
  error: string;
  onRetry?: () => void;
}> = ({ error, onRetry }) => (
  <div className="flex flex-col items-center justify-center p-8 text-center">
    <div className="mb-4 p-3 bg-red-100 rounded-full">
      <Dna className="h-8 w-8 text-red-500" />
    </div>
    <h3 className="text-lg font-medium text-red-900 mb-2">Analysis Error</h3>
    <p className="text-red-600 mb-4 max-w-md">{error}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
      >
        Retry Analysis
      </button>
    )}
  </div>
); 