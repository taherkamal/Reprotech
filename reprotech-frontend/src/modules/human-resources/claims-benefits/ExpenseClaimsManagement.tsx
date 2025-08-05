import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  Receipt,
  FileText,
  TrendingUp,
  Building,
  User,
  Calendar,
  Tag,
  RefreshCw,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import {
  ExpenseClaim,
  ExpenseClaimFormData,
  ExpenseClaimSummary,
  ExpenseStatus,
  ExpenseCategory,
  ExpensePriority
} from '../types/expenseClaimTypes';
import { expenseClaimService } from '../services/expenseClaimService';
import ExpenseClaimForm from './ExpenseClaimForm';
import ExpenseClaimTable from './ExpenseClaimTable';

const ExpenseClaimsManagement: React.FC = () => {
  const [expenses, setExpenses] = useState<ExpenseClaim[]>([]);
  const [summary, setSummary] = useState<ExpenseClaimSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'dashboard' | 'claims' | 'form'>('dashboard');
  const [selectedClaim, setSelectedClaim] = useState<ExpenseClaim | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [claimsData, summaryData] = await Promise.all([
        expenseClaimService.getAllClaims(),
        expenseClaimService.getClaimsSummary()
      ]);
      setExpenses(claimsData);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error loading expense claims data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitClaim = async (formData: ExpenseClaimFormData) => {
    try {
      const response = await expenseClaimService.submitClaim(formData, 'current-user');
      if (response.success) {
        setIsFormVisible(false);
        setRefreshTrigger(prev => prev + 1);
        alert('Expense claim submitted successfully!');
      } else {
        alert('Error submitting expense claim: ' + response.message);
      }
    } catch (error) {
      console.error('Error submitting expense claim:', error);
      alert('Error submitting expense claim. Please try again.');
    }
  };

  const handleViewClaim = (claim: ExpenseClaim) => {
    setSelectedClaim(claim);
    // For now, just show alert - could open a modal
    alert(`Viewing claim: ${claim.id} - ${claim.description}`);
  };

  const handleEditClaim = (claim: ExpenseClaim) => {
    setSelectedClaim(claim);
    setIsFormVisible(true);
  };

  const handleDeleteClaim = async (claimId: string) => {
    if (confirm('Are you sure you want to delete this expense claim?')) {
      try {
        // Note: In a real implementation, you'd have a delete method
        alert('Delete functionality would be implemented here');
      } catch (error) {
        console.error('Error deleting expense claim:', error);
        alert('Error deleting expense claim. Please try again.');
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(amount);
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
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const renderDashboard = () => (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Expense Claims Dashboard</h2>
          <p className="text-gray-600">Manage employee expense reimbursements with cost center tracking</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveView('claims')}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Eye className="w-4 h-4 mr-2" />
            View All Claims
          </button>
          <button
            onClick={() => setIsFormVisible(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Submit New Claim
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Claims</p>
                <p className="text-3xl font-bold text-gray-900">{summary.totalClaims}</p>
                <p className="text-sm text-gray-500">{formatCurrency(summary.totalAmount)}</p>
              </div>
              <Receipt className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Approval</p>
                <p className="text-3xl font-bold text-yellow-600">{summary.pendingApproval}</p>
                <p className="text-sm text-gray-500">{formatCurrency(summary.pendingApprovalAmount)}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-3xl font-bold text-green-600">{summary.approved}</p>
                <p className="text-sm text-gray-500">{formatCurrency(summary.approvedAmount)}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Processing Time</p>
                <p className="text-3xl font-bold text-blue-600">{summary.avgProcessingTime.toFixed(1)}</p>
                <p className="text-sm text-gray-500">days</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </div>
        </div>
      )}

      {/* Recent Claims */}
      <div className="bg-white rounded-lg shadow border">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Recent Claims</h3>
            <button
              onClick={() => setActiveView('claims')}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              View all
            </button>
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="max-h-96 overflow-y-auto">
            {expenses.slice(0, 5).map((claim) => (
              <div key={claim.id} className="px-6 py-4 border-b border-gray-100 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{claim.employeeName}</h4>
                      <p className="text-sm text-gray-600">{claim.description}</p>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(claim.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Tag className="w-4 h-4" />
                          <span>{claim.category}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(claim.amount)}</p>
                    <span className={getStatusBadge(claim.status)}>
                      {claim.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center space-x-3 mb-4">
            <Plus className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-medium text-gray-900">Submit New Claim</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Submit a new expense claim for reimbursement with automatic cost center assignment.
          </p>
          <button
            onClick={() => setIsFormVisible(true)}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create Claim
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-medium text-gray-900">View Reports</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Generate expense reports by category, department, or cost center for analysis.
          </p>
          <button
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
            onClick={() => alert('Report generation would be implemented here')}
          >
            Generate Reports
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center space-x-3 mb-4">
            <Download className="w-6 h-6 text-purple-600" />
            <h3 className="text-lg font-medium text-gray-900">Export Data</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Export expense data to Excel or CSV for external analysis and reporting.
          </p>
          <button
            className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
            onClick={() => alert('Export functionality would be implemented here')}
          >
            Export Data
          </button>
        </div>
      </div>
    </div>
  );

  const renderClaimsTable = () => (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">All Expense Claims</h2>
          <p className="text-gray-600">Manage and track all employee expense claims</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveView('dashboard')}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Dashboard
          </button>
          <button
            onClick={() => setIsFormVisible(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Claim
          </button>
        </div>
      </div>

      <ExpenseClaimTable
        onViewClaim={handleViewClaim}
        onEditClaim={handleEditClaim}
        onDeleteClaim={handleDeleteClaim}
        refreshTrigger={refreshTrigger}
      />
    </div>
  );

  const renderForm = () => (
    <div className="p-6">
      <ExpenseClaimForm
        onSubmit={handleSubmitClaim}
        onCancel={() => setIsFormVisible(false)}
        initialData={selectedClaim ? {
          category: selectedClaim.category,
          amount: selectedClaim.amount,
          date: selectedClaim.date,
          description: selectedClaim.description,
          businessPurpose: selectedClaim.businessPurpose,
          location: selectedClaim.location,
          projectCode: selectedClaim.projectCode,
          clientCode: selectedClaim.clientCode,
          taxDeductible: selectedClaim.taxDeductible,
          currencyCode: selectedClaim.currencyCode,
          costCenterId: selectedClaim.costCenterId,
          priority: selectedClaim.priority,
          paymentMethod: selectedClaim.paymentMethod,
          notes: selectedClaim.notes,
          tags: selectedClaim.tags,
          attachments: []
        } : undefined}
      />
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          <button
            onClick={() => setActiveView('dashboard')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeView === 'dashboard'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>Dashboard</span>
            </div>
          </button>
          <button
            onClick={() => setActiveView('claims')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeView === 'claims'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>All Claims</span>
            </div>
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white">
        {isFormVisible ? renderForm() : activeView === 'dashboard' ? renderDashboard() : renderClaimsTable()}
      </div>
    </div>
  );
};

export default ExpenseClaimsManagement; 