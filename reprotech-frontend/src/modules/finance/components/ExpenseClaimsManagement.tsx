import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Plus, 
  Eye, 
  Edit, 
  Trash2,
  Download,
  Upload,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Users,
  DollarSign,
  Calendar,
  Search,
  Filter,
  FileText,
  Camera
} from 'lucide-react';

// Types
interface ExpenseClaim {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  claimNumber: string;
  title: string;
  description: string;
  totalAmount: number;
  currency: string;
  submissionDate: string;
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'PAID';
  approver?: string;
  approvalDate?: string;
  paymentDate?: string;
  expenseItems: ExpenseItem[];
  attachments: ExpenseAttachment[];
  comments: ExpenseComment[];
}

interface ExpenseItem {
  id: string;
  category: string;
  description: string;
  date: string;
  amount: number;
  vatAmount?: number;
  receiptRequired: boolean;
  hasReceipt: boolean;
  merchantName?: string;
  purposeOfExpense: string;
}

interface ExpenseAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate: string;
  description?: string;
}

interface ExpenseComment {
  id: string;
  authorId: string;
  authorName: string;
  comment: string;
  timestamp: string;
  type: 'COMMENT' | 'APPROVAL' | 'REJECTION' | 'REQUEST_INFO';
}

const ExpenseClaimsManagement: React.FC = () => {
  const [expenseClaims, setExpenseClaims] = useState<ExpenseClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState<ExpenseClaim | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [activeView, setActiveView] = useState<'overview' | 'pending' | 'approved' | 'analytics'>('overview');

  // Mock data - in real implementation, this would come from API
  useEffect(() => {
    const mockData: ExpenseClaim[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Ahmed',
        department: 'Clinical',
        claimNumber: 'EXP-2025-001',
        title: 'Medical Conference Travel',
        description: 'Attendance at International Veterinary Conference in Dubai',
        totalAmount: 4250.00,
        currency: 'SAR',
        submissionDate: '2025-01-08',
        status: 'UNDER_REVIEW',
        expenseItems: [
          {
            id: 'item1',
            category: 'Travel',
            description: 'Flight tickets to Dubai',
            date: '2025-01-05',
            amount: 2100.00,
            receiptRequired: true,
            hasReceipt: true,
            merchantName: 'Saudia Airlines',
            purposeOfExpense: 'Conference attendance'
          },
          {
            id: 'item2',
            category: 'Accommodation',
            description: 'Hotel accommodation (3 nights)',
            date: '2025-01-05',
            amount: 1800.00,
            receiptRequired: true,
            hasReceipt: true,
            merchantName: 'Jumeirah Hotel',
            purposeOfExpense: 'Conference accommodation'
          },
          {
            id: 'item3',
            category: 'Meals',
            description: 'Meals during conference',
            date: '2025-01-06',
            amount: 350.00,
            receiptRequired: false,
            hasReceipt: false,
            purposeOfExpense: 'Per diem allowance'
          }
        ],
        attachments: [
          {
            id: 'att1',
            fileName: 'flight_receipt.pdf',
            fileType: 'application/pdf',
            fileSize: 245760,
            uploadDate: '2025-01-08'
          },
          {
            id: 'att2',
            fileName: 'hotel_receipt.jpg',
            fileType: 'image/jpeg',
            fileSize: 1048576,
            uploadDate: '2025-01-08'
          }
        ],
        comments: [
          {
            id: 'comm1',
            authorId: 'MGR001',
            authorName: 'Ahmed Al-Mahmoud',
            comment: 'Please provide justification for meal expenses exceeding per diem rate.',
            timestamp: '2025-01-09T10:30:00',
            type: 'REQUEST_INFO'
          }
        ]
      },
      {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Dr. Mohammed Hassan',
        department: 'Laboratory',
        claimNumber: 'EXP-2025-002',
        title: 'Equipment Repair',
        description: 'Emergency repair of centrifuge equipment',
        totalAmount: 1850.00,
        currency: 'SAR',
        submissionDate: '2025-01-07',
        status: 'APPROVED',
        approver: 'Finance Manager',
        approvalDate: '2025-01-08',
        expenseItems: [
          {
            id: 'item3',
            category: 'Equipment',
            description: 'Centrifuge repair parts and labor',
            date: '2025-01-06',
            amount: 1850.00,
            vatAmount: 277.50,
            receiptRequired: true,
            hasReceipt: true,
            merchantName: 'Lab Equipment Services',
            purposeOfExpense: 'Critical equipment repair'
          }
        ],
        attachments: [
          {
            id: 'att3',
            fileName: 'repair_invoice.pdf',
            fileType: 'application/pdf',
            fileSize: 312450,
            uploadDate: '2025-01-07'
          }
        ],
        comments: [
          {
            id: 'comm2',
            authorId: 'MGR001',
            authorName: 'Ahmed Al-Mahmoud',
            comment: 'Approved for emergency equipment repair. Critical for operations.',
            timestamp: '2025-01-08T14:15:00',
            type: 'APPROVAL'
          }
        ]
      }
    ];
    
    setExpenseClaims(mockData);
    setLoading(false);
  }, []);

  const getStatusColor = (status: ExpenseClaim['status']) => {
    switch (status) {
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      case 'SUBMITTED': return 'bg-blue-100 text-blue-800';
      case 'UNDER_REVIEW': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'PAID': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: ExpenseClaim['status']) => {
    switch (status) {
      case 'DRAFT': return <Edit className="w-4 h-4" />;
      case 'SUBMITTED': return <Upload className="w-4 h-4" />;
      case 'UNDER_REVIEW': return <Clock className="w-4 h-4" />;
      case 'APPROVED': return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED': return <XCircle className="w-4 h-4" />;
      case 'PAID': return <DollarSign className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const filteredClaims = expenseClaims.filter(claim => {
    const matchesSearch = claim.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || claim.status === statusFilter;
    const matchesDepartment = departmentFilter === 'ALL' || claim.department === departmentFilter;
    
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleViewClaim = (claim: ExpenseClaim) => {
    setSelectedClaim(claim);
    setShowDetailModal(true);
  };

  const handleCreateClaim = () => {
    setShowCreateModal(true);
  };

  const handleApproveClaim = (claimId: string) => {
    setExpenseClaims(prev => 
      prev.map(claim => 
        claim.id === claimId 
          ? { ...claim, status: 'APPROVED', approver: 'Current User', approvalDate: new Date().toISOString().split('T')[0] }
          : claim
      )
    );
  };

  const handleRejectClaim = (claimId: string) => {
    setExpenseClaims(prev => 
      prev.map(claim => 
        claim.id === claimId 
          ? { ...claim, status: 'REJECTED' }
          : claim
      )
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading expense claims...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Receipt className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Expense Claims Management</h1>
            <p className="text-gray-600">Manage employee expense claims, approvals, and reimbursements</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCreateClaim}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>New Claim</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Claims</p>
              <p className="text-2xl font-bold text-gray-900">{expenseClaims.length}</p>
            </div>
            <Receipt className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600">
                {expenseClaims.filter(c => c.status === 'UNDER_REVIEW').length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {expenseClaims.filter(c => c.status === 'APPROVED').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(expenseClaims.reduce((sum, claim) => sum + claim.totalAmount, 0))}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search claims..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="PAID">Paid</option>
          </select>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">All Departments</option>
            <option value="Clinical">Clinical</option>
            <option value="Laboratory">Laboratory</option>
            <option value="Administration">Administration</option>
            <option value="Research">Research</option>
          </select>
          <button className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <Filter className="w-4 h-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Claim Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submission Date
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClaims.map((claim) => (
                <tr key={claim.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{claim.claimNumber}</div>
                      <div className="text-sm text-gray-500">{claim.title}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <Users className="h-4 w-4 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{claim.employeeName}</div>
                        <div className="text-sm text-gray-500">{claim.department}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatCurrency(claim.totalAmount)}</div>
                    <div className="text-sm text-gray-500">{claim.expenseItems.length} item(s)</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(claim.status)}`}>
                      {getStatusIcon(claim.status)}
                      <span className="ml-1">{claim.status.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(claim.submissionDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleViewClaim(claim)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {claim.status === 'UNDER_REVIEW' && (
                        <>
                          <button
                            onClick={() => handleApproveClaim(claim.id)}
                            className="text-green-600 hover:text-green-800"
                            title="Approve"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRejectClaim(claim.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Reject"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button className="text-gray-600 hover:text-gray-800" title="Download">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedClaim && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Expense Claim Details - {selectedClaim.claimNumber}
              </h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {/* Claim Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Claim Information</h4>
                    <div className="space-y-2 text-sm">
                      <div><span className="text-gray-600">Employee:</span> {selectedClaim.employeeName}</div>
                      <div><span className="text-gray-600">Department:</span> {selectedClaim.department}</div>
                      <div><span className="text-gray-600">Title:</span> {selectedClaim.title}</div>
                      <div><span className="text-gray-600">Description:</span> {selectedClaim.description}</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Status & Amounts</h4>
                    <div className="space-y-2 text-sm">
                      <div><span className="text-gray-600">Status:</span> 
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedClaim.status)}`}>
                          {selectedClaim.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div><span className="text-gray-600">Total Amount:</span> {formatCurrency(selectedClaim.totalAmount)}</div>
                      <div><span className="text-gray-600">Submission Date:</span> {new Date(selectedClaim.submissionDate).toLocaleDateString()}</div>
                      {selectedClaim.approvalDate && (
                        <div><span className="text-gray-600">Approval Date:</span> {new Date(selectedClaim.approvalDate).toLocaleDateString()}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expense Items */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Expense Items</h4>
                  <div className="space-y-3">
                    {selectedClaim.expenseItems.map((item) => (
                      <div key={item.id} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="font-medium">{item.category}</span>
                              <span className="text-sm text-gray-500">• {new Date(item.date).toLocaleDateString()}</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{item.description}</p>
                            <p className="text-xs text-gray-500">Purpose: {item.purposeOfExpense}</p>
                            {item.merchantName && (
                              <p className="text-xs text-gray-500">Merchant: {item.merchantName}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{formatCurrency(item.amount)}</div>
                            {item.vatAmount && (
                              <div className="text-sm text-gray-500">VAT: {formatCurrency(item.vatAmount)}</div>
                            )}
                            <div className="flex items-center mt-1">
                              {item.hasReceipt ? (
                                <span className="text-xs text-green-600">✓ Receipt attached</span>
                              ) : item.receiptRequired ? (
                                <span className="text-xs text-red-600">⚠ Receipt required</span>
                              ) : (
                                <span className="text-xs text-gray-500">No receipt required</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Attachments */}
                {selectedClaim.attachments.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Attachments</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedClaim.attachments.map((attachment) => (
                        <div key={attachment.id} className="flex items-center p-3 border rounded-lg">
                          <FileText className="w-8 h-8 text-blue-600 mr-3" />
                          <div className="flex-1">
                            <div className="font-medium text-sm">{attachment.fileName}</div>
                            <div className="text-xs text-gray-500">
                              {(attachment.fileSize / 1024).toFixed(1)} KB • {new Date(attachment.uploadDate).toLocaleDateString()}
                            </div>
                          </div>
                          <button className="text-blue-600 hover:text-blue-800">
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments */}
                {selectedClaim.comments.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Comments & History</h4>
                    <div className="space-y-3">
                      {selectedClaim.comments.map((comment) => (
                        <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-sm">{comment.authorName}</div>
                            <div className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</div>
                          </div>
                          <p className="text-sm text-gray-600">{comment.comment}</p>
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${
                            comment.type === 'APPROVAL' ? 'bg-green-100 text-green-800' :
                            comment.type === 'REJECTION' ? 'bg-red-100 text-red-800' :
                            comment.type === 'REQUEST_INFO' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {comment.type.replace('_', ' ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                {selectedClaim.status === 'UNDER_REVIEW' && (
                  <>
                    <button
                      onClick={() => {
                        handleRejectClaim(selectedClaim.id);
                        setShowDetailModal(false);
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Reject Claim
                    </button>
                    <button
                      onClick={() => {
                        handleApproveClaim(selectedClaim.id);
                        setShowDetailModal(false);
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Approve Claim
                    </button>
                  </>
                )}
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal Placeholder */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Create New Expense Claim</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="text-center py-8">
                <Receipt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Expense Claim Form</h3>
                <p className="text-gray-600 mb-4">Create new expense claim form would be implemented here</p>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseClaimsManagement; 