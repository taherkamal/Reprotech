import React, { useState, useRef } from 'react';
import {
  Download,
  FileText,
  Archive,
  FileSpreadsheet,
  Settings,
  Users,
  Calendar,
  Loader2,
  CheckCircle,
  AlertCircle,
  Zap,
  Filter,
  Eye,
  Package,
  Clock
} from 'lucide-react';
import { payrollService } from '../services/payrollService';
import {
  PayrollRun,
  PayslipData,
  ExportOptions,
  ExportFormat,
  ExportResult
} from '../types/payrollTypes';

interface PayslipExportEngineProps {
  payrollRuns?: PayrollRun[];
  selectedPeriod?: string;
  onExportComplete?: (result: ExportResult) => void;
}

interface ExportJobStatus {
  id: string;
  type: ExportFormat;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  totalItems: number;
  processedItems: number;
  fileName?: string;
  downloadUrl?: string;
  error?: string;
  startTime: Date;
  completionTime?: Date;
}

const PayslipExportEngine: React.FC<PayslipExportEngineProps> = ({
  payrollRuns = [],
  selectedPeriod,
  onExportComplete
}) => {
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'pdf',
    period: selectedPeriod || new Date().toISOString().slice(0, 7),
    departments: [],
    employeeIds: [],
    includeAllowances: true,
    includeDeductions: true,
    includeTaxDetails: true,
    includePaymentDetails: true,
    bulkDownload: false,
    fileName: '',
    dateRange: {
      start: '',
      end: ''
    }
  });

  const [isExporting, setIsExporting] = useState(false);
  const [exportJobs, setExportJobs] = useState<ExportJobStatus[]>([]);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [previewData, setPreviewData] = useState<PayslipData | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const downloadLinkRef = useRef<HTMLAnchorElement>(null);

  // Generate PDF for single payslip
  const generatePDFPayslip = async (payrollRun: PayrollRun): Promise<Blob> => {
    // Using a mock PDF generation - in real implementation, use jspdf or react-pdf
    const pdfContent = `
      REPROTECH VETERINARY BIOTECHNOLOGY
      =====================================
      
      PAYSLIP FOR ${payrollRun.employeeName}
      Period: ${payrollRun.payPeriod}
      Employee ID: ${payrollRun.employeeId}
      Department: ${payrollRun.department}
      
      EARNINGS:
      Basic Salary: ${payrollRun.basicSalary.toLocaleString()} SAR
      Allowances: ${payrollRun.allowances.toLocaleString()} SAR
      Overtime: ${payrollRun.overtime.toLocaleString()} SAR
      Bonuses: ${payrollRun.bonuses.toLocaleString()} SAR
      
      DEDUCTIONS:
      GOSI Employee: ${payrollRun.gosiEmployee.toLocaleString()} SAR
      Income Tax: ${payrollRun.incomeTax.toLocaleString()} SAR
      Other Deductions: ${payrollRun.otherDeductions.toLocaleString()} SAR
      
      NET SALARY: ${payrollRun.netSalary.toLocaleString()} SAR
      
      Generated on: ${new Date().toLocaleDateString()}
    `;
    
    return new Blob([pdfContent], { type: 'application/pdf' });
  };

  // Generate CSV for accounting integration
  const generateCSVExport = async (payrollRuns: PayrollRun[]): Promise<Blob> => {
    const headers = [
      'Employee ID',
      'Employee Name',
      'Department',
      'Period',
      'Basic Salary',
      'Allowances',
      'Overtime',
      'Bonuses',
      'Gross Salary',
      'GOSI Employee',
      'GOSI Employer',
      'Income Tax',
      'Other Deductions',
      'Total Deductions',
      'Net Salary',
      'Status',
      'Payment Date',
      'Cost Center',
      'Bank Account'
    ];

    const csvRows = [
      headers.join(','),
      ...payrollRuns.map(run => [
        run.employeeId,
        `"${run.employeeName}"`,
        `"${run.department}"`,
        run.payPeriod,
        run.basicSalary,
        run.allowances,
        run.overtime,
        run.bonuses,
        run.grossSalary,
        run.gosiEmployee,
        run.gosiEmployer,
        run.incomeTax,
        run.otherDeductions,
        run.totalDeductions,
        run.netSalary,
        run.status,
        run.paymentDate || '',
        run.costCenter || '',
        run.bankAccount || ''
      ].join(','))
    ];

    return new Blob([csvRows.join('\n')], { type: 'text/csv' });
  };

  // Create ZIP archive for bulk PDF export
  const createZIPArchive = async (payrollRuns: PayrollRun[]): Promise<Blob> => {
    // Mock ZIP creation - in real implementation, use jszip library
    const zipContent = `ZIP Archive containing ${payrollRuns.length} payslips:\n\n`;
    const fileList = payrollRuns.map(run => 
      `Payslip_${run.employeeId}_${run.employeeName.replace(/\s+/g, '_')}_${run.payPeriod}.pdf`
    ).join('\n');
    
    const mockZipData = zipContent + fileList;
    return new Blob([mockZipData], { type: 'application/zip' });
  };

  // Main export handler
  const handleExport = async () => {
    if (payrollRuns.length === 0) {
      alert('No payroll data available for export');
      return;
    }

    setIsExporting(true);
    
    const jobId = `EXP-${Date.now()}`;
    const newJob: ExportJobStatus = {
      id: jobId,
      type: exportOptions.format,
      status: 'queued',
      progress: 0,
      totalItems: payrollRuns.length,
      processedItems: 0,
      startTime: new Date()
    };

    setExportJobs(prev => [...prev, newJob]);

    try {
      // Update job status to processing
      setExportJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, status: 'processing' } : job
      ));

      let blob: Blob;
      let fileName: string;

      switch (exportOptions.format) {
        case 'pdf':
          if (exportOptions.bulkDownload) {
            // Create ZIP of PDFs
            blob = await createZIPArchive(payrollRuns);
            fileName = `Payslips_${exportOptions.period}.zip`;
          } else {
            // Single PDF (first payroll run)
            blob = await generatePDFPayslip(payrollRuns[0]);
            fileName = `Payslip_${payrollRuns[0].employeeId}_${exportOptions.period}.pdf`;
          }
          break;

        case 'csv':
          blob = await generateCSVExport(payrollRuns);
          fileName = `Payroll_Export_${exportOptions.period}.csv`;
          break;

        case 'zip':
          blob = await createZIPArchive(payrollRuns);
          fileName = `Bulk_Payslips_${exportOptions.period}.zip`;
          break;

        default:
          throw new Error('Unsupported export format');
      }

      // Simulate processing progress
      for (let i = 0; i <= payrollRuns.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 100));
        const progress = (i / payrollRuns.length) * 100;
        setExportJobs(prev => prev.map(job => 
          job.id === jobId ? { 
            ...job, 
            progress, 
            processedItems: i 
          } : job
        ));
      }

      // Create download URL
      const downloadUrl = URL.createObjectURL(blob);

      // Update job status to completed
      setExportJobs(prev => prev.map(job => 
        job.id === jobId ? { 
          ...job, 
          status: 'completed',
          progress: 100,
          processedItems: payrollRuns.length,
          fileName,
          downloadUrl,
          completionTime: new Date()
        } : job
      ));

      // Trigger download
      if (downloadLinkRef.current) {
        downloadLinkRef.current.href = downloadUrl;
        downloadLinkRef.current.download = fileName;
        downloadLinkRef.current.click();
      }

      const result: ExportResult = {
        success: true,
        format: exportOptions.format,
        fileName,
        recordCount: payrollRuns.length,
        downloadUrl
      };

      onExportComplete?.(result);

    } catch (error) {
      console.error('Export failed:', error);
      
      setExportJobs(prev => prev.map(job => 
        job.id === jobId ? { 
          ...job, 
          status: 'failed',
          error: error instanceof Error ? error.message : 'Export failed',
          completionTime: new Date()
        } : job
      ));

      const result: ExportResult = {
        success: false,
        format: exportOptions.format,
        error: error instanceof Error ? error.message : 'Export failed'
      };

      onExportComplete?.(result);
    } finally {
      setIsExporting(false);
    }
  };

  // Preview payslip data
  const handlePreview = async () => {
    if (payrollRuns.length === 0) return;
    
    const firstRun = payrollRuns[0];
    const previewData: PayslipData = {
      employeeInfo: {
        id: firstRun.employeeId,
        name: firstRun.employeeName,
        department: firstRun.department,
        position: firstRun.position || 'Employee',
        joinDate: '2023-01-01' // Mock data
      },
      payPeriod: firstRun.payPeriod,
      earnings: {
        basicSalary: firstRun.basicSalary,
        allowances: firstRun.allowances,
        overtime: firstRun.overtime,
        bonuses: firstRun.bonuses,
        total: firstRun.grossSalary
      },
      deductions: {
        gosiEmployee: firstRun.gosiEmployee,
        incomeTax: firstRun.incomeTax,
        otherDeductions: firstRun.otherDeductions,
        total: firstRun.totalDeductions
      },
      netSalary: firstRun.netSalary,
      paymentDetails: {
        paymentDate: firstRun.paymentDate,
        paymentMethod: 'Bank Transfer',
        bankAccount: firstRun.bankAccount || '*****1234'
      }
    };

    setPreviewData(previewData);
    setShowPreview(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getJobStatusIcon = (status: ExportJobStatus['status']) => {
    switch (status) {
      case 'queued':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <Download className="h-6 w-6 text-blue-600" />
              <span>Payslip Export Engine</span>
            </h2>
            <p className="text-gray-600 mt-1">
              Export payslips in multiple formats with advanced options
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Users className="h-4 w-4" />
            <span>{payrollRuns.length} employees available</span>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Export Options</h3>
          <button
            onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
            className="flex items-center space-x-1 text-blue-600 hover:text-blue-700"
          >
            <Settings className="h-4 w-4" />
            <span>Advanced Options</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Export Format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Export Format
            </label>
            <select
              value={exportOptions.format}
              onChange={(e) => setExportOptions(prev => ({ 
                ...prev, 
                format: e.target.value as ExportFormat 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="pdf">PDF Payslips</option>
              <option value="csv">CSV (Accounting)</option>
              <option value="zip">ZIP Archive (Bulk PDF)</option>
            </select>
          </div>

          {/* Period */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pay Period
            </label>
            <input
              type="month"
              value={exportOptions.period}
              onChange={(e) => setExportOptions(prev => ({ 
                ...prev, 
                period: e.target.value 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Bulk Download Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Download Options
            </label>
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={exportOptions.bulkDownload}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    bulkDownload: e.target.checked 
                  }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Bulk Download</span>
              </label>
            </div>
          </div>
        </div>

        {/* Advanced Options */}
        {showAdvancedOptions && (
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h4 className="text-md font-medium text-gray-900 mb-3">Advanced Options</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Include Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Include in Export
                </label>
                <div className="space-y-2">
                  {[
                    { key: 'includeAllowances', label: 'Allowances' },
                    { key: 'includeDeductions', label: 'Deductions' },
                    { key: 'includeTaxDetails', label: 'Tax Details' },
                    { key: 'includePaymentDetails', label: 'Payment Details' }
                  ].map(option => (
                    <label key={option.key} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={exportOptions[option.key as keyof ExportOptions] as boolean}
                        onChange={(e) => setExportOptions(prev => ({ 
                          ...prev, 
                          [option.key]: e.target.checked 
                        }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Custom File Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom File Name (optional)
                </label>
                <input
                  type="text"
                  value={exportOptions.fileName}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    fileName: e.target.value 
                  }))}
                  placeholder="Leave empty for auto-generated name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handlePreview}
              disabled={payrollRuns.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Eye className="h-4 w-4" />
              <span>Preview</span>
            </button>

            <button
              onClick={handleExport}
              disabled={isExporting || payrollRuns.length === 0}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>{isExporting ? 'Exporting...' : 'Export'}</span>
            </button>
          </div>

          <div className="text-sm text-gray-600">
            Format: <span className="font-medium">{exportOptions.format.toUpperCase()}</span>
            {exportOptions.bulkDownload && ' (Bulk)'}
          </div>
        </div>
      </div>

      {/* Export Jobs Status */}
      {exportJobs.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export History</h3>
          <div className="space-y-3">
            {exportJobs.slice(-5).reverse().map(job => (
              <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  {getJobStatusIcon(job.status)}
                  <div>
                    <div className="font-medium text-gray-900">
                      {job.type.toUpperCase()} Export
                    </div>
                    <div className="text-sm text-gray-600">
                      {job.processedItems}/{job.totalItems} items
                      {job.status === 'processing' && ` (${job.progress.toFixed(0)}%)`}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {job.status === 'processing' && (
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                  )}
                  
                  {job.status === 'completed' && job.downloadUrl && (
                    <a
                      href={job.downloadUrl}
                      download={job.fileName}
                      className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                    >
                      <Download className="h-3 w-3" />
                      <span className="text-xs">Download</span>
                    </a>
                  )}
                  
                  {job.status === 'failed' && (
                    <div className="text-xs text-red-600">
                      {job.error}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && previewData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Payslip Preview</h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-6 font-mono text-sm">
                <div className="text-center mb-6">
                  <h4 className="text-lg font-bold">REPROTECH PAYSLIP</h4>
                  <p className="text-gray-600">Pay Period: {previewData.payPeriod}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <strong>Employee:</strong> {previewData.employeeInfo.name}<br/>
                    <strong>ID:</strong> {previewData.employeeInfo.id}<br/>
                    <strong>Department:</strong> {previewData.employeeInfo.department}
                  </div>
                  <div>
                    <strong>Position:</strong> {previewData.employeeInfo.position}<br/>
                    <strong>Join Date:</strong> {previewData.employeeInfo.joinDate}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-bold mb-2">EARNINGS:</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Basic Salary:</span>
                        <span>{formatCurrency(previewData.earnings.basicSalary)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Allowances:</span>
                        <span>{formatCurrency(previewData.earnings.allowances)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Overtime:</span>
                        <span>{formatCurrency(previewData.earnings.overtime)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bonuses:</span>
                        <span>{formatCurrency(previewData.earnings.bonuses)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-1 font-bold">
                        <span>Total Earnings:</span>
                        <span>{formatCurrency(previewData.earnings.total)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-bold mb-2">DEDUCTIONS:</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>GOSI Employee:</span>
                        <span>{formatCurrency(previewData.deductions.gosiEmployee)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Income Tax:</span>
                        <span>{formatCurrency(previewData.deductions.incomeTax)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Other:</span>
                        <span>{formatCurrency(previewData.deductions.otherDeductions)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-1 font-bold">
                        <span>Total Deductions:</span>
                        <span>{formatCurrency(previewData.deductions.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="border-t mt-6 pt-4 text-center">
                  <div className="text-xl font-bold">
                    NET SALARY: {formatCurrency(previewData.netSalary)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden download link */}
      <a ref={downloadLinkRef} style={{ display: 'none' }} />
    </div>
  );
};

export default PayslipExportEngine; 