import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Eye,
  Check,
  X,
  Calendar,
  DollarSign,
  FileText,
  User,
  Building,
  Tag,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Edit,
  Trash2,
  Download,
  RefreshCw
} from 'lucide-react';
import {
  ExpenseClaim,
  ExpenseClaimFilter,
  ExpenseClaimSortField,
  ExpenseStatus,
  ExpenseCategory,
  ExpensePriority
} from '../types/expenseClaimTypes';
import { expenseClaimService } from '../services/expenseClaimService';
import { costCenterService } from '../../finance/services/costCenterService';
import { CostCenter } from '../../finance/types/costCenterTypes';

interface ExpenseClaimTableProps {
  onViewClaim: (claim: ExpenseClaim) => void;
  onEditClaim: (claim: ExpenseClaim) => void;
  onDeleteClaim: (claimId: string) => void;
  refreshTrigger?: number;
}

const ExpenseClaimTable: React.FC<ExpenseClaimTableProps> = ({
  onViewClaim,
  onEditClaim,
  onDeleteClaim,
  refreshTrigger
}) => {
  const [claims, setClaims] = useState<ExpenseClaim[]>([]);
  const [filteredClaims, setFilteredClaims] = useState<ExpenseClaim[]>([]);
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<ExpenseClaimFilter>({
    sortBy: ExpenseClaimSortField.SUBMITTED_DATE,
    sortOrder: 'desc'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedClaims, setSelectedClaims] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  useEffect(() => {
    applyFilters();
  }, [claims, filter]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [claimsData, costCentersData] = await Promise.all([
        expenseClaimService.getAllClaims(),
        costCenterService.getAllCostCenters()
      ]);
      setClaims(claimsData);
      setCostCenters(costCentersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = async () => {
    try {
      const filtered = await expenseClaimService.getFilteredClaims(filter);
      setFilteredClaims(filtered);
    } catch (error) {
      console.error('Error applying filters:', error);
      setFilteredClaims(claims);
    }
  };

  const handleFilterChange = (key: keyof ExpenseClaimFilter, value: any) => {
    setFilter(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSort = (field: ExpenseClaimSortField) => {
    const newOrder = filter.sortBy === field && filter.sortOrder === 'asc' ? 'desc' : 'asc';
    setFilter(prev => ({
      ...prev,
      sortBy: field,
      sortOrder: newOrder
    }));
  };

  const handleSelectClaim = (claimId: string) => {
    const newSelected = new Set(selectedClaims);
    if (newSelected.has(claimId)) {
      newSelected.delete(claimId);
    } else {
      newSelected.add(claimId);
    }
    setSelectedClaims(newSelected);
    setShowBulkActions(newSelected.size > 0);
  };

  const handleSelectAll = () => {
    if (selectedClaims.size === filteredClaims.length) {
      setSelectedClaims(new Set());
      setShowBulkActions(false);
    } else {
      setSelectedClaims(new Set(filteredClaims.map(claim => claim.id)));
      setShowBulkActions(true);
    }
  };

  const handleApproveClaim = async (claimId: string) => {
    try {
      const success = await expenseClaimService.approveClaim(claimId, 'current-user', 'Approved via table action');
      if (success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error approving claim:', error);
    }
  };

  const handleRejectClaim = async (claimId: string) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      try {
        const success = await expenseClaimService.rejectClaim(claimId, 'current-user', reason);
        if (success) {
          await loadData();
        }
      } catch (error) {
        console.error('Error rejecting claim:', error);
      }
    }
  };

  const handleBulkApprove = async () => {
    if (confirm(`Approve ${selectedClaims.size} selected claims?`)) {
      const approvals = Array.from(selectedClaims).map(claimId =>
        expenseClaimService.approveClaim(claimId, 'current-user', 'Bulk approval')
      );
      await Promise.all(approvals);
      setSelectedClaims(new Set());
      setShowBulkActions(false);
      await loadData();
    }
  };

  const handleBulkReject = async () => {
    const reason = prompt('Please provide a reason for bulk rejection:');
    if (reason) {
      const rejections = Array.from(selectedClaims).map(claimId =>
        expenseClaimService.rejectClaim(claimId, 'current-user', reason)
      );
      await Promise.all(rejections);
      setSelectedClaims(new Set());
      setShowBulkActions(false);
      await loadData();
    }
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

  const getStatusIcon = (status: ExpenseStatus) => {
    switch (status) {
      case ExpenseStatus.SUBMITTED:
        return <Clock className="w-4 h-4 text-blue-500" />;
      case ExpenseStatus.APPROVED:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case ExpenseStatus.REJECTED:
        return <XCircle className="w-4 h-4 text-red-500" />;
      case ExpenseStatus.PAID:
        return <DollarSign className="w-4 h-4 text-green-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: ExpenseStatus) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case ExpenseStatus.SUBMITTED:
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case ExpenseStatus.APPROVED:
        return `${baseClasses} bg-green-100 text-green-800`;
      case ExpenseStatus.REJECTED:
        return `${baseClasses} bg-red-100 text-red-800`;
      case ExpenseStatus.PAID:
        return `${baseClasses} bg-green-100 text-green-800`;
      case ExpenseStatus.UNDER_REVIEW:
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getPriorityBadge = (priority: ExpensePriority) => {
    const baseClasses = "inline-flex items-center px-2 py-1 rounded text-xs font-medium";
    switch (priority) {
      case ExpensePriority.URGENT:
        return `${baseClasses} bg-red-100 text-red-800`;
      case ExpensePriority.HIGH:
        return `${baseClasses} bg-orange-100 text-orange-800`;
      case ExpensePriority.NORMAL:
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case ExpensePriority.LOW:
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getSortIcon = (field: ExpenseClaimSortField) => {
    if (filter.sortBy !== field) {
      return <ChevronDown className="w-4 h-4 text-gray-400" />;
    }
    return filter.sortOrder === 'asc' 
      ? <ChevronUp className="w-4 h-4 text-blue-500" />
      : <ChevronDown className="w-4 h-4 text-blue-500" />;
  };

  const canApprove = (claim: ExpenseClaim) => {
    return claim.status === ExpenseStatus.SUBMITTED || claim.status === ExpenseStatus.UNDER_REVIEW;
  };

  const canReject = (claim: ExpenseClaim) => {
    return claim.status === ExpenseStatus.SUBMITTED || claim.status === ExpenseStatus.UNDER_REVIEW;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Expense Claims</h3>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </button>
            <button
              onClick={loadData}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search claims..."
                  value={filter.searchTerm || ''}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={filter.status?.[0] || ''}
                onChange={(e) => handleFilterChange('status', e.target.value ? [e.target.value as ExpenseStatus] : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                {Object.values(ExpenseStatus).map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={filter.category?.[0] || ''}
                onChange={(e) => handleFilterChange('category', e.target.value ? [e.target.value as ExpenseCategory] : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Categories</option>
                {Object.values(ExpenseCategory).map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date From
              </label>
              <input
                type="date"
                value={filter.dateFrom || ''}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date To
              </label>
              <input
                type="date"
                value={filter.dateTo || ''}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Cost Center Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cost Center
              </label>
              <select
                value={filter.costCenterId || ''}
                onChange={(e) => handleFilterChange('costCenterId', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Cost Centers</option>
                {costCenters.map(center => (
                  <option key={center.id} value={center.id}>
                    {center.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Actions */}
      {showBulkActions && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">
              {selectedClaims.size} claim{selectedClaims.size !== 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBulkApprove}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded text-white bg-green-600 hover:bg-green-700"
              >
                <Check className="w-4 h-4 mr-1" />
                Approve
              </button>
              <button
                onClick={handleBulkReject}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded text-white bg-red-600 hover:bg-red-700"
              >
                <X className="w-4 h-4 mr-1" />
                Reject
              </button>
              <button
                onClick={() => {
                  setSelectedClaims(new Set());
                  setShowBulkActions(false);
                }}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedClaims.size === filteredClaims.length && filteredClaims.length > 0}
                  onChange={handleSelectAll}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.SUBMITTED_DATE)}
              >
                <div className="flex items-center space-x-1">
                  <span>Submitted</span>
                  {getSortIcon(ExpenseClaimSortField.SUBMITTED_DATE)}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.EMPLOYEE)}
              >
                <div className="flex items-center space-x-1">
                  <span>Employee</span>
                  {getSortIcon(ExpenseClaimSortField.EMPLOYEE)}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.CATEGORY)}
              >
                <div className="flex items-center space-x-1">
                  <span>Category</span>
                  {getSortIcon(ExpenseClaimSortField.CATEGORY)}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.AMOUNT)}
              >
                <div className="flex items-center space-x-1">
                  <span>Amount</span>
                  {getSortIcon(ExpenseClaimSortField.AMOUNT)}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.DATE)}
              >
                <div className="flex items-center space-x-1">
                  <span>Date</span>
                  {getSortIcon(ExpenseClaimSortField.DATE)}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.STATUS)}
              >
                <div className="flex items-center space-x-1">
                  <span>Status</span>
                  {getSortIcon(ExpenseClaimSortField.STATUS)}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort(ExpenseClaimSortField.PRIORITY)}
              >
                <div className="flex items-center space-x-1">
                  <span>Priority</span>
                  {getSortIcon(ExpenseClaimSortField.PRIORITY)}
                </div>
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredClaims.map((claim) => (
              <tr key={claim.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedClaims.has(claim.id)}
                    onChange={() => handleSelectClaim(claim.id)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(claim.submittedDate)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-8 w-8">
                      <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-600" />
                      </div>
                    </div>
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">
                        {claim.employeeName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {claim.department}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Tag className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">{claim.category}</span>
                  </div>
                  {claim.subcategory && (
                    <div className="text-xs text-gray-500 ml-6">
                      {claim.subcategory}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {formatCurrency(claim.amount)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(claim.date)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getStatusIcon(claim.status)}
                    <span className={`ml-2 ${getStatusBadge(claim.status)}`}>
                      {claim.status}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getPriorityBadge(claim.priority)}>
                    {claim.priority}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => onViewClaim(claim)}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    
                    {canApprove(claim) && (
                      <button
                        onClick={() => handleApproveClaim(claim.id)}
                        className="text-green-600 hover:text-green-900"
                        title="Approve"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    
                    {canReject(claim) && (
                      <button
                        onClick={() => handleRejectClaim(claim.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    
                    {claim.status === ExpenseStatus.DRAFT && (
                      <button
                        onClick={() => onEditClaim(claim)}
                        className="text-gray-600 hover:text-gray-900"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                    
                    <div className="relative">
                      <button
                        className="text-gray-600 hover:text-gray-900"
                        title="More Actions"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredClaims.length === 0 && (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No expense claims</h3>
          <p className="mt-1 text-sm text-gray-500">
            {filter.searchTerm || filter.status || filter.category
              ? 'No claims match your current filters.'
              : 'No expense claims have been submitted yet.'}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            Showing {filteredClaims.length} of {claims.length} claims
          </div>
          <div>
            Total Amount: {formatCurrency(filteredClaims.reduce((sum, claim) => sum + claim.amount, 0))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseClaimTable; 