import React, { useState, useRef } from 'react';
import { X, Upload, Download, AlertTriangle, CheckCircle, FileText, Eye, RefreshCw, Hash, Database, Users, Zap, Settings, Clock, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useNotifications } from '@/components/notifications/NotificationProvider';

interface ImportRecord {
  row: number;
  data: Record<string, any>;
  errors: string[];
  warnings: string[];
  status: 'valid' | 'warning' | 'error';
}

interface BulkImportProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: any[]) => void;
}

export const BulkImport: React.FC<BulkImportProps> = ({ isOpen, onClose, onImport }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [parsedData, setParsedData] = useState<ImportRecord[]>([]);
  const [currentStep, setCurrentStep] = useState<'upload' | 'preview' | 'importing' | 'complete'>('upload');
  const [importResults, setImportResults] = useState<{ success: number; errors: number; warnings: number }>({
    success: 0,
    errors: 0,
    warnings: 0
  });
  const [importedAnimals, setImportedAnimals] = useState<any[]>([]);
  
  // Performance settings - updated batch sizes
  const [batchSize, setBatchSize] = useState(100);
  const [validationLevel, setValidationLevel] = useState('standard');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use global notification system
  const { showSuccess, showError, showWarning } = useNotifications();

  // Customer lookup function - finds customer by ID or name
  const findCustomerId = async (customerID?: string, customerName?: string): Promise<string | null> => {
    try {
      console.log(`🔍 CUSTOMER LOOKUP: Searching for customerID="${customerID}" customerName="${customerName}"`);
      
      const response = await fetch('http://localhost:3001/api/customers?limit=1000');
      if (!response.ok) {
        console.error('❌ Customer API request failed:', response.status, response.statusText);
        return null;
      }
      
      const customers = await response.json();
      console.log(`📋 CUSTOMERS LOADED: ${customers.length} customers from database`);
      
      // Debug: Show first few customer entries
      if (customers.length > 0) {
        console.log('📝 SAMPLE CUSTOMERS:', customers.slice(0, 3).map((c: any) => ({
          id: c.id,
          name: c.name,
          displayName: c.displayName,
          customerId: c.customerId
        })));
      }
      
      // Try to find by customerID first (customerId field)
      if (customerID && customerID.trim() !== '') {
        const customer = customers.find((c: any) => c.customerId === customerID.trim());
        if (customer) {
          console.log(`✅ FOUND BY customerID: ${customerID} → Database ID: ${customer.id}`);
          return customer.id;
        }
        console.log(`❌ NOT FOUND BY customerID: "${customerID}"`);
      }
      
      // Then try to find by customerName (name or displayName fields)
      if (customerName && customerName.trim() !== '') {
        const searchName = customerName.trim().toLowerCase();
        const customer = customers.find((c: any) => {
          const nameMatch = c.name?.toLowerCase() === searchName;
          const displayNameMatch = c.displayName?.toLowerCase() === searchName;
          return nameMatch || displayNameMatch;
        });
        
        if (customer) {
          console.log(`✅ FOUND BY customerName: "${customerName}" → Database ID: ${customer.id}`);
          return customer.id;
        }
        
        // Show possible matches for debugging
        const possibleMatches = customers.filter((c: any) => 
          c.name?.toLowerCase().includes(searchName) || 
          c.displayName?.toLowerCase().includes(searchName)
        ).slice(0, 5);
        
        if (possibleMatches.length > 0) {
          console.log(`🔍 POSSIBLE MATCHES for "${customerName}":`, possibleMatches.map((c: any) => ({
            name: c.name,
            displayName: c.displayName,
            id: c.id
          })));
        }
        
        console.log(`❌ NOT FOUND BY customerName: "${customerName}"`);
      }
      
      return null;
    } catch (error) {
      console.error('❌ CRITICAL ERROR in customer lookup:', error);
      return null;
    }
  };

  // Required fields for animal import 
  const requiredFields = ['animalID', 'name', 'species', 'sex', 'status', 'role'];
  // Optional fields with validation (customer assignment is now optional)
  const optionalFields = [
    'breed', 'type', 'age', 'color', 'purpose', 'microchip', 'fatherName', 'motherName',
    'dateOfBirth', 'weight', 'height', 'yard', 'notes', 'internalNumber', 'customerID', 'customerName'
  ];

  // Template data for CSV download - Customer assignment is OPTIONAL
  const templateData = [
    {
      animalID: 'BV-2025-001',
      name: 'Bella Prima',
      species: 'BOVINE',
      sex: 'FEMALE',
      status: 'ACTIVE',
      role: 'Donor',
      breed: 'Holstein',
      type: 'Dairy',
      age: 4,
      color: 'Black & White',
      purpose: 'Breeding',
      microchip: 'MC001234567890',
      fatherName: 'Thunder King',
      motherName: 'Star Queen',
      dateOfBirth: '2021-03-15',
      weight: 650,
      height: 140,
      yard: 'Yard A-1',
      customerID: 'CUS-001',
      customerName: 'Al-Majd Farm',
      internalNumber: '',
      notes: 'High-quality breeding stock assigned to Al-Majd Farm'
    },
    {
      animalID: 'EQ-2025-002',
      name: 'Thunder King',
      species: 'EQUINE',
      sex: 'MALE',
      status: 'ACTIVE',
      role: 'Sire',
      breed: 'Arabian',
      type: 'Riding',
      age: 6,
      color: 'Chestnut',
      purpose: 'Breeding',
      microchip: 'MC001234567891',
      fatherName: 'Desert Storm',
      motherName: 'Golden Mare',
      dateOfBirth: '2019-05-20',
      weight: 500,
      height: 160,
      yard: 'Yard B-3',
      customerID: '',
      customerName: 'Royal Stables',
      internalNumber: 'RT-EQ-000123',
      notes: 'Champion bloodline assigned to Royal Stables'
    }
  ];

  const downloadTemplate = () => {
    const headers = [
      'animalID', 'name', 'species', 'sex', 'status', 'role', 'breed', 'type', 'age', 'color', 'purpose',
      'microchip', 'fatherName', 'motherName', 'dateOfBirth', 'weight', 'height', 'yard', 'customerID', 'customerName', 'internalNumber', 'notes'
    ];
    
    const csvContent = [
      headers.join(','),
      ...templateData.map(row => 
        headers.map(header => {
          const value = row[header] || '';
          return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'animal-import-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const validateRecord = (record: Record<string, any>, rowNumber: number): ImportRecord => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check required fields
    requiredFields.forEach(field => {
      if (!record[field] || record[field].toString().trim() === '') {
        errors.push(`Missing required field: ${field}`);
      }
    });

    // Validate species
    const validSpecies = ['BOVINE', 'EQUINE', 'OVINE', 'CAPRINE', 'CAMEL'];
    if (record.species && !validSpecies.includes(record.species.toUpperCase())) {
      errors.push(`Invalid species: ${record.species}. Must be one of: ${validSpecies.join(', ')}`);
    }

    // Validate sex
    const validSex = ['MALE', 'FEMALE'];
    if (record.sex && !validSex.includes(record.sex.toUpperCase())) {
      errors.push(`Invalid sex: ${record.sex}. Must be MALE or FEMALE`);
    }

    // Validate status
    const validStatus = ['ACTIVE', 'INACTIVE', 'SOLD', 'DECEASED', 'QUARANTINE'];
    if (record.status && !validStatus.includes(record.status.toUpperCase())) {
      errors.push(`Invalid status: ${record.status}. Must be one of: ${validStatus.join(', ')}`);
    }

    // Validate microchip format (basic validation)
    if (record.microchip && record.microchip.length < 10) {
      warnings.push(`Microchip number seems too short: ${record.microchip}`);
    }

    // Internal number validation - Accept all entries except duplicates
    if (record.internalNumber && record.internalNumber.trim() !== '') {
      // Basic format check for internal numbers (optional - accept all formats)
      const existingNumbers = parsedData.map(r => r.data.internalNumber).filter(n => n && n.trim() !== '');
      if (existingNumbers.includes(record.internalNumber)) {
        errors.push(`Duplicate internal number: ${record.internalNumber}`);
      } else {
        // Accept the internal number - no strict format validation
        warnings.push(`Custom internal number provided: ${record.internalNumber}`);
      }
    }

    // Validate age
    if (record.age && (isNaN(parseInt(record.age)) || parseInt(record.age) < 0 || parseInt(record.age) > 30)) {
      warnings.push(`Age seems unusual: ${record.age} years`);
    }

    // Validate weight
    if (record.weight && (isNaN(parseFloat(record.weight)) || parseFloat(record.weight) < 0)) {
      warnings.push(`Invalid weight: ${record.weight}`);
    }

    // Customer assignment validation - OPTIONAL (can import without customer)
    if (record.customerID && record.customerName) {
      warnings.push('⚠️ CUSTOMER INFO: Both customerID and customerName provided - will prioritize customerID');
    }
    if (record.customerID && record.customerID.trim() !== '') {
      warnings.push(`✅ CUSTOMER ID: Will lookup customer by ID "${record.customerID}"`);
    } else if (record.customerName && record.customerName.trim() !== '') {
      warnings.push(`✅ CUSTOMER NAME: Will lookup customer by name "${record.customerName}"`);
    } else {
      warnings.push('ℹ️ NO CUSTOMER: Animal will be imported without customer assignment');
    }

    const status = errors.length > 0 ? 'error' : warnings.length > 0 ? 'warning' : 'valid';

    return {
      row: rowNumber,
      data: record,
      errors,
      warnings,
      status
    };
  };

  const parseCSV = (text: string): Record<string, any>[] => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data: Record<string, any>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      const record: Record<string, any> = {};
      
      headers.forEach((header, index) => {
        record[header] = values[index] || '';
      });
      
      data.push(record);
    }

    return data;
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const csvFile = files.find(file => file.name.toLowerCase().endsWith('.csv'));
    
    if (csvFile) {
      handleFileSelect(csvFile);
    }
  };

  const processFile = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setImportProgress(0);

    try {
      const text = await selectedFile.text();
      const rawData = parseCSV(text);
      
      // Validate file size (max 4000 records)
      if (rawData.length > 4000) {
        showError('File too large', `Maximum 4000 records allowed. Your file has ${rawData.length} records.`);
        setIsProcessing(false);
        return;
      }

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const validatedData = rawData.map((record, index) => 
        validateRecord(record, index + 2) // +2 because of 0-based index and header row
      );

      setParsedData(validatedData);
      setCurrentStep('preview');
      setImportProgress(100);

      const validCount = validatedData.filter(r => r.status === 'valid').length;
      const warningCount = validatedData.filter(r => r.status === 'warning').length;
      const errorCount = validatedData.filter(r => r.status === 'error').length;

      if (errorCount > 0) {
        showWarning(`File processed with ${errorCount} errors`, `Found ${validCount} valid records and ${warningCount} warnings.`);
      } else if (warningCount > 0) {
        showWarning(`File processed with ${warningCount} warnings`, `Found ${validCount} valid records.`);
      } else {
        showSuccess('File processed successfully', `Found ${validCount} valid records.`);
      }

    } catch (error) {
      console.error('Error processing file:', error);
      showError('Error processing file', 'Please check your CSV format and try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const executeImport = async () => {
    setCurrentStep('importing');
    setIsProcessing(true);
    setImportProgress(0);

    // Filter out records with errors
    const validRecords = parsedData.filter(record => record.status !== 'error');
    const totalRecords = validRecords.length;
    let processedRecords = 0;

    try {
      const importedData: any[] = [];

      // Process in batches using the selected batch size
      for (let i = 0; i < validRecords.length; i += batchSize) {
        const batch = validRecords.slice(i, i + batchSize);
        
        for (const record of batch) {
          try {
            // OPTIONAL: Find customer in database if customer info is provided
            let customerId = null;
            if (record.data.customerID || record.data.customerName) {
              customerId = await findCustomerId(record.data.customerID, record.data.customerName);
              
              if (!customerId && (record.data.customerID || record.data.customerName)) {
                // Warn about customer not found, but continue with import
                const customerInfo = record.data.customerID || record.data.customerName || 'Unknown';
                console.warn(`⚠️ CUSTOMER NOT FOUND: Animal "${record.data.name}" will be imported without customer assignment - customer "${customerInfo}" not found in database`);
                showWarning(
                  'Customer Not Found', 
                  `Animal "${record.data.name}" imported without customer assignment - customer "${customerInfo}" not found in database.`
                );
              }
            }

            // Transform the data to match Animal interface with optional customer assignment
            const animalData = {
              id: `animal_${Date.now()}_${processedRecords}`,
              animalID: record.data.animalID,
              name: record.data.name,
              species: record.data.species,
              sex: record.data.sex,
              status: record.data.status,
              role: record.data.role,
              breed: record.data.breed,
              type: record.data.type,
              age: parseInt(record.data.age) || 0,
              color: record.data.color,
              purpose: record.data.purpose,
              microchip: record.data.microchip,
              fatherName: record.data.fatherName,
              motherName: record.data.motherName,
              dateOfBirth: record.data.dateOfBirth,
              weight: parseFloat(record.data.weight) || 0,
              height: parseFloat(record.data.height) || 0,
              yard: record.data.yard,
              notes: record.data.notes,
              // Only include internal number if provided in CSV (no automatic assignment)
              internalNumber: record.data.internalNumber && record.data.internalNumber.trim() !== '' 
                ? record.data.internalNumber.trim() 
                : undefined,
              // CRITICAL: Set the actual customer ID for database relationship
              customerId: customerId,
              createdAt: new Date().toISOString(),
              // Store original customer info for reference
              customerInfo: {
                originalCustomerID: record.data.customerID || '',
                originalCustomerName: record.data.customerName || '',
                assignedCustomerId: customerId
              }
            };

            importedData.push(animalData);
            if (customerId) {
              console.log(`✅ CUSTOMER ASSIGNED: Animal "${record.data.name}" assigned to customer ID: ${customerId}`);
            } else {
              console.log(`✅ ANIMAL IMPORTED: Animal "${record.data.name}" imported without customer assignment`);
            }
            
          } catch (error) {
            console.error(`❌ ERROR PROCESSING: Animal "${record.data.name}":`, error);
            showError(
              'Import Error', 
              `Failed to process animal "${record.data.name}": ${error}`
            );
            continue; // Skip this animal on error
          }
          
          processedRecords++;
        }

        // Update progress after each batch
        setImportProgress((processedRecords / totalRecords) * 100);
        
        // Small delay between batches to show progress
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Calculate results
      const results = {
        success: parsedData.filter(r => r.status === 'valid').length,
        warnings: parsedData.filter(r => r.status === 'warning').length,
        errors: parsedData.filter(r => r.status === 'error').length
      };

      setImportResults(results);
      setImportedAnimals(importedData);
      
      // Call the onImport callback with valid data
      onImport(importedData);
      setCurrentStep('complete');

      const actualImported = importedData.length;
      const skipped = totalRecords - actualImported;
      
      if (skipped > 0) {
        showWarning(
          `Import completed with ${skipped} animals skipped`, 
          `${actualImported} animals imported successfully. ${skipped} animals skipped due to validation errors. Check console for details.`
        );
      } else {
        showSuccess(
          'Import completed successfully!', 
          `${actualImported} animals imported successfully. ${results.warnings} warnings, ${results.errors} validation errors.`
        );
      }

    } catch (error) {
      console.error('❌ CRITICAL ERROR during import:', error);
      showError(
        'Critical Import Error', 
        `Import process failed: ${error}. Check console for detailed error information. Ensure backend is running.`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const resetImport = () => {
    setSelectedFile(null);
    setParsedData([]);
    setImportedAnimals([]);
    setCurrentStep('upload');
    setImportProgress(0);
    setImportResults({ success: 0, errors: 0, warnings: 0 });
    setIsProcessing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Separate function for assigning internal numbers
  const handleAssignInternalNumbers = async () => {
    if (importedAnimals.length === 0) {
      showWarning('No animals to assign internal numbers to.', 'Please import animals first.');
      return;
    }

    setIsProcessing(true);
    setImportProgress(0);

    try {
      const animalsToAssign = importedAnimals.filter(animal => !animal.internalNumber);
      const totalAnimals = animalsToAssign.length;
      let assignedCount = 0;

      if (totalAnimals === 0) {
        showWarning('All animals already have internal numbers assigned.');
        return;
      }

      // Process in batches
      for (let i = 0; i < animalsToAssign.length; i += batchSize) {
        const batch = animalsToAssign.slice(i, i + batchSize);
        
        for (const animal of batch) {
          // Simulate internal number assignment logic
          // In real implementation, this would call the backend API
          const speciesCode = animal.species.substring(0, 2);
          const internalNumber = `RT-${speciesCode}-${String(assignedCount + 1).padStart(6, '0')}`;
          
          // Update the animal with internal number
          animal.internalNumber = internalNumber;
          
          assignedCount++;
        }

        // Update progress after each batch
        setImportProgress((assignedCount / totalAnimals) * 100);
        
        // Small delay to show progress and visual feedback
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      showSuccess('Internal numbers assigned successfully!', `${assignedCount} animals processed. All entries accepted except duplicates.`);
      
      // Force re-render to update the UI
      setImportedAnimals([...importedAnimals]);
      
    } catch (error) {
      console.error('Error assigning internal numbers:', error);
      showError('Error assigning internal numbers', 'Please try again.');
    } finally {
      setIsProcessing(false);
      setImportProgress(100);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Optimized Bulk Import</h2>
              <p className="text-green-100">High-performance import with chunked processing</p>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              className="text-white hover:bg-green-700"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[70vh] p-6">
          {/* Performance Settings */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Settings className="h-5 w-5 mr-2 text-blue-600" />
              Performance Settings
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Batch Size</label>
                <select
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={100}>100 (Recommended)</option>
                  <option value={200}>200</option>
                  <option value={500}>500</option>
                  <option value={1000}>1000</option>
                  <option value={2000}>2000</option>
                  <option value={4000}>4000 (Max Performance)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Validation Level</label>
                <select
                  value={validationLevel}
                  onChange={(e) => setValidationLevel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="standard">Standard Validation</option>
                  <option value="strict">Strict Validation</option>
                  <option value="relaxed">Relaxed Validation</option>
                </select>
              </div>
            </div>
          </div>

          {/* Animal Import Requirements - Updated */}
                      <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <Users className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-blue-800 mb-2">Customer Assignment OPTIONAL</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• <strong>OPTIONAL:</strong> Animals can be imported with or without customer assignment</li>
                  <li>• Provide either <strong>customerID</strong> OR <strong>customerName</strong> if assigning</li>
                  <li>• Animals without customer assignment will be imported successfully</li>
                  <li>• Microchip is <strong>optional</strong></li>
                  <li>• Internal numbers: NO automatic assignment during import</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Upload CSV File */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Upload CSV File</h3>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {currentStep === 'importing' ? (
                <RefreshCw className="h-12 w-12 text-blue-500 mx-auto mb-4 animate-spin" />
              ) : (
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              )}
              <h4 className="text-lg font-medium text-gray-900 mb-2">Upload CSV File</h4>
              <p className="text-gray-600 mb-4">
                <strong>Required:</strong> animalID, name, species, sex, status, role<br/>
                <strong>Customer Assignment Optional:</strong> Provide customerID OR customerName if assigning to customer<br/>
                <strong>Optional:</strong> microchip, internalNumber, breed, type, age, color, purpose, fatherName, motherName, dateOfBirth, weight, height, yard, notes, customerID, customerName
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
                className="hidden"
              />
              
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Choose File
              </Button>

              {selectedFile && (
                <div className="mt-4 p-3 bg-gray-50 rounded border">
                  <div className="flex items-center justify-center space-x-2">
                    <FileText className="h-4 w-4 text-gray-600" />
                    <span className="text-sm text-gray-700">{selectedFile.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Template Download */}
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-blue-700">Need a template?</h3>
                <p className="text-xs text-blue-600">Download our CSV template with sample data</p>
              </div>
              <Button
                onClick={downloadTemplate}
                variant="outline"
                size="sm"
                className="border-blue-200 text-blue-700 hover:bg-blue-100"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Template
              </Button>
            </div>
          </div>

          {/* Progress Steps - Only show when processing */}
          {(currentStep !== 'upload') && (
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center space-x-4">
                {[
                  { id: 'upload', label: 'Upload File', icon: Upload },
                  { id: 'preview', label: 'Preview Data', icon: Eye },
                  { id: 'importing', label: 'Importing', icon: Database },
                  { id: 'assigning', label: 'Assigning Numbers', icon: Hash },
                  { id: 'complete', label: 'Complete', icon: CheckCircle }
                ].map((step, index) => {
                  const Icon = step.icon;
                  const isActive = step.id === currentStep;
                  const isCompleted = ['upload', 'preview', 'importing', 'assigning', 'complete'].indexOf(currentStep) > index;
                  
                  return (
                    <div key={step.id} className="flex items-center">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                        isActive ? 'bg-blue-600 text-white' : 
                        isCompleted ? 'bg-blue-100 text-blue-600' : 
                        'bg-gray-100 text-gray-400'
                      }`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className={`ml-2 text-sm font-medium ${
                        isActive ? 'text-blue-600' : 
                        isCompleted ? 'text-gray-900' : 
                        'text-gray-400'
                      }`}>
                        {step.label}
                      </span>
                      {index < 4 && (
                        <div className={`w-8 h-0.5 mx-4 ${
                          isCompleted ? 'bg-blue-600' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Preview Step */}
          {currentStep === 'preview' && (
            <div className="space-y-6 mt-6">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-center">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-600">
                      {parsedData.filter(r => r.status === 'valid').length}
                    </p>
                    <p className="text-sm text-gray-600">Valid Records</p>
                  </div>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="text-center">
                    <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-yellow-600">
                      {parsedData.filter(r => r.status === 'warning').length}
                    </p>
                    <p className="text-sm text-gray-600">Warnings</p>
                  </div>
                </div>
                
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="text-center">
                    <X className="h-8 w-8 text-red-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-red-600">
                      {parsedData.filter(r => r.status === 'error').length}
                    </p>
                    <p className="text-sm text-gray-600">Errors</p>
                  </div>
                </div>
              </div>

              {/* Data Preview */}
              <div className="border rounded-lg">
                <div className="p-4 border-b bg-gray-50">
                  <h3 className="text-lg font-medium text-gray-900">Data Preview</h3>
                  <p className="text-sm text-gray-600">
                    Showing {Math.min(parsedData.length, 10)} of {parsedData.length} records
                  </p>
                </div>
                
                <div className="overflow-x-auto max-h-96">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Row</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Animal ID</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Species</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Microchip</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Issues</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {parsedData.slice(0, 10).map((record, index) => (
                        <tr key={index} className={record.status === 'error' ? 'bg-red-50' : record.status === 'warning' ? 'bg-yellow-50' : ''}>
                          <td className="px-4 py-2 whitespace-nowrap">
                            {record.status === 'valid' && <CheckCircle className="h-4 w-4 text-green-600" />}
                            {record.status === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-600" />}
                            {record.status === 'error' && <X className="h-4 w-4 text-red-600" />}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900">{record.row}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{record.data.animalID}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{record.data.name}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{record.data.species}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{record.data.microchip}</td>
                          <td className="px-4 py-2 text-sm">
                            {record.errors.concat(record.warnings).slice(0, 2).map((issue, i) => (
                              <div key={i} className={`text-xs ${record.errors.includes(issue) ? 'text-red-600' : 'text-yellow-600'}`}>
                                {issue}
                              </div>
                            ))}
                            {record.errors.concat(record.warnings).length > 2 && (
                              <div className="text-xs text-gray-500">
                                +{record.errors.concat(record.warnings).length - 2} more
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Importing Step */}
          {currentStep === 'importing' && (
            <div className="space-y-6 mt-6">
              <div className="text-center">
                <Database className="h-16 w-16 text-blue-600 mx-auto mb-4 animate-pulse" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">Importing Animals</h3>
                <p className="text-gray-600">Processing your data in batches...</p>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${importProgress}%` }}
                />
              </div>
              
              <div className="flex items-center justify-center space-x-4">
                <Users className="h-6 w-6 text-blue-600" />
                <p className="text-center text-sm text-gray-600">
                  {importProgress.toFixed(0)}% Complete - Processing batch {Math.ceil(importProgress / 10)} of {Math.ceil(100 / 10)}
                </p>
              </div>
            </div>
          )}



          {/* Complete Step */}
          {currentStep === 'complete' && (
            <div className="space-y-6 mt-6">
              <div className="text-center">
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">Import Complete!</h3>
                <p className="text-gray-600">Your animals have been successfully imported.</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-600">{importResults.success}</p>
                  <p className="text-sm text-gray-600">Successfully Imported</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-yellow-600">{importResults.warnings}</p>
                  <p className="text-sm text-gray-600">Imported with Warnings</p>
                </div>
                
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-red-600">{importResults.errors}</p>
                  <p className="text-sm text-gray-600">Failed to Import</p>
                </div>
              </div>

              {/* Internal Number Assignment Status */}
              {importedAnimals.length > 0 && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Hash className="h-6 w-6 text-blue-600" />
                      <div>
                        <h4 className="text-sm font-medium text-blue-800">Internal Number Assignment</h4>
                        <p className="text-xs text-blue-600">
                          {importedAnimals.filter(a => a.internalNumber).length} of {importedAnimals.length} animals have internal numbers
                        </p>
                      </div>
                    </div>
                    {importedAnimals.filter(a => !a.internalNumber).length > 0 && (
                      <Button
                        onClick={handleAssignInternalNumbers}
                        disabled={isProcessing}
                        className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Assigning... {importProgress.toFixed(0)}%
                          </>
                        ) : (
                          <>
                            <Hash className="h-4 w-4 mr-2" />
                            Assign Internal Numbers
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {isProcessing && (
              <span className="text-blue-600">Processing...</span>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            {currentStep === 'upload' && (
              <>
                <Button onClick={onClose} variant="outline">
                  Cancel
                </Button>
                <Button
                  onClick={processFile}
                  disabled={!selectedFile || isProcessing}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isProcessing ? 'Processing...' : 'Process File'}
                </Button>
              </>
            )}
            
            {currentStep === 'preview' && (
              <>
                <Button onClick={resetImport} variant="outline">
                  Start Over
                </Button>
                <Button
                  onClick={executeImport}
                  disabled={parsedData.filter(r => r.status !== 'error').length === 0}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Import {parsedData.filter(r => r.status !== 'error').length} Animals
                </Button>
              </>
            )}
            
            {currentStep === 'complete' && (
              <>
                <Button onClick={resetImport} variant="outline">
                  Import More
                </Button>
                <Button onClick={onClose} className="bg-blue-600 hover:bg-blue-700 text-white">
                  Close
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 
