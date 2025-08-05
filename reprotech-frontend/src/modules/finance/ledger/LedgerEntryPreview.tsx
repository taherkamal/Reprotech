import React, { useState } from 'react';
import { Eye, CheckCircle, XCircle, AlertTriangle, Building2, Calendar, DollarSign, User, FileText, Clock, Edit } from 'lucide-react';
import { LedgerEntry } from '../types/ledgerTypes';
import { CostCenter } from '../types/costCenterTypes';
import CostCenterSelector from '../cost-center/CostCenterSelector';

interface LedgerEntryPreviewProps {
  entry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'>;
  onConfirm: (entry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'>, costCenterId?: string) => void;
  onCancel: () => void;
  isVisible: boolean;
  title?: string;
  allowEdit?: boolean;
  requireCostCenter?: boolean;
  suggestedCostCenter?: string;
}

export const LedgerEntryPreview: React.FC<LedgerEntryPreviewProps> = ({
  entry,
  onConfirm,
  onCancel,
  isVisible,
  title = 'Confirm Ledger Entry',
  allowEdit = false,
  requireCostCenter = false,
  suggestedCostCenter
}) => {
  const [editableEntry, setEditableEntry] = useState<Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'>>(entry);
  const [selectedCostCenter, setSelectedCostCenter] = useState<string>(suggestedCostCenter || '');
  const [costCenterInfo, setCostCenterInfo] = useState<CostCenter | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'text-green-600 bg-green-50';
      case 'Pending':
        return 'text-yellow-600 bg-yellow-50';
      case 'Overdue':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid':
        return <CheckCircle className="w-4 h-4" />;
      case 'Pending':
        return <Clock className="w-4 h-4" />;
      case 'Overdue':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setEditableEntry(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleConfirm = () => {
    if (requireCostCenter && !selectedCostCenter) {
      alert('Please select a cost center');
      return;
    }
    
    onConfirm(editableEntry, selectedCostCenter || undefined);
  };

  const isDebitEntry = editableEntry.debit > 0;
  const netAmount = editableEntry.debit - editableEntry.credit;

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Eye className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            </div>
            <div className="flex items-center space-x-2">
              {allowEdit && (
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onCancel}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {/* Main Entry Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <label className="block text-sm font-medium text-gray-700">Entity</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editableEntry.entityName}
                      onChange={(e) => handleInputChange('entityName', e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  ) : (
                    <p className="text-lg font-medium text-gray-900">{editableEntry.entityName}</p>
                  )}
                  <p className="text-sm text-gray-500">{editableEntry.entityType}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editableEntry.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  ) : (
                    <p className="text-lg font-medium text-gray-900">{formatDate(editableEntry.date)}</p>
                  )}
                  {editableEntry.dueDate && (
                    <p className="text-sm text-gray-500">Due: {formatDate(editableEntry.dueDate)}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-gray-400" />
                <div>
                  <label className="block text-sm font-medium text-gray-700">Reference</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editableEntry.reference}
                      onChange={(e) => handleInputChange('reference', e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  ) : (
                    <p className="text-lg font-medium text-gray-900">{editableEntry.reference}</p>
                  )}
                  <p className="text-sm text-gray-500">{editableEntry.service}</p>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <DollarSign className="w-5 h-5 text-gray-400" />
                <div>
                  <label className="block text-sm font-medium text-gray-700">Amount</label>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-500">Debit</p>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editableEntry.debit}
                          onChange={(e) => handleInputChange('debit', parseFloat(e.target.value) || 0)}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                          step="0.01"
                        />
                      ) : (
                        <p className={`text-lg font-medium ${editableEntry.debit > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                          {formatCurrency(editableEntry.debit)}
                        </p>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500">Credit</p>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editableEntry.credit}
                          onChange={(e) => handleInputChange('credit', parseFloat(e.target.value) || 0)}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                          step="0.01"
                        />
                      ) : (
                        <p className={`text-lg font-medium ${editableEntry.credit > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                          {formatCurrency(editableEntry.credit)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 text-center">
                    <p className="text-sm text-gray-500">Net Amount</p>
                    <p className={`text-xl font-bold ${netAmount > 0 ? 'text-green-600' : netAmount < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                      {formatCurrency(Math.abs(netAmount))} {netAmount > 0 ? '(Receivable)' : netAmount < 0 ? '(Payable)' : '(Balanced)'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(editableEntry.status)}
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusColor(editableEntry.status)}`}>
                    {editableEntry.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            {isEditing ? (
              <textarea
                value={editableEntry.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            ) : (
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-gray-700">{editableEntry.description}</p>
              </div>
            )}
          </div>

          {/* Cost Center Selection */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cost Center {requireCostCenter && <span className="text-red-500">*</span>}
            </label>
            <CostCenterSelector
              value={selectedCostCenter}
              onChange={setSelectedCostCenter}
              onCostCenterChange={setCostCenterInfo}
              required={requireCostCenter}
              filterByService={editableEntry.service}
              showBudgetStatus={true}
            />
          </div>

          {/* Entry Analysis */}
          <div className="mt-6 bg-blue-50 p-4 rounded-md">
            <h4 className="font-medium text-blue-900 mb-2">Entry Analysis</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-blue-700 font-medium">Transaction Type</p>
                <p className="text-blue-600">{isDebitEntry ? 'Receivable' : 'Payable'}</p>
              </div>
              <div>
                <p className="text-blue-700 font-medium">Impact on Balance</p>
                <p className="text-blue-600">{netAmount > 0 ? '+' : ''}{formatCurrency(netAmount)}</p>
              </div>
              <div>
                <p className="text-blue-700 font-medium">Aging Category</p>
                <p className="text-blue-600">
                  {editableEntry.status === 'Paid' ? 'Closed' : 
                   editableEntry.status === 'Overdue' ? 'Overdue' : 'Current'}
                </p>
              </div>
            </div>
          </div>

          {/* Cost Center Info */}
          {costCenterInfo && (
            <div className="mt-4 bg-green-50 p-4 rounded-md">
              <h4 className="font-medium text-green-900 mb-2 flex items-center">
                <Building2 className="w-4 h-4 mr-2" />
                Cost Center Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-green-700 font-medium">Department</p>
                  <p className="text-green-600">{costCenterInfo.department}</p>
                </div>
                <div>
                  <p className="text-green-700 font-medium">Manager</p>
                  <p className="text-green-600">{costCenterInfo.manager}</p>
                </div>
                <div>
                  <p className="text-green-700 font-medium">Budget Utilization</p>
                  <p className="text-green-600">
                    {costCenterInfo.budgetLimit 
                      ? `${((costCenterInfo.currentSpent / costCenterInfo.budgetLimit) * 100).toFixed(1)}%` 
                      : 'No limit set'}
                  </p>
                </div>
                <div>
                  <p className="text-green-700 font-medium">Remaining Budget</p>
                  <p className="text-green-600">
                    {costCenterInfo.budgetLimit 
                      ? formatCurrency(costCenterInfo.budgetLimit - costCenterInfo.currentSpent)
                      : 'Unlimited'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              This entry will be permanently added to the ledger and cannot be deleted.
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={onCancel}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Confirm & Post</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LedgerEntryPreview; 