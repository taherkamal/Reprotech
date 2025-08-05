import React, { useState, useRef } from 'react';
import { X, Upload, Download, AlertTriangle, CheckCircle, Eye } from 'lucide-react';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (csvData: string) => void;
  onDownloadTemplate: () => void;
}

// Enhanced validation with learning capabilities
interface ValidationResult {
  errors: string[];
  warnings: string[];
  suggestions: string[];
  newValues: {
    categories: string[];
    statuses: string[];
    types: string[];
  };
  corrections: {
    [key: string]: string;
  };
}

const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  onDownloadTemplate
}) => {
  const [csvData, setCsvData] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
  const [validationSuggestions, setValidationSuggestions] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<string[][]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [encodingIssues, setEncodingIssues] = useState<string[]>([]);
  const [newValues, setNewValues] = useState<{
    categories: string[];
    statuses: string[];
    types: string[];
  }>({
    categories: [],
    statuses: [],
    types: []
  });
  const [corrections, setCorrections] = useState<{[key: string]: string}>({});
  const [autoAcceptNewValues, setAutoAcceptNewValues] = useState(true);
  const [showCorrections, setShowCorrections] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Predefined valid values
  const validCategories = ['Standard', 'Premium', 'VIP', 'Research'];
  const validStatuses = ['Active', 'Inactive', 'Suspended'];
  const validTypes = ['Farm', 'Research Center', 'Veterinary Clinic', 'Government Agency', 'Individual'];

  // Enhanced Arabic text encoding fix
  const fixArabicTextEncoding = (text: string): string => {
    if (!text) return text;
    
    // Check if text contains garbled Arabic characters
    const arabicPattern = /[\u0600-\u06FF]/;
    const garbledPattern = /[Ã©Ã¨Ã Ã¡Ã¢Ã£Ã¤Ã¥Ã¦Ã§Ã¨Ã©ÃªÃ«Ã¬Ã­Ã®Ã¯Ã°Ã±Ã²Ã³Ã´ÃµÃ¶Ã·Ã¸Ã¹ÃºÃ»Ã¼Ã½Ã¾Ã¿]/;
    
    if (garbledPattern.test(text)) {
      // Try to decode URI encoded text
      try {
        const decoded = decodeURIComponent(text);
        if (arabicPattern.test(decoded)) {
          return decoded;
        }
      } catch (e) {
        // Continue with other methods
      }
      
      // Try different encodings
      const encodings = ['UTF-8', 'ISO-8859-6', 'Windows-1256', 'CP1256'];
      for (const encoding of encodings) {
        try {
          const decoder = new TextDecoder(encoding);
          const encoder = new TextEncoder();
          const bytes = encoder.encode(text);
          const decoded = decoder.decode(bytes);
          if (arabicPattern.test(decoded)) {
            return decoded;
          }
        } catch (e) {
          continue;
        }
      }
    }
    
    return text;
  };

  // Intelligent value learning and correction
  const learnAndCorrectValues = (value: string, validValues: string[], fieldName: string): {
    isValid: boolean;
    correctedValue?: string;
    isNewValue: boolean;
    suggestion?: string;
  } => {
    const normalizedValue = value.trim();
    
    // Direct match
    if (validValues.includes(normalizedValue)) {
      return { isValid: true, isNewValue: false };
    }
    
    // Case-insensitive match
    const caseInsensitiveMatch = validValues.find(valid => 
      valid.toLowerCase() === normalizedValue.toLowerCase()
    );
    if (caseInsensitiveMatch) {
      return { 
        isValid: true, 
        correctedValue: caseInsensitiveMatch, 
        isNewValue: false,
        suggestion: `Corrected '${normalizedValue}' to '${caseInsensitiveMatch}'`
      };
    }
    
    // Partial match (for typos)
    const partialMatches = validValues.filter(valid => {
      const similarity = calculateSimilarity(normalizedValue.toLowerCase(), valid.toLowerCase());
      return similarity > 0.7; // 70% similarity threshold
    });
    
    if (partialMatches.length === 1) {
      return {
        isValid: true,
        correctedValue: partialMatches[0],
        isNewValue: false,
        suggestion: `Corrected '${normalizedValue}' to '${partialMatches[0]}' (likely typo)`
      };
    }
    
    // Check for common abbreviations
    const abbreviationMap: { [key: string]: string } = {
      'std': 'Standard',
      'prem': 'Premium',
      'act': 'Active',
      'inact': 'Inactive',
      'sus': 'Suspended',
      'vet': 'Veterinary Clinic',
      'gov': 'Government Agency',
      'ind': 'Individual',
      'res': 'Research',
      'farm': 'Farm'
    };
    
    const abbreviation = abbreviationMap[normalizedValue.toLowerCase()];
    if (abbreviation) {
      return {
        isValid: true,
        correctedValue: abbreviation,
        isNewValue: false,
        suggestion: `Expanded abbreviation '${normalizedValue}' to '${abbreviation}'`
      };
    }
    
    // Check for common variations
    const variations: { [key: string]: string } = {
      'vip customer': 'VIP',
      'vip client': 'VIP',
      'premium customer': 'Premium',
      'standard customer': 'Standard',
      'research center': 'Research',
      'research facility': 'Research',
      'veterinary hospital': 'Veterinary Clinic',
      'government office': 'Government Agency',
      'private individual': 'Individual'
    };
    
    const variation = variations[normalizedValue.toLowerCase()];
    if (variation) {
      return {
        isValid: true,
        correctedValue: variation,
        isNewValue: false,
        suggestion: `Mapped '${normalizedValue}' to '${variation}'`
      };
    }
    
    // If auto-accept is enabled, treat as new valid value
    if (autoAcceptNewValues && normalizedValue.length > 0) {
      return {
        isValid: true,
        isNewValue: true,
        suggestion: `New ${fieldName.toLowerCase()} value: '${normalizedValue}'`
      };
    }
    
    return {
      isValid: false,
      isNewValue: false,
      suggestion: `Unknown ${fieldName.toLowerCase()}: '${normalizedValue}'. Valid options: ${validValues.join(', ')}`
    };
  };

  // Calculate string similarity (Levenshtein distance)
  const calculateSimilarity = (str1: string, str2: string): number => {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }
    
    const maxLength = Math.max(str1.length, str2.length);
    return 1 - (matrix[str2.length][str1.length] / maxLength);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const content = e.target?.result as string;
      console.log('Raw CSV content (first 500 chars):', content.substring(0, 500));
      
      // Try to fix encoding issues
      let fixedContent = content;
      const encodingIssuesFound: string[] = [];
      
      // Check for encoding issues
      if (content.includes('Ã©') || content.includes('Ã¨') || content.includes('Ã ')) {
        encodingIssuesFound.push('Detected potential encoding issues with Arabic text');
        fixedContent = fixArabicTextEncoding(content);
        console.log('Fixed CSV content (first 500 chars):', fixedContent.substring(0, 500));
      }
      
      setEncodingIssues(encodingIssuesFound);
      setCsvData(fixedContent);
      validateCSV(fixedContent);
      generatePreview(fixedContent);
    };
    
    reader.readAsText(file, 'UTF-8');
  };

  const validateCSV = (csvContent: string) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];
    const newValuesFound = {
      categories: [] as string[],
      statuses: [] as string[],
      types: [] as string[]
    };
    const correctionsFound: {[key: string]: string} = {};
    
    try {
      const lines = csvContent.trim().split(/\r?\n/);
      
      if (lines.length < 2) {
        errors.push('CSV file must contain at least a header row and one data row.');
        setValidationErrors(errors);
        return;
      }
      
      const headers = lines[0].split(',').map(h => h.replace(/^["']|["']$/g, '').trim());
      const expectedHeaders = [
        'Customer ID', 'Customer Name', 'Display Name', 'Category', 'Status', 'Region', 
        'Contact Number', 'Email', 'Animals Count', 'Total Revenue', 
        'Risk Score', 'Credit Rating', 'Tags', 'Join Date', 'Last Contact Date', 'Notes'
      ];
      
      const missingHeaders = expectedHeaders.filter(header => 
        !headers.some(h => h.toLowerCase().includes(header.toLowerCase()))
      );
      
      if (missingHeaders.length > 0) {
        errors.push(`Missing required headers: ${missingHeaders.join(', ')}`);
      }
      
      // Validate data rows
      for (let i = 1; i < Math.min(lines.length, 101); i++) { // Check first 100 data rows
        const values = lines[i].split(',').map(v => v.replace(/^["']|["']$/g, '').trim());
        
        if (values.length < expectedHeaders.length) {
          errors.push(`Row ${i + 1}: Missing data columns`);
          continue;
        }
        
        // Validate required fields
        const customerName = values[1];
        const displayName = values[2];
        
        if (!customerName || customerName.trim() === '') {
          errors.push(`Row ${i + 1}: Customer Name is required`);
        }
        
        if (!displayName || displayName.trim() === '') {
          errors.push(`Row ${i + 1}: Display Name is required`);
        }
        
        // Enhanced validation with learning
        const category = values[3];
        if (category) {
          const categoryResult = learnAndCorrectValues(category, validCategories, 'Category');
          if (!categoryResult.isValid) {
            errors.push(`Row ${i + 1}: ${categoryResult.suggestion}`);
          } else if (categoryResult.correctedValue) {
            correctionsFound[`row_${i}_category`] = categoryResult.correctedValue;
            suggestions.push(`Row ${i + 1}: ${categoryResult.suggestion}`);
          } else if (categoryResult.isNewValue) {
            newValuesFound.categories.push(category);
            suggestions.push(`Row ${i + 1}: ${categoryResult.suggestion}`);
          }
        }
        
        const status = values[4];
        if (status) {
          const statusResult = learnAndCorrectValues(status, validStatuses, 'Status');
          if (!statusResult.isValid) {
            errors.push(`Row ${i + 1}: ${statusResult.suggestion}`);
          } else if (statusResult.correctedValue) {
            correctionsFound[`row_${i}_status`] = statusResult.correctedValue;
            suggestions.push(`Row ${i + 1}: ${statusResult.suggestion}`);
          } else if (statusResult.isNewValue) {
            newValuesFound.statuses.push(status);
            suggestions.push(`Row ${i + 1}: ${statusResult.suggestion}`);
          }
        }
        
        // Validate other fields
        const email = values[7];
        if (email && !email.includes('@')) {
          errors.push(`Row ${i + 1}: Invalid email format`);
        }
        
        const animalsCount = values[8];
        if (animalsCount && (isNaN(Number(animalsCount)) || Number(animalsCount) < 0)) {
          errors.push(`Row ${i + 1}: Animals count must be a valid number`);
        }
        
        const totalRevenue = values[9];
        if (totalRevenue && (isNaN(Number(totalRevenue)) || Number(totalRevenue) < 0)) {
          errors.push(`Row ${i + 1}: Total revenue must be a valid number`);
        }
      }
      
      if (lines.length > 101) {
        warnings.push(`File contains ${lines.length - 1} rows. Consider splitting into smaller batches for better performance.`);
      }
      
    } catch (error) {
      errors.push('Error parsing CSV file. Please check the format.');
    }
    
    setValidationErrors(errors);
    setValidationWarnings(warnings);
    setValidationSuggestions(suggestions);
    setNewValues(newValuesFound);
    setCorrections(correctionsFound);
  };

  const generatePreview = (csvContent: string) => {
    try {
      const lines = csvContent.trim().split(/\r?\n/);
      const preview = lines.slice(0, 6).map(line => 
        line.split(',').map(cell => {
          let cleaned = cell.replace(/^["']|["']$/g, '').trim();
          cleaned = fixArabicTextEncoding(cleaned);
          return cleaned;
        })
      );
      setPreviewData(preview);
    } catch (error) {
      console.error('Error generating preview:', error);
    }
  };

  const handleUpload = () => {
    if (csvData) {
      // Apply corrections if any
      let correctedData = csvData;
      Object.entries(corrections).forEach(([key, correctedValue]) => {
        const [row, field] = key.split('_');
        const rowIndex = parseInt(row.replace('row', ''));
        const lines = correctedData.split(/\r?\n/);
        if (lines[rowIndex]) {
          const values = lines[rowIndex].split(',');
          if (field === 'category') {
            values[3] = correctedValue;
          } else if (field === 'status') {
            values[4] = correctedValue;
          }
          lines[rowIndex] = values.join(',');
        }
        correctedData = lines.join('\n');
      });
      
      onUpload(correctedData);
    }
  };

  const handleClose = () => {
    setCsvData('');
    setFileName('');
    setValidationErrors([]);
    setValidationWarnings([]);
    setValidationSuggestions([]);
    setPreviewData([]);
    setShowPreview(false);
    setEncodingIssues([]);
    setNewValues({ categories: [], statuses: [], types: [] });
    setCorrections({});
    setAutoAcceptNewValues(true);
    setShowCorrections(false);
    onClose();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        setFileName(file.name);
        const reader = new FileReader();
        
        reader.onload = (e) => {
          const content = e.target?.result as string;
          let fixedContent = content;
          const encodingIssuesFound: string[] = [];
          
          if (content.includes('Ã©') || content.includes('Ã¨') || content.includes('Ã ')) {
            encodingIssuesFound.push('Detected potential encoding issues with Arabic text');
            fixedContent = fixArabicTextEncoding(content);
          }
          
          setEncodingIssues(encodingIssuesFound);
          setCsvData(fixedContent);
          validateCSV(fixedContent);
          generatePreview(fixedContent);
        };
        
        reader.readAsText(file, 'UTF-8');
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Bulk Upload Customers</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 140px)' }}>
          {/* Auto-Accept Toggle */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <input
                type="checkbox"
                id="autoAccept"
                checked={autoAcceptNewValues}
                onChange={(e) => setAutoAcceptNewValues(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="autoAccept" className="text-sm font-medium text-blue-900">
                Auto-accept new values from imported files
              </label>
              <span className="text-xs text-blue-700">
                When enabled, new categories, statuses, and types will be automatically accepted and added to the system
              </span>
            </div>
          </div>

          {/* Download Template */}
          <div className="mb-6">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-3">
                <Download className="h-5 w-5 text-blue-600" />
                <div>
                  <h3 className="font-medium text-blue-900">Download Template</h3>
                  <p className="text-sm text-blue-700">Get the CSV template with correct headers and example data</p>
                </div>
              </div>
              <button
                onClick={onDownloadTemplate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Download Template
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select CSV File
            </label>
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Drag and drop your CSV file here, or</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                browse to select a file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              {fileName && (
                <p className="text-sm text-gray-500 mt-2">
                  Selected: {fileName}
                </p>
              )}
            </div>
          </div>

          {/* New Values Found */}
          {(newValues.categories.length > 0 || newValues.statuses.length > 0 || newValues.types.length > 0) && (
            <div className="mb-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <h3 className="font-medium text-green-900">New Values Discovered</h3>
                </div>
                <div className="space-y-2">
                  {newValues.categories.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-green-800">New Categories:</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {newValues.categories.map((category, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {category}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {newValues.statuses.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-green-800">New Statuses:</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {newValues.statuses.map((status, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {status}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {newValues.types.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-green-800">New Types:</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {newValues.types.map((type, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <h3 className="font-medium text-red-900">Validation Errors</h3>
                </div>
                <div className="space-y-1">
                  {validationErrors.map((error, index) => (
                    <p key={index} className="text-sm text-red-700">• {error}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Validation Warnings */}
          {validationWarnings.length > 0 && (
            <div className="mb-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <h3 className="font-medium text-yellow-900">Warnings</h3>
                </div>
                <div className="space-y-1">
                  {validationWarnings.map((warning, index) => (
                    <p key={index} className="text-sm text-yellow-700">• {warning}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Validation Suggestions */}
          {validationSuggestions.length > 0 && (
            <div className="mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-blue-600" />
                    <h3 className="font-medium text-blue-900">Suggestions & Corrections</h3>
                  </div>
                  <button
                    onClick={() => setShowCorrections(!showCorrections)}
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    {showCorrections ? 'Hide' : 'Show'} Details
                  </button>
                </div>
                {showCorrections && (
                  <div className="space-y-1">
                    {validationSuggestions.map((suggestion, index) => (
                      <p key={index} className="text-sm text-blue-700">• {suggestion}</p>
                    ))}
                  </div>
                )}
                <p className="text-sm text-blue-600 mt-2">
                  {validationSuggestions.length} suggestions found. These will be automatically applied during upload.
                </p>
              </div>
            </div>
          )}

          {/* Encoding Issues Warning */}
          {encodingIssues.length > 0 && (
            <div className="mb-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <h3 className="font-medium text-amber-900">Text Encoding Issues</h3>
                </div>
                <div className="space-y-1">
                  {encodingIssues.map((issue, index) => (
                    <p key={index} className="text-sm text-amber-700">• {issue}</p>
                  ))}
                  <p className="text-sm text-amber-700 mt-2">
                    The system has attempted to fix Arabic text encoding issues. Please review the preview to ensure names are displayed correctly.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Success Message */}
          {csvData && validationErrors.length === 0 && (
            <div className="mb-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <h3 className="font-medium text-green-900">Validation Passed</h3>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  CSV file is valid and ready for upload.
                  {validationSuggestions.length > 0 && ` ${validationSuggestions.length} corrections will be applied automatically.`}
                </p>
              </div>
            </div>
          )}

          {/* Preview */}
          {previewData.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">Data Preview</h3>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                >
                  <Eye className="h-4 w-4" />
                  <span>{showPreview ? 'Hide' : 'Show'} Preview</span>
                </button>
              </div>
              
              {showPreview && (
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-200 rounded-lg">
                    <tbody>
                      {previewData.map((row, rowIndex) => (
                        <tr key={rowIndex} className={rowIndex === 0 ? 'bg-gray-50' : 'hover:bg-gray-50'}>
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className={`px-3 py-2 border-b text-xs ${
                                rowIndex === 0 ? 'font-medium text-gray-900' : 'text-gray-700'
                              }`}
                              style={{
                                direction: /[\u0600-\u06FF]/.test(cell) ? 'rtl' : 'ltr',
                                fontFamily: /[\u0600-\u06FF]/.test(cell) ? 'Arial, sans-serif' : 'inherit'
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {previewData.length > 6 && (
                    <p className="text-xs text-gray-500 mt-2">
                      Showing first 5 rows. Full file will be processed on upload.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Upload Instructions */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Upload Instructions</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Use the provided CSV template for correct format</li>
              <li>• Ensure all required fields are filled</li>
              <li>• Customer ID must be unique</li>
              <li>• New categories, statuses, and types will be automatically accepted</li>
              <li>• Common typos and abbreviations will be automatically corrected</li>
              <li>• Animals Count and Total Revenue must be valid numbers</li>
              <li>• Risk Score must be between 1-10</li>
              <li>• Tags should be separated by semicolons (e.g., "Small Farm;Low Risk;Premium")</li>
              <li>• Maximum 100 customers per upload for optimal performance</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!csvData || validationErrors.some(error => 
              !error.includes('consider splitting') && !error.includes('performance')
            )}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Customers</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkUploadModal; 
