import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Calendar,
  FileText,
  Building,
  User,
  TrendingUp,
  Download,
  Eye,
  Filter,
  ChevronDown,
  ChevronUp,
  X,
  Plus,
  Zap
} from 'lucide-react';
import { ExpenseClaim, ExpenseStatus } from '../../human-resources/types/expenseClaimTypes';
import { expenseClaimService } from '../../human-resources/services/expenseClaimService';
import { ledgerService } from '../services/ledgerService';
import { costCenterService } from '../services/costCenterService';
import { LedgerEntry } from '../types/ledgerTypes';
import { CostCenter } from '../types/costCenterTypes';
import CostCenterFilter from '../cost-center/CostCenterFilter';

interface ExpenseLedgerIntegrationProps {
  onViewExpense: (claim: ExpenseClaim) => void;
  onViewLedgerEntry: (entry: LedgerEntry) => void;
  className?: string;
}

interface ExpenseIntegrationSummary {
  totalExpenses: number;
  totalAmount: number;
  postedToLedger: number;
  postedAmount: number;
  pendingPost: number;
  pendingAmount: number;
  lastSync: string;
  costCenterBreakdown: {
    costCenterId: string;
    costCenterName: string;
    count: number;
    amount: number;
    posted: number;
    pending: number;
  }[];
}

const ExpenseLedgerIntegration: React.FC<ExpenseLedgerIntegrationProps> = ({
  onViewExpense,
  onViewLedgerEntry,
  className = ''
}) => {
  const [expenses, setExpenses] = useState<ExpenseClaim[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [summary, setSummary] = useState<ExpenseIntegrationSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedCostCenters, setSelectedCostCenters] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<ExpenseStatus | 'all'>('all');
  const [showOnlyPending, setShowOnlyPending] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['summary']));

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (expenses.length > 0) {
      generateSummary();
    }
  }, [expenses, selectedCostCenters, statusFilter]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [expensesData, ledgerData, costCentersData] = await Promise.all([
        expenseClaimService.getAllClaims(),
        ledgerService.getAllEntries(),
        costCenterService.getAllCostCenters()
      ]);

      setExpenses(expensesData);
      setLedgerEntries(ledgerData);
      setCostCenters(costCentersData);
    } catch (error) {
      console.error('Error loading expense integration data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSummary = () => {
    let filteredExpenses = expenses;

    // Apply filters
    if (statusFilter !== 'all') {
      filteredExpenses = filteredExpenses.filter(expense => expense.status === statusFilter);
    }

    if (selectedCostCenters.length > 0) {
      filteredExpenses = filteredExpenses.filter(expense => 
        expense.costCenterId && selectedCostCenters.includes(expense.costCenterId)
      );
    }

    if (showOnlyPending) {
      filteredExpenses = filteredExpenses.filter(expense => !expense.financeProcessed);
    }

    const totalExpenses = filteredExpenses.length;
    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const postedExpenses = filteredExpenses.filter(expense => expense.financeProcessed);
    const postedAmount = postedExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const pendingExpenses = filteredExpenses.filter(expense => !expense.financeProcessed && expense.status === ExpenseStatus.APPROVED);
    const pendingAmount = pendingExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Cost center breakdown
    const costCenterMap = new Map<string, {
      costCenterId: string;
      costCenterName: string;
      count: number;
      amount: number;
      posted: number;
      pending: number;
    }>();

    filteredExpenses.forEach(expense => {
      if (expense.costCenterId) {
        const costCenter = costCenters.find(cc => cc.id === expense.costCenterId);
        const key = expense.costCenterId;
        
        if (!costCenterMap.has(key)) {
          costCenterMap.set(key, {
            costCenterId: expense.costCenterId,
            costCenterName: costCenter?.name || 'Unknown',
            count: 0,
            amount: 0,
            posted: 0,
            pending: 0
          });
        }

        const entry = costCenterMap.get(key)!;
        entry.count += 1;
        entry.amount += expense.amount;
        
        if (expense.financeProcessed) {
          entry.posted += 1;
        } else if (expense.status === ExpenseStatus.APPROVED) {
          entry.pending += 1;
        }
      }
    });

    const costCenterBreakdown = Array.from(costCenterMap.values())
      .sort((a, b) => b.amount - a.amount);

    setSummary({
      totalExpenses,
      totalAmount,
      postedToLedger: postedExpenses.length,
      postedAmount,
      pendingPost: pendingExpenses.length,
      pendingAmount,
      lastSync: new Date().toISOString(),
      costCenterBreakdown
    });
  };

  const handleSyncToLedger = async () => {
    if (!summary) return;

    setIsSyncing(true);
    try {
      const pendingExpenses = expenses.filter(expense => 
        !expense.financeProcessed && 
        expense.status === ExpenseStatus.APPROVED
      );

      let successCount = 0;
      let errorCount = 0;

      for (const expense of pendingExpenses) {
        try {
          // Create ledger entry
          const ledgerEntry: Omit<LedgerEntry, 'id'> = {
            date: expense.date,
            entityType: 'Supplier',
            entityName: expense.employeeName,
            entityId: expense.employeeId,
            reference: expense.id,
            service: expense.category,
            description: `Employee Expense: ${expense.description}`,
            debit: expense.amount,
            credit: 0,
            balance: expense.amount,
            status: 'Pending',
            costCenterId: expense.costCenterId,
            costCenterName: expense.costCenterName,
            paymentMethod: expense.paymentMethod,
            dueDate: expense.expectedReimbursementDate || expense.date,
            tags: [...expense.tags, 'employee-expense'],
            notes: `Business Purpose: ${expense.businessPurpose}`,
            excludeFromAging: true, // Expenses are excluded from aging
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          await ledgerService.createEntry(ledgerEntry);
          
          // Mark expense as processed
          await expenseClaimService.markAsPaid(expense.id, 'finance-system');
          
          successCount++;
        } catch (error) {
          console.error(`Error processing expense ${expense.id}:`, error);
          errorCount++;
        }
      }

      // Show notification
      if (successCount > 0) {
        alert(`Successfully posted ${successCount} expense${successCount !== 1 ? 's' : ''} to ledger.${
          errorCount > 0 ? ` ${errorCount} failed.` : ''
        }`);
      }

      // Reload data
      await loadData();
    } catch (error) {
      console.error('Error syncing to ledger:', error);
      alert('Error syncing expenses to ledger. Please try again.');
    } finally {
      setIsSyncing(false);
    }
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-SA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: ExpenseStatus, financeProcessed: boolean) => {
    if (financeProcessed) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Posted
        </span>
      );
    }

    switch (status) {
      case ExpenseStatus.APPROVED:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            Pending Post
          </span>
        );
      case ExpenseStatus.PAID:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Posted
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const filteredExpenses = expenses.filter(expense => {
    if (statusFilter !== 'all' && expense.status !== statusFilter) return false;
    if (selectedCostCenters.length > 0 && (!expense.costCenterId || !selectedCostCenters.includes(expense.costCenterId))) return false;
    if (showOnlyPending && expense.financeProcessed) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">
            Expense Ledger Integration
          </h3>
          <div className="flex items-center space-x-3">
            <button
              onClick={loadData}
              disabled={isLoading}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {summary && summary.pendingPost > 0 && (
              <button
                onClick={handleSyncToLedger}
                disabled={isSyncing}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                <Zap className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-pulse' : ''}`} />
                {isSyncing ? 'Syncing...' : `Sync ${summary.pendingPost} to Ledger`}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600">Total Expenses</p>
                  <p className="text-2xl font-bold text-blue-900">{summary.totalExpenses}</p>
                  <p className="text-sm text-blue-600">{formatCurrency(summary.totalAmount)}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600">Posted to Ledger</p>
                  <p className="text-2xl font-bold text-green-900">{summary.postedToLedger}</p>
                  <p className="text-sm text-green-600">{formatCurrency(summary.postedAmount)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-600">Pending Post</p>
                  <p className="text-2xl font-bold text-yellow-900">{summary.pendingPost}</p>
                  <p className="text-sm text-yellow-600">{formatCurrency(summary.pendingAmount)}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-yellow-500" />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Last Sync</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatDate(summary.lastSync)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(summary.lastSync).toLocaleTimeString()}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-gray-500" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status Filter
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ExpenseStatus | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Statuses</option>
              {Object.values(ExpenseStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cost Center
            </label>
            <CostCenterFilter
              selectedCostCenters={selectedCostCenters}
              onSelectionChange={setSelectedCostCenters}
              multiSelect={true}
              showBudgetInfo={true}
              placeholder="All cost centers"
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showOnlyPending}
                onChange={(e) => setShowOnlyPending(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">Show only pending</span>
            </label>
          </div>
        </div>
      </div>

      {/* Cost Center Breakdown */}
      {summary && summary.costCenterBreakdown.length > 0 && (
        <div className="px-6 py-4 border-b border-gray-200">
          <button
            onClick={() => toggleSection('costCenters')}
            className="flex items-center justify-between w-full text-left"
          >
            <h4 className="text-sm font-medium text-gray-900">
              Cost Center Breakdown
            </h4>
            {expandedSections.has('costCenters') ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </button>
          
          {expandedSections.has('costCenters') && (
            <div className="mt-4 space-y-2">
              {summary.costCenterBreakdown.map((breakdown) => (
                <div key={breakdown.costCenterId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Building className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{breakdown.costCenterName}</p>
                      <p className="text-sm text-gray-500">
                        {breakdown.count} expenses • {formatCurrency(breakdown.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-green-600">
                        {breakdown.posted} posted
                      </span>
                      {breakdown.pending > 0 && (
                        <span className="text-sm font-medium text-yellow-600">
                          {breakdown.pending} pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Expense List */}
      <div className="px-6 py-4">
        <button
          onClick={() => toggleSection('expenses')}
          className="flex items-center justify-between w-full text-left mb-4"
        >
          <h4 className="text-sm font-medium text-gray-900">
            Expense Claims ({filteredExpenses.length})
          </h4>
          {expandedSections.has('expenses') ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {expandedSections.has('expenses') && (
          <div className="space-y-3">
            {filteredExpenses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No expenses match your current filters.
              </div>
            ) : (
              filteredExpenses.map((expense) => (
                <div key={expense.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h5 className="font-medium text-gray-900">{expense.employeeName}</h5>
                          <span className="text-sm text-gray-500">•</span>
                          <span className="text-sm text-gray-500">{expense.category}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{expense.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(expense.date)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4" />
                            <span>{formatCurrency(expense.amount)}</span>
                          </div>
                          {expense.costCenterName && (
                            <div className="flex items-center space-x-1">
                              <Building className="w-4 h-4" />
                              <span>{expense.costCenterName}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(expense.status, expense.financeProcessed || false)}
                      <button
                        onClick={() => onViewExpense(expense)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseLedgerIntegration; 