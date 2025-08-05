import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, X, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import realApiService from '@/services/realApiService';

interface BreedingImportData {
  breedingID?: string;
  donorId?: string;
  donorName?: string;
  sireId?: string;
  sireName?: string;
  breedingDate: string;
  breedingTime?: string;
  method: string;
  operator?: string;
  status: string;
  attemptNumber?: number;
  expectedFlushDate?: string;
  quality?: string;
  notes?: string;
  failureReason?: string;
  semenBatch?: string;
  semenQuality?: string;
  yard?: string;
  location?: string;
}

interface ImportResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    error: string;
    data: any;
  }>;
  warnings: Array<{
    row: number;
    warning: string;
    data: any;
  }>;
}

export const BreedingImportForm: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ isOpen, onClose, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [importData, setImportData] = useState<BreedingImportData[]>([]);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importBatch, setImportBatch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showSuccess, showError, showWarning } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        
        const data: BreedingImportData[] = [];
        for (let i = 1; i < lines.length; i++) {
          if (lines[i].trim()) {
            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            const row: any = {};
            
            headers.forEach((header, index) => {
              row[header] = values[index] || '';
            });
            
            data.push(row);
          }
        }
        
        setImportData(data);
        showSuccess('File uploaded successfully', `${data.length} records found`);
      } catch (error) {
        showError('Error parsing file', 'Please ensure the file is a valid CSV format');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!importData.length) {
      showError('No data to import', 'Please upload a file first');
      return;
    }

    if (!importBatch.trim()) {
      showError('Import batch required', 'Please provide a batch identifier');
      return;
    }

    setIsLoading(true);
    try {
      const result = await realApiService.bulkImportBreedingRecords(
        importData,
        importBatch,
        'csv_import'
      );

      setImportResult(result.data);
      
      if (result.data.success > 0) {
        showSuccess(
          'Import completed', 
          `${result.data.success} records imported successfully`
        );
        onSuccess();
      }
      
      if (result.data.failed > 0) {
        showWarning(
          'Import completed with errors', 
          `${result.data.failed} records failed to import`
        );
      }
    } catch (error) {
      showError('Import failed', 'An error occurred during import');
      console.error('Import error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      'breedingID,donorName,sireName,breedingDate,breedingTime,method,operator,status,attemptNumber,expectedFlushDate,quality,notes,failureReason,semenBatch,semenQuality,yard,location',
      'BR-2025-001,Desert Star,Golden Bull,2025-01-15,09:00,AI,Dr. Smith,COMPLETED,1,2025-01-22,EXCELLENT,Successful breeding,FRESH_SEMEN,GOOD,Yard A,Location 1',
      'BR-2025-002,Desert Rose,Silver Bull,2025-01-16,10:30,NATURAL,Dr. Johnson,COMPLETED,1,2025-01-23,GOOD,Natural breeding successful,FRESH_SEMEN,EXCELLENT,Yard B,Location 2'
    ].join('\n');

    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'breeding_import_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setImportData([]);
    setImportResult(null);
    setImportBatch('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Breeding Records Import</h2>
          <Button onClick={onClose} variant="ghost" size="sm">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Import Configuration */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Import Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Import Batch ID *
                </label>
                <input
                  type="text"
                  value={importBatch}
                  onChange={(e) => setImportBatch(e.target.value)}
                  placeholder="e.g., BATCH-2025-001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={downloadTemplate} variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="mb-4"
            >
              <Upload className="h-4 w-4 mr-2" />
              Choose CSV File
            </Button>
            <p className="text-sm text-gray-600">
              Upload a CSV file with breeding records. Use the template for correct format.
            </p>
            {importData.length > 0 && (
              <p className="text-sm text-green-600 mt-2">
                ✓ {importData.length} records loaded
              </p>
            )}
          </div>

          {/* Import Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleImport}
              disabled={isLoading || importData.length === 0}
              className="px-8"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 mr-2" />
                  Import Records
                </>
              )}
            </Button>
          </div>

          {/* Import Results */}
          {importResult && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Import Results</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-green-100 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">{importResult.success}</div>
                  <div className="text-sm text-green-700">Successful</div>
                </div>
                <div className="bg-red-100 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-red-600">{importResult.failed}</div>
                  <div className="text-sm text-red-700">Failed</div>
                </div>
                <div className="bg-yellow-100 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-600">{importResult.warnings.length}</div>
                  <div className="text-sm text-yellow-700">Warnings</div>
                </div>
              </div>

              {/* Errors */}
              {importResult.errors.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-semibold text-red-700 mb-2 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    Errors ({importResult.errors.length})
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {importResult.errors.map((error, index) => (
                      <div key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        <strong>Row {error.row}:</strong> {error.error}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings */}
              {importResult.warnings.length > 0 && (
                <div>
                  <h4 className="font-semibold text-yellow-700 mb-2 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    Warnings ({importResult.warnings.length})
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {importResult.warnings.map((warning, index) => (
                      <div key={index} className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                        <strong>Row {warning.row}:</strong> {warning.warning}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <Button onClick={resetForm} variant="outline">
              Reset
            </Button>
            <Button onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}; 
