/**
 * Comprehensive utility library for Reprotech modules
 * Provides common functions for validation, formatting, data processing, and more
 */

import { format, parseISO, isValid, differenceInDays, addDays, startOfDay, endOfDay } from 'date-fns';

// === DATA VALIDATION UTILITIES ===

export const validation = {
  /**
   * Validates email format
   */
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validates phone number format
   */
  isValidPhoneNumber: (phone: string): boolean => {
    const phoneRegex = /^[+]?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  },

  /**
   * Validates animal ID format - SIMPLIFIED
   */
  isValidAnimalId: (id: string): boolean => {
    // SIMPLIFIED: Accept any non-empty string
    return id && id.trim().length > 0;
  },

  /**
   * Validates internal number format - SIMPLIFIED
   */
  isValidInternalNumber: (number: string): boolean => {
    // SIMPLIFIED: Accept any non-empty string
    return number && number.trim().length > 0;
  },

  /**
   * Validates date string
   */
  isValidDate: (dateString: string): boolean => {
    const date = parseISO(dateString);
    return isValid(date);
  },

  /**
   * Validates numeric range
   */
  isInRange: (value: number, min: number, max: number): boolean => {
    return value >= min && value <= max;
  },

  /**
   * Validates required fields in object
   */
  hasRequiredFields: (obj: any, requiredFields: string[]): boolean => {
    return requiredFields.every(field => 
      obj.hasOwnProperty(field) && 
      obj[field] !== null && 
      obj[field] !== undefined && 
      obj[field] !== ''
    );
  },

  /**
   * Validates file type
   */
  isValidFileType: (file: File, allowedTypes: string[]): boolean => {
    return allowedTypes.includes(file.type);
  },

  /**
   * Validates file size
   */
  isValidFileSize: (file: File, maxSizeInMB: number): boolean => {
    const maxBytes = maxSizeInMB * 1024 * 1024;
    return file.size <= maxBytes;
  }
};

// === FORMATTING UTILITIES ===

export const formatting = {
  /**
   * Formats currency values
   */
  formatCurrency: (amount: number, currency: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2
    }).format(amount);
  },

  /**
   * Formats numbers with thousand separators
   */
  formatNumber: (number: number, decimals: number = 2): string => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(number);
  },

  /**
   * Formats percentage values
   */
  formatPercentage: (value: number, decimals: number = 1): string => {
    return `${(value * 100).toFixed(decimals)}%`;
  },

  /**
   * Formats file size
   */
  formatFileSize: (bytes: number): string => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  },

  /**
   * Formats duration in human readable format
   */
  formatDuration: (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  },

  /**
   * Formats animal name with ID
   */
  formatAnimalName: (name: string, id: string): string => {
    return `${name} (${id})`;
  },

  /**
   * Formats species name
   */
  formatSpecies: (species: string): string => {
    const speciesMap: { [key: string]: string } = {
      'bovine': 'Bovine',
      'equine': 'Equine',
      'ovine': 'Ovine',
      'caprine': 'Caprine',
      'porcine': 'Porcine',
      'camel': 'Camel'
    };
    return speciesMap[species.toLowerCase()] || species;
  },

  /**
   * Truncates text with ellipsis
   */
  truncateText: (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }
};

// === DATE/TIME UTILITIES ===

export const dateUtils = {
  /**
   * Formats date for display
   */
  formatDate: (date: string | Date, formatString: string = 'MMM dd, yyyy'): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? format(dateObj, formatString) : 'Invalid Date';
  },

  /**
   * Formats datetime for display
   */
  formatDateTime: (date: string | Date, formatString: string = 'MMM dd, yyyy HH:mm'): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? format(dateObj, formatString) : 'Invalid Date';
  },

  /**
   * Gets time ago string
   */
  getTimeAgo: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid Date';

    const now = new Date();
    const diffInDays = differenceInDays(now, dateObj);

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
    return `${Math.floor(diffInDays / 365)} years ago`;
  },

  /**
   * Calculates age from birth date
   */
  calculateAge: (birthDate: string | Date): number => {
    const birth = typeof birthDate === 'string' ? parseISO(birthDate) : birthDate;
    if (!isValid(birth)) return 0;
    
    return differenceInDays(new Date(), birth);
  },

  /**
   * Gets date range for period
   */
  getDateRange: (period: 'today' | 'week' | 'month' | 'quarter' | 'year'): { start: Date; end: Date } => {
    const now = new Date();
    const start = startOfDay(now);
    let end = endOfDay(now);

    switch (period) {
      case 'today':
        return { start, end };
      case 'week':
        return { start: addDays(start, -7), end };
      case 'month':
        return { start: addDays(start, -30), end };
      case 'quarter':
        return { start: addDays(start, -90), end };
      case 'year':
        return { start: addDays(start, -365), end };
      default:
        return { start, end };
    }
  },

  /**
   * Checks if date is within range
   */
  isDateInRange: (date: string | Date, startDate: string | Date, endDate: string | Date): boolean => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    const startObj = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const endObj = typeof endDate === 'string' ? parseISO(endDate) : endDate;

    return isValid(dateObj) && isValid(startObj) && isValid(endObj) &&
           dateObj >= startObj && dateObj <= endObj;
  }
};

// === DATA PROCESSING UTILITIES ===

export const dataProcessing = {
  /**
   * Groups array of objects by key
   */
  groupBy: <T>(array: T[], key: keyof T): Record<string, T[]> => {
    return array.reduce((groups, item) => {
      const groupKey = String(item[key]);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  },

  /**
   * Sorts array of objects by key
   */
  sortBy: <T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] => {
    return [...array].sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];
      
      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  },

  /**
   * Filters array by search term
   */
  filterBySearch: <T>(array: T[], searchTerm: string, searchKeys: (keyof T)[]): T[] => {
    if (!searchTerm.trim()) return array;
    
    const term = searchTerm.toLowerCase();
    return array.filter(item =>
      searchKeys.some(key => 
        String(item[key]).toLowerCase().includes(term)
      )
    );
  },

  /**
   * Paginates array
   */
  paginate: <T>(array: T[], page: number, itemsPerPage: number): { items: T[]; totalPages: number } => {
    const totalPages = Math.ceil(array.length / itemsPerPage);
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const items = array.slice(startIndex, endIndex);
    
    return { items, totalPages };
  },

  /**
   * Calculates statistics for numeric array
   */
  calculateStats: (numbers: number[]): {
    min: number;
    max: number;
    mean: number;
    median: number;
    sum: number;
    count: number;
  } => {
    if (numbers.length === 0) {
      return { min: 0, max: 0, mean: 0, median: 0, sum: 0, count: 0 };
    }

    const sorted = [...numbers].sort((a, b) => a - b);
    const sum = numbers.reduce((acc, val) => acc + val, 0);
    const mean = sum / numbers.length;
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];

    return {
      min: Math.min(...numbers),
      max: Math.max(...numbers),
      mean,
      median,
      sum,
      count: numbers.length
    };
  },

  /**
   * Removes duplicates from array
   */
  removeDuplicates: <T>(array: T[], key?: keyof T): T[] => {
    if (!key) {
      return [...new Set(array)];
    }
    
    const seen = new Set();
    return array.filter(item => {
      const keyValue = item[key];
      if (seen.has(keyValue)) {
        return false;
      }
      seen.add(keyValue);
      return true;
    });
  },

  /**
   * Merges arrays of objects by key
   */
  mergeArrays: <T>(array1: T[], array2: T[], key: keyof T): T[] => {
    const merged = [...array1];
    const existingKeys = new Set(array1.map(item => item[key]));
    
    array2.forEach(item => {
      if (!existingKeys.has(item[key])) {
        merged.push(item);
      }
    });
    
    return merged;
  }
};

// === EXPORT UTILITIES ===

export const exportUtils = {
  /**
   * Converts data to CSV format
   */
  convertToCSV: (data: any[], headers: string[]): string => {
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');
    
    return csvContent;
  },

  /**
   * Downloads data as file
   */
  downloadFile: (content: string, filename: string, type: string = 'text/plain'): void => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  /**
   * Generates filename with timestamp
   */
  generateFilename: (prefix: string, extension: string): string => {
    const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm-ss');
    return `${prefix}_${timestamp}.${extension}`;
  }
};

// === STORAGE UTILITIES ===

export const storageUtils = {
  /**
   * Sets item in localStorage with expiration
   */
  setWithExpiry: (key: string, value: any, expiryInMinutes: number): void => {
    const now = new Date();
    const item = {
      value,
      expiry: now.getTime() + expiryInMinutes * 60 * 1000
    };
    localStorage.setItem(key, JSON.stringify(item));
  },

  /**
   * Gets item from localStorage with expiration check
   */
  getWithExpiry: (key: string): any | null => {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;

    try {
      const item = JSON.parse(itemStr);
      const now = new Date();
      
      if (now.getTime() > item.expiry) {
        localStorage.removeItem(key);
        return null;
      }
      
      return item.value;
    } catch (e) {
      localStorage.removeItem(key);
      return null;
    }
  },

  /**
   * Clears expired items from localStorage
   */
  clearExpired: (): void => {
    const now = new Date();
    Object.keys(localStorage).forEach(key => {
      try {
        const item = JSON.parse(localStorage.getItem(key) || '');
        if (item.expiry && now.getTime() > item.expiry) {
          localStorage.removeItem(key);
        }
      } catch (e) {
        // Ignore non-JSON items
      }
    });
  }
};

// === ERROR HANDLING UTILITIES ===

export const errorUtils = {
  /**
   * Extracts error message from various error types
   */
  getErrorMessage: (error: any): string => {
    if (typeof error === 'string') return error;
    if (error?.response?.data?.message) return error.response.data.message;
    if (error?.message) return error.message;
    return 'An unexpected error occurred';
  },

  /**
   * Logs error with context
   */
  logError: (error: any, context: string): void => {
    console.error(`[${context}] Error:`, error);
    
    // In production, you might want to send to error tracking service
    // errorTrackingService.logError(error, context);
  },

  /**
   * Creates standardized error response
   */
  createErrorResponse: (message: string, code?: string): { error: true; message: string; code?: string } => {
    return {
      error: true,
      message,
      ...(code && { code })
    };
  }
};

// === PERFORMANCE UTILITIES ===

export const performanceUtils = {
  /**
   * Debounces function calls
   */
  debounce: <T extends (...args: any[]) => any>(func: T, wait: number): T => {
    let timeout: NodeJS.Timeout;
    
    return ((...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(null, args), wait);
    }) as T;
  },

  /**
   * Throttles function calls
   */
  throttle: <T extends (...args: any[]) => any>(func: T, limit: number): T => {
    let inThrottle: boolean;
    
    return ((...args: any[]) => {
      if (!inThrottle) {
        func.apply(null, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }) as T;
  },

  /**
   * Measures function execution time
   */
  measureTime: async <T>(label: string, fn: () => Promise<T>): Promise<T> => {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    console.log(`${label}: ${end - start}ms`);
    return result;
  }
};

// === SECURITY UTILITIES ===

export const securityUtils = {
  /**
   * Sanitizes HTML content
   */
  sanitizeHtml: (html: string): string => {
    const div = document.createElement('div');
    div.textContent = html;
    return div.innerHTML;
  },

  /**
   * Generates random string
   */
  generateRandomString: (length: number = 32): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  /**
   * Masks sensitive data
   */
  maskSensitiveData: (data: string, visibleChars: number = 4): string => {
    if (data.length <= visibleChars) return data;
    const masked = '*'.repeat(data.length - visibleChars);
    return data.slice(0, visibleChars) + masked;
  }
};

// Export all utilities as a single object
export const moduleUtils = {
  validation,
  formatting,
  dateUtils,
  dataProcessing,
  exportUtils,
  storageUtils,
  errorUtils,
  performanceUtils,
  securityUtils
};

export default moduleUtils; 
