import React, { useState, useEffect } from 'react';
import { 
  Eye, 
  Download, 
  Share2, 
  RefreshCw, 
  FileText, 
  User, 
  DollarSign, 
  Calendar, 
  Building, 
  CreditCard,
  Shield,
  Calculator,
  PrinterIcon,
  Mail,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  Edit3
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { payrollService } from '../services/payrollService';
import { PayrollEntry, PayslipData } from '../types/payrollTypes';

interface PayslipViewerProps {
  payrollEntry?: PayrollEntry;
  entryId?: string;
  onClose?: () => void;
  onEdit?: (entry: PayrollEntry) => void;
  onSync?: (entryId: string) => void;
}

export const PayslipViewer: React.FC<PayslipViewerProps> = ({
  payrollEntry,
  entryId,
  onClose,
  onEdit,
  onSync
}) => {
  const [entry, setEntry] = useState<PayrollEntry | null>(payrollEntry || null);
  const [payslipData, setPayslipData] = useState<PayslipData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showFullBreakdown, setShowFullBreakdown] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    ledger: 'pending' | 'synced' | 'error';
    budget: 'pending' | 'synced' | 'error';
  }>({
    ledger: 'pending',
    budget: 'pending'
  });

  useEffect(() => {
    if (entryId && !payrollEntry) {
      loadPayrollEntry(entryId);
    } else if (payrollEntry) {
      setEntry(payrollEntry);
      updateSyncStatus(payrollEntry);
    }
  }, [entryId, payrollEntry]);

  useEffect(() => {
    if (entry) {
      loadPayslipData();
    }
  }, [entry]);

  const loadPayrollEntry = async (id: string) => {
    setIsLoading(true);
    try {
      // In a real implementation, this would fetch from the API
      const entries = await payrollService.getPayrollEntries();
      const foundEntry = entries.find(e => e.id === id);
      if (foundEntry) {
        setEntry(foundEntry);
        updateSyncStatus(foundEntry);
      }
    } catch (error) {
      console.error('Error loading payroll entry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPayslipData = async () => {
    if (!entry) return;

    try {
      const data = await payrollService.generatePayslipData(entry.id);
      setPayslipData(data);
    } catch (error) {
      console.error('Error loading payslip data:', error);
    }
  };

  const updateSyncStatus = (payrollEntry: PayrollEntry) => {
    setSyncStatus({
      ledger: payrollEntry.ledgerLinked ? 'synced' : 'pending',
      budget: payrollEntry.budgetLinked ? 'synced' : 'pending'
    });
  };

  const handleDownloadPDF = async () => {
    if (!entry) return;

    setIsGeneratingPDF(true);
    try {
      const pdfBlob = await payrollService.downloadPayslipPDF(entry.id);
      
      // Create download link
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Payslip_${entry.employeeName}_${entry.payPeriodStart.replace(/-/g, '')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleSyncToLedger = async () => {
    if (!entry) return;

    try {
      setSyncStatus(prev => ({ ...prev, ledger: 'pending' }));
      await payrollService.syncToLedger([entry]);
      setSyncStatus(prev => ({ ...prev, ledger: 'synced' }));
      
      // Update entry
      setEntry(prev => prev ? { ...prev, ledgerLinked: true } : null);
      
      onSync?.(entry.id);
    } catch (error) {
      console.error('Error syncing to ledger:', error);
      setSyncStatus(prev => ({ ...prev, ledger: 'error' }));
    }
  };

  const handleSyncToBudget = async () => {
    if (!entry) return;

    try {
      setSyncStatus(prev => ({ ...prev, budget: 'pending' }));
      await payrollService.syncToBudget([entry]);
      setSyncStatus(prev => ({ ...prev, budget: 'synced' }));
      
      // Update entry
      setEntry(prev => prev ? { ...prev, budgetLinked: true } : null);
      
      onSync?.(entry.id);
    } catch (error) {
      console.error('Error syncing to budget:', error);
      setSyncStatus(prev => ({ ...prev, budget: 'error' }));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800';
      case 'Approved': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSyncStatusIcon = (status: 'pending' | 'synced' | 'error') => {
    switch (status) {
      case 'synced':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading payslip...</span>
        </div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Payslip Not Found</h3>
          <p className="text-gray-600">The requested payslip could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Payslip Details</h1>
              <p className="text-gray-600">Reference: {entry.reference}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(entry.status)}`}>
              {entry.status}
            </span>
            
            {onClose && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Employee Information */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2 text-gray-600" />
          Employee Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Employee Name</label>
            <p className="mt-1 text-sm text-gray-900">{entry.employeeName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Employee Number</label>
            <p className="mt-1 text-sm text-gray-900">{entry.employeeNumber}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Position</label>
            <p className="mt-1 text-sm text-gray-900">{entry.position}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Department</label>
            <p className="mt-1 text-sm text-gray-900">{entry.department}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Cost Center</label>
            <p className="mt-1 text-sm text-gray-900">{entry.costCenter || 'Not Assigned'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Payment Method</label>
            <p className="mt-1 text-sm text-gray-900">{entry.paymentMethod}</p>
          </div>
        </div>
      </div>

      {/* Pay Period Information */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Calendar className="h-5 w-5 mr-2 text-gray-600" />
          Pay Period Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Pay Period Start</label>
            <p className="mt-1 text-sm text-gray-900">{formatDate(entry.payPeriodStart)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Pay Period End</label>
            <p className="mt-1 text-sm text-gray-900">{formatDate(entry.payPeriodEnd)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Payment Date</label>
            <p className="mt-1 text-sm text-gray-900">{formatDate(entry.paymentDate)}</p>
          </div>
        </div>
      </div>

      {/* Salary Breakdown */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <DollarSign className="h-5 w-5 mr-2 text-gray-600" />
            Salary Breakdown
          </h2>
          <Button
            onClick={() => setShowFullBreakdown(!showFullBreakdown)}
            variant="secondary"
            size="sm"
          >
            {showFullBreakdown ? 'Show Summary' : 'Show Details'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Earnings */}
          <div>
            <h3 className="text-md font-medium text-green-700 mb-3">Earnings</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Basic Salary</span>
                <span className="font-medium">{formatCurrency(entry.baseSalary)}</span>
              </div>
              
              {entry.allowances && entry.allowances.length > 0 && (
                <>
                  {showFullBreakdown ? (
                    entry.allowances.map((allowance) => (
                      <div key={allowance.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{allowance.description}</span>
                        <span className="font-medium">{formatCurrency(allowance.amount)}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Allowances</span>
                      <span className="font-medium">
                        {formatCurrency(entry.allowances.reduce((sum, allowance) => sum + allowance.amount, 0))}
                      </span>
                    </div>
                  )}
                </>
              )}
              
              {entry.overtime && entry.overtime > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    Overtime {entry.overtimeHours && `(${entry.overtimeHours}h)`}
                  </span>
                  <span className="font-medium">{formatCurrency(entry.overtime)}</span>
                </div>
              )}
              
              {entry.bonus && entry.bonus > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Bonus</span>
                  <span className="font-medium">{formatCurrency(entry.bonus)}</span>
                </div>
              )}
              
              <div className="border-t pt-2 flex justify-between text-sm font-semibold">
                <span className="text-green-700">Gross Pay</span>
                <span className="text-green-600">{formatCurrency(entry.grossPay)}</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div>
            <h3 className="text-md font-medium text-red-700 mb-3">Deductions</h3>
            <div className="space-y-2">
              {entry.deductions && entry.deductions.length > 0 ? (
                <>
                  {showFullBreakdown ? (
                    entry.deductions.map((deduction) => (
                      <div key={deduction.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{deduction.description}</span>
                        <span className="font-medium">{formatCurrency(deduction.amount)}</span>
                      </div>
                    ))
                  ) : (
                    Object.entries(
                      entry.deductions.reduce((groups, deduction) => {
                        const type = deduction.type;
                        if (!groups[type]) {
                          groups[type] = { amount: 0, count: 0 };
                        }
                        groups[type].amount += deduction.amount;
                        groups[type].count += 1;
                        return groups;
                      }, {} as Record<string, { amount: number; count: number }>)
                    ).map(([type, data]) => (
                      <div key={type} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {type} {data.count > 1 && `(${data.count} items)`}
                        </span>
                        <span className="font-medium">{formatCurrency(data.amount)}</span>
                      </div>
                    ))
                  )}
                  
                  <div className="border-t pt-2 flex justify-between text-sm font-semibold">
                    <span className="text-red-700">Total Deductions</span>
                    <span className="text-red-600">{formatCurrency(entry.totalDeductions)}</span>
                  </div>
                </>
              ) : (
                <div className="text-sm text-gray-500 italic">No deductions</div>
              )}
            </div>
          </div>
        </div>

        {/* Net Pay */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-lg font-bold text-blue-900">Net Pay</span>
            <span className="text-2xl font-bold text-blue-600">{formatCurrency(entry.netPay)}</span>
          </div>
        </div>
      </div>

      {/* Sync Status */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <RefreshCw className="h-5 w-5 mr-2 text-gray-600" />
          Integration Status
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Building className="h-5 w-5 text-gray-600" />
              <div>
                <div className="font-medium text-gray-900">Finance Ledger</div>
                <div className="text-sm text-gray-600">
                  {syncStatus.ledger === 'synced' ? 'Synced successfully' : 
                   syncStatus.ledger === 'error' ? 'Sync failed' : 'Pending sync'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getSyncStatusIcon(syncStatus.ledger)}
              {syncStatus.ledger !== 'synced' && (
                <Button
                  onClick={handleSyncToLedger}
                  variant="secondary"
                  size="sm"
                  disabled={syncStatus.ledger === 'pending'}
                >
                  {syncStatus.ledger === 'pending' ? 'Syncing...' : 'Sync'}
                </Button>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-gray-600" />
              <div>
                <div className="font-medium text-gray-900">Budget System</div>
                <div className="text-sm text-gray-600">
                  {syncStatus.budget === 'synced' ? 'Synced successfully' : 
                   syncStatus.budget === 'error' ? 'Sync failed' : 'Pending sync'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getSyncStatusIcon(syncStatus.budget)}
              {syncStatus.budget !== 'synced' && entry.costCenter && (
                <Button
                  onClick={handleSyncToBudget}
                  variant="secondary"
                  size="sm"
                  disabled={syncStatus.budget === 'pending'}
                >
                  {syncStatus.budget === 'pending' ? 'Syncing...' : 'Sync'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      {(entry.notes || entry.bankAccount) && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entry.bankAccount && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Bank Account</label>
                <p className="mt-1 text-sm text-gray-900 font-mono">{entry.bankAccount}</p>
              </div>
            )}
            
            {entry.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <p className="mt-1 text-sm text-gray-900">{entry.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Audit Trail */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Audit Trail</h2>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Created</span>
            <span className="font-medium">
              {formatDate(entry.createdAt)} by {entry.createdBy}
            </span>
          </div>
          
          {entry.approvedAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Approved</span>
              <span className="font-medium">
                {formatDate(entry.approvedAt)} by {entry.approvedBy}
              </span>
            </div>
          )}
          
          {entry.paidAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Paid</span>
              <span className="font-medium">
                {formatDate(entry.paidAt)} by {entry.paidBy}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Actions</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPDF}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isGeneratingPDF ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </>
            )}
          </Button>
          
          <Button
            onClick={() => window.print()}
            variant="secondary"
          >
            <PrinterIcon className="h-4 w-4 mr-2" />
            Print
          </Button>
          
          <Button
            onClick={() => {
              const subject = encodeURIComponent(`Payslip - ${entry.employeeName} - ${entry.payPeriodStart}`);
              const body = encodeURIComponent(`Please find attached the payslip for ${entry.employeeName} for the period ${entry.payPeriodStart} to ${entry.payPeriodEnd}.`);
              window.open(`mailto:?subject=${subject}&body=${body}`);
            }}
            variant="secondary"
          >
            <Mail className="h-4 w-4 mr-2" />
            Email
          </Button>
          
          <Button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert('Link copied to clipboard');
            }}
            variant="secondary"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          
          {onEdit && entry.status === 'Draft' && (
            <Button
              onClick={() => onEdit(entry)}
              variant="secondary"
            >
              <Edit3 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
          
          {payslipData && (
            <Button
              onClick={() => window.open(`/payslips/${entry.id}`, '_blank')}
              variant="secondary"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Full View
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayslipViewer; 