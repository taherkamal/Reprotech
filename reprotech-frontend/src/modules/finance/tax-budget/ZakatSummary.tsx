import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Calculator, 
  Calendar, 
  FileText, 
  Download, 
  Upload, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  TrendingUp,
  PieChart,
  Building,
  Scale,
  Target,
  Plus,
  Edit2,
  Trash2,
  Eye,
  RefreshCw,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  ZakatData, 
  ZakatAttachment, 
  ZakatCalculationBreakdown,
  TaxExportResponse
} from '../types/taxTypes';
import { zakatService } from '../services/zakatService';

interface ZakatSummaryProps {
  className?: string;
}

const ZakatSummary: React.FC<ZakatSummaryProps> = ({ className = '' }) => {
  const [zakatData, setZakatData] = useState<ZakatData | null>(null);
  const [breakdown, setBreakdown] = useState<ZakatCalculationBreakdown[]>([]);
  const [attachments, setAttachments] = useState<ZakatAttachment[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [showCalculator, setShowCalculator] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Form state for editing zakat data
  const [formData, setFormData] = useState<Partial<ZakatData>>({});

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [selectedYear]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [zakatResult, breakdownResult, attachmentsResult, summaryResult] = await Promise.all([
        zakatService.getZakatData(selectedYear),
        zakatService.getZakatCalculationBreakdown(selectedYear),
        zakatService.getZakatAttachments(selectedYear),
        zakatService.getZakatSummary()
      ]);
      
      setZakatData(zakatResult);
      setBreakdown(breakdownResult);
      setAttachments(attachmentsResult);
      setSummary(summaryResult);
      
      if (zakatResult) {
        setFormData(zakatResult);
      }
    } catch (err) {
      console.error('Error loading zakat data:', err);
      setError('Failed to load zakat data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate zakat
  const handleCalculate = async () => {
    try {
      setIsCalculating(true);
      setError(null);
      
      const zakatBase = await zakatService.calculateZakatBase(selectedYear);
      console.log('Zakat base calculated:', zakatBase);
      
      // Reload data to get updated calculations
      await loadData();
    } catch (err) {
      console.error('Error calculating zakat:', err);
      setError('Failed to calculate zakat. Please try again.');
    } finally {
      setIsCalculating(false);
    }
  };

  // Export zakat statement
  const handleExport = async (format: 'PDF' | 'Excel' | 'CSV') => {
    try {
      setIsExporting(true);
      setError(null);
      
      const response = await zakatService.exportZakatStatement(selectedYear, format);
      
      if (response.success) {
        // In a real implementation, this would trigger a download
        console.log('Export successful:', response);
        
        // Mock download process
        const link = document.createElement('a');
        link.href = response.downloadUrl;
        link.download = response.fileName;
        link.click();
      } else {
        setError(response.message);
      }
    } catch (err) {
      console.error('Error exporting zakat statement:', err);
      setError('Failed to export zakat statement. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setError(null);
      
      // Mock file upload - in real implementation, this would upload to storage
      const mockFile = new File([file], file.name, { type: file.type });
      
      const attachmentId = await zakatService.uploadAttachment(
        selectedYear,
        mockFile,
        'Balance Sheet', // Default category
        'Uploaded via web interface'
      );
      
      console.log('File uploaded successfully:', attachmentId);
      
      // Reload attachments
      const updatedAttachments = await zakatService.getZakatAttachments(selectedYear);
      setAttachments(updatedAttachments);
      
      setShowUploadModal(false);
    } catch (err) {
      console.error('Error uploading file:', err);
      setError('Failed to upload file. Please try again.');
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setError(null);
      
      if (!formData.id) {
        setError('Invalid zakat data');
        return;
      }
      
      const validation = await zakatService.validateZakatData(formData);
      if (!validation.isValid) {
        setError(validation.errors.join(', '));
        return;
      }
      
      await zakatService.saveZakatData(formData as ZakatData);
      
      // Reload data
      await loadData();
      setShowEditModal(false);
    } catch (err) {
      console.error('Error saving zakat data:', err);
      setError('Failed to save zakat data. Please try again.');
    }
  };

  // Update payment status
  const handleUpdatePaymentStatus = async (status: 'Pending' | 'Paid' | 'Exempt') => {
    try {
      setError(null);
      
      const paymentReference = status === 'Paid' ? `PAY-${Date.now()}` : undefined;
      await zakatService.updatePaymentStatus(selectedYear, status, paymentReference);
      
      // Reload data
      await loadData();
    } catch (err) {
      console.error('Error updating payment status:', err);
      setError('Failed to update payment status. Please try again.');
    }
  };

  // Get available years
  const getAvailableYears = () => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - i);
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Exempt': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid': return <CheckCircle className="h-4 w-4" />;
      case 'Pending': return <Clock className="h-4 w-4" />;
      case 'Exempt': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate days until due
  const getDaysUntilDue = () => {
    const dueDate = new Date(selectedYear + 1, 3, 30); // April 30th
    const today = new Date();
    const timeDiff = dueDate.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const daysUntilDue = getDaysUntilDue();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Scale className="h-6 w-6 text-green-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Zakat Summary</h2>
            <p className="text-sm text-gray-600">Islamic finance compliance and zakat calculation</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            {getAvailableYears().map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <Button
            variant="outline"
            onClick={loadData}
            className="flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <span className="text-red-700">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-600 hover:text-red-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Zakat Base</p>
              <p className="text-2xl font-bold text-gray-900">
                {zakatData ? formatCurrency(zakatData.zakatBase) : 'N/A'}
              </p>
            </div>
            <Target className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Zakat Amount</p>
              <p className="text-2xl font-bold text-green-600">
                {zakatData ? formatCurrency(zakatData.zakatAmount) : 'N/A'}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Payment Status</p>
              <div className="flex items-center space-x-2 mt-1">
                {zakatData && getStatusIcon(zakatData.paymentStatus)}
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${zakatData ? getStatusColor(zakatData.paymentStatus) : 'bg-gray-100 text-gray-600'}`}>
                  {zakatData?.paymentStatus || 'Unknown'}
                </span>
              </div>
            </div>
            <CheckCircle className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Days Until Due</p>
              <p className={`text-2xl font-bold ${daysUntilDue <= 30 ? 'text-red-600' : 'text-gray-900'}`}>
                {daysUntilDue > 0 ? daysUntilDue : 'Overdue'}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Zakat Calculation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Zakat Calculation</h3>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowEditModal(true)}
                className="flex items-center space-x-2"
              >
                <Edit2 className="h-4 w-4" />
                <span>Edit Data</span>
              </Button>
              <Button
                onClick={handleCalculate}
                disabled={isCalculating}
                className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2"
              >
                {isCalculating ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Calculator className="h-4 w-4" />
                )}
                <span>Calculate</span>
              </Button>
            </div>
          </div>
          
          {zakatData && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-900">Annual Zakat Due</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(zakatData.zakatAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-green-700">Rate: {(zakatData.zakatRate * 100).toFixed(2)}%</p>
                    <p className="text-sm text-green-700">Nisab: {formatCurrency(zakatData.nisab || 0)}</p>
                  </div>
                </div>
              </div>

              {/* Assets & Liabilities */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Assets</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cash & Bank</span>
                      <span className="font-medium">{formatCurrency(zakatData.cashAndBankBalances)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Receivables</span>
                      <span className="font-medium">{formatCurrency(zakatData.accountsReceivable)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Inventory</span>
                      <span className="font-medium">{formatCurrency(zakatData.inventory)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Investments</span>
                      <span className="font-medium">{formatCurrency(zakatData.investments)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-gray-900 font-medium">Total Assets</span>
                      <span className="font-bold">{formatCurrency(zakatData.totalAssets)}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Liabilities</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Accounts Payable</span>
                      <span className="font-medium">{formatCurrency(zakatData.accountsPayable)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Short-term Loans</span>
                      <span className="font-medium">{formatCurrency(zakatData.shortTermLoans)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Accruals</span>
                      <span className="font-medium">{formatCurrency(zakatData.accruals)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Other Liabilities</span>
                      <span className="font-medium">{formatCurrency(zakatData.otherCurrentLiabilities)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-gray-900 font-medium">Total Liabilities</span>
                      <span className="font-bold">{formatCurrency(zakatData.totalLiabilities)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Zakat Calculation Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Calculation Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Zakatable Assets</span>
                    <span className="font-medium">{formatCurrency(zakatData.zakatableAssets)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Deductible Liabilities</span>
                    <span className="font-medium">-{formatCurrency(zakatData.totalLiabilities)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-900 font-medium">Zakat Base</span>
                    <span className="font-bold">{formatCurrency(zakatData.zakatBase)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Zakat Rate</span>
                    <span className="font-medium">{(zakatData.zakatRate * 100).toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-900 font-medium">Zakat Amount</span>
                    <span className="font-bold text-green-600">{formatCurrency(zakatData.zakatAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions & Documents */}
        <div className="space-y-6">
          {/* Payment Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Management</h3>
            
            {zakatData && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Current Status</p>
                    <div className="flex items-center space-x-2 mt-1">
                      {getStatusIcon(zakatData.paymentStatus)}
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(zakatData.paymentStatus)}`}>
                        {zakatData.paymentStatus}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Due Date</p>
                    <p className="text-sm font-medium">{selectedYear + 1}-04-30</p>
                  </div>
                </div>
                
                {zakatData.paymentStatus === 'Pending' && (
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => handleUpdatePaymentStatus('Paid')}
                      className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span>Mark as Paid</span>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleUpdatePaymentStatus('Exempt')}
                      className="flex items-center space-x-2"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <span>Mark as Exempt</span>
                    </Button>
                  </div>
                )}
                
                {zakatData.paymentDate && (
                  <div className="text-sm text-gray-600">
                    <p>Payment Date: {zakatData.paymentDate}</p>
                    {zakatData.paymentReference && (
                      <p>Reference: {zakatData.paymentReference}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Export Reports */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Reports</h3>
            <div className="space-y-3">
              <Button
                onClick={() => handleExport('PDF')}
                disabled={isExporting}
                className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export PDF Report</span>
              </Button>
              <Button
                onClick={() => handleExport('Excel')}
                disabled={isExporting}
                variant="outline"
                className="w-full flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export Excel Report</span>
              </Button>
              <Button
                onClick={() => handleExport('CSV')}
                disabled={isExporting}
                variant="outline"
                className="w-full flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export CSV Data</span>
              </Button>
            </div>
          </div>

          {/* Supporting Documents */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Supporting Documents</h3>
              <Button
                onClick={() => setShowUploadModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Upload</span>
              </Button>
            </div>
            
            <div className="space-y-3">
              {attachments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p>No documents uploaded</p>
                  <p className="text-sm">Upload balance sheet, P&L statement, and other supporting documents</p>
                </div>
              ) : (
                attachments.map((attachment) => (
                  <div key={attachment.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-gray-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{attachment.fileName}</p>
                        <p className="text-xs text-gray-600">{attachment.category} • {attachment.uploadDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center space-x-1"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && zakatData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Edit Zakat Data</h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={formData.companyName || ''}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reporting Period
                    </label>
                    <input
                      type="text"
                      value={formData.reportingPeriod || ''}
                      onChange={(e) => setFormData({ ...formData, reportingPeriod: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Assets */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Assets</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cash and Bank Balances
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.cashAndBankBalances || 0}
                      onChange={(e) => setFormData({ ...formData, cashAndBankBalances: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Accounts Receivable
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.accountsReceivable || 0}
                      onChange={(e) => setFormData({ ...formData, accountsReceivable: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Inventory
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.inventory || 0}
                      onChange={(e) => setFormData({ ...formData, inventory: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Investments
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.investments || 0}
                      onChange={(e) => setFormData({ ...formData, investments: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Liabilities */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Liabilities</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Accounts Payable
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.accountsPayable || 0}
                      onChange={(e) => setFormData({ ...formData, accountsPayable: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Short-term Loans
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.shortTermLoans || 0}
                      onChange={(e) => setFormData({ ...formData, shortTermLoans: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Accruals
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.accruals || 0}
                      onChange={(e) => setFormData({ ...formData, accruals: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Other Current Liabilities
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.otherCurrentLiabilities || 0}
                      onChange={(e) => setFormData({ ...formData, otherCurrentLiabilities: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Upload Document</h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Document Type
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500">
                    <option value="Balance Sheet">Balance Sheet</option>
                    <option value="P&L Statement">P&L Statement</option>
                    <option value="Bank Statement">Bank Statement</option>
                    <option value="Audit Report">Audit Report</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload File
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.xlsx,.xls,.doc,.docx"
                    onChange={handleFileUpload}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Optional description for this document..."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ZakatSummary; 