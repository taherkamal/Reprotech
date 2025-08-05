import React, { useState, useEffect } from 'react';
import {
  Database,
  Search,
  Filter,
  Download,
  Eye,
  User,
  Clock,
  Edit,
  Plus,
  Trash2,
  Settings,
  FileText,
  Shield,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  Activity,
  RefreshCw
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'VIEW' | 'EXPORT' | 'LOGIN' | 'LOGOUT' | 'PERMISSION_CHANGE';
  entityType: 'customer' | 'contact' | 'address' | 'document' | 'portal' | 'financial' | 'contract' | 'interaction';
  entityId: string;
  fieldChanged?: string;
  oldValue?: string;
  newValue?: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  metadata?: {
    [key: string]: any;
  };
}

interface CustomerAuditLogProps {
  customerId: string;
}

const CustomerAuditLog: React.FC<CustomerAuditLogProps> = ({ customerId }) => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [entityFilter, setEntityFilter] = useState<string>('');
  const [userFilter, setUserFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>({ from: '', to: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchAuditLogs();
  }, [customerId]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      
      // Mock API call - in real app, this would fetch from backend
      const mockAuditLogs: AuditLogEntry[] = [
        {
          id: '1',
          timestamp: '2024-01-20T14:30:00Z',
          userId: 'admin1',
          userName: 'Admin User',
          userRole: 'Administrator',
          action: 'CREATE',
          entityType: 'customer',
          entityId: customerId,
          description: 'Customer record created',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            source: 'Web Interface',
            module: 'Customer Management'
          }
        },
        {
          id: '2',
          timestamp: '2024-01-20T14:35:00Z',
          userId: 'admin1',
          userName: 'Admin User',
          userRole: 'Administrator',
          action: 'UPDATE',
          entityType: 'customer',
          entityId: customerId,
          fieldChanged: 'primaryContactPerson',
          oldValue: 'John Doe',
          newValue: 'Jane Smith',
          description: 'Updated primary contact person',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            reason: 'Contact person changed',
            approvedBy: 'Manager'
          }
        },
        {
          id: '3',
          timestamp: '2024-01-20T15:20:00Z',
          userId: 'sales1',
          userName: 'Sales Rep',
          userRole: 'Sales',
          action: 'UPDATE',
          entityType: 'customer',
          entityId: customerId,
          fieldChanged: 'status',
          oldValue: 'PROSPECT',
          newValue: 'ACTIVE',
          description: 'Customer status changed from PROSPECT to ACTIVE',
          ipAddress: '192.168.1.105',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            reason: 'First contract signed',
            contractId: 'CONT-2024-001'
          }
        },
        {
          id: '4',
          timestamp: '2024-01-21T09:15:00Z',
          userId: 'finance1',
          userName: 'Finance Manager',
          userRole: 'Finance',
          action: 'CREATE',
          entityType: 'contract',
          entityId: 'CONT-2024-001',
          description: 'New contract created for customer',
          ipAddress: '192.168.1.110',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            contractValue: 25000,
            duration: '12 months',
            services: ['IVF', 'Embryo Transfer']
          }
        },
        {
          id: '5',
          timestamp: '2024-01-21T11:45:00Z',
          userId: 'customer1',
          userName: 'Customer User',
          userRole: 'Customer',
          action: 'LOGIN',
          entityType: 'portal',
          entityId: 'portal-access-001',
          description: 'Customer logged into portal',
          ipAddress: '203.0.113.1',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            sessionDuration: '30 minutes',
            pagesVisited: ['dashboard', 'services', 'invoices']
          }
        },
        {
          id: '6',
          timestamp: '2024-01-22T08:30:00Z',
          userId: 'admin1',
          userName: 'Admin User',
          userRole: 'Administrator',
          action: 'CREATE',
          entityType: 'document',
          entityId: 'DOC-2024-001',
          description: 'Service contract document uploaded',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            fileName: 'service_contract_2024.pdf',
            fileSize: '2.4MB',
            documentType: 'Contract'
          }
        },
        {
          id: '7',
          timestamp: '2024-01-22T10:15:00Z',
          userId: 'sales1',
          userName: 'Sales Rep',
          userRole: 'Sales',
          action: 'UPDATE',
          entityType: 'contact',
          entityId: 'CONTACT-001',
          fieldChanged: 'email',
          oldValue: 'old@example.com',
          newValue: 'new@example.com',
          description: 'Updated customer email address',
          ipAddress: '192.168.1.105',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            emailVerified: true,
            verificationMethod: 'Click confirmation'
          }
        },
        {
          id: '8',
          timestamp: '2024-01-23T13:20:00Z',
          userId: 'finance1',
          userName: 'Finance Manager',
          userRole: 'Finance',
          action: 'CREATE',
          entityType: 'financial',
          entityId: 'INV-2024-001',
          description: 'Invoice created for services',
          ipAddress: '192.168.1.110',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            invoiceAmount: 2500,
            services: ['IVF Treatment', 'Consultation'],
            dueDate: '2024-02-02'
          }
        },
        {
          id: '9',
          timestamp: '2024-01-23T16:45:00Z',
          userId: 'admin1',
          userName: 'Admin User',
          userRole: 'Administrator',
          action: 'UPDATE',
          entityType: 'customer',
          entityId: customerId,
          fieldChanged: 'category',
          oldValue: 'INDIVIDUAL',
          newValue: 'CORPORATE',
          description: 'Customer category updated',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            reason: 'Business registration provided',
            documentProvided: true
          }
        },
        {
          id: '10',
          timestamp: '2024-01-24T12:00:00Z',
          userId: 'sales1',
          userName: 'Sales Rep',
          userRole: 'Sales',
          action: 'VIEW',
          entityType: 'customer',
          entityId: customerId,
          description: 'Customer profile viewed',
          ipAddress: '192.168.1.105',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          metadata: {
            tabsViewed: ['overview', 'contacts', 'financial'],
            duration: '5 minutes'
          }
        }
      ];

      setAuditLogs(mockAuditLogs);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: AuditLogEntry['action']) => {
    switch (action) {
      case 'CREATE': return <Plus className="h-4 w-4" />;
      case 'UPDATE': return <Edit className="h-4 w-4" />;
      case 'DELETE': return <Trash2 className="h-4 w-4" />;
      case 'VIEW': return <Eye className="h-4 w-4" />;
      case 'EXPORT': return <Download className="h-4 w-4" />;
      case 'LOGIN': return <Shield className="h-4 w-4" />;
      case 'LOGOUT': return <Shield className="h-4 w-4" />;
      case 'PERMISSION_CHANGE': return <Settings className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getActionColor = (action: AuditLogEntry['action']) => {
    switch (action) {
      case 'CREATE': return 'bg-green-100 text-green-800';
      case 'UPDATE': return 'bg-blue-100 text-blue-800';
      case 'DELETE': return 'bg-red-100 text-red-800';
      case 'VIEW': return 'bg-gray-100 text-gray-800';
      case 'EXPORT': return 'bg-purple-100 text-purple-800';
      case 'LOGIN': return 'bg-indigo-100 text-indigo-800';
      case 'LOGOUT': return 'bg-orange-100 text-orange-800';
      case 'PERMISSION_CHANGE': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEntityIcon = (entityType: AuditLogEntry['entityType']) => {
    switch (entityType) {
      case 'customer': return <User className="h-4 w-4" />;
      case 'contact': return <User className="h-4 w-4" />;
      case 'address': return <User className="h-4 w-4" />;
      case 'document': return <FileText className="h-4 w-4" />;
      case 'portal': return <Shield className="h-4 w-4" />;
      case 'financial': return <DollarSign className="h-4 w-4" />;
      case 'contract': return <FileText className="h-4 w-4" />;
      case 'interaction': return <Activity className="h-4 w-4" />;
      default: return <Database className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString()
    };
  };

  const filteredLogs = auditLogs.filter(log => {
    // Search filter
    if (searchTerm && !log.description.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !log.userName.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !log.fieldChanged?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }

    // Action filter
    if (actionFilter && log.action !== actionFilter) return false;

    // Entity filter
    if (entityFilter && log.entityType !== entityFilter) return false;

    // User filter
    if (userFilter && !log.userName.toLowerCase().includes(userFilter.toLowerCase())) return false;

    // Date range filter
    if (dateRange.from && new Date(log.timestamp) < new Date(dateRange.from)) return false;
    if (dateRange.to && new Date(log.timestamp) > new Date(dateRange.to)) return false;

    return true;
  });

  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  const handleExport = () => {
    const csvHeaders = [
      'Timestamp',
      'User',
      'Role',
      'Action',
      'Entity Type',
      'Field Changed',
      'Old Value',
      'New Value',
      'Description',
      'IP Address'
    ];

    const csvData = filteredLogs.map(log => [
      log.timestamp,
      log.userName,
      log.userRole,
      log.action,
      log.entityType,
      log.fieldChanged || '',
      log.oldValue || '',
      log.newValue || '',
      log.description,
      log.ipAddress
    ]);

    const csvContent = [csvHeaders, ...csvData]
      .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${customerId}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <Database className="h-5 w-5 text-purple-600" />
            <span>Audit Log</span>
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            Complete audit trail of all customer record changes
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchAuditLogs()}
            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-1"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-1"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search audit logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-3 py-2 border rounded-lg transition-colors ${
                showFilters ? 'bg-purple-50 border-purple-200 text-purple-700' : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Filter className="h-4 w-4" />
              <span>Advanced Filters</span>
            </button>
          </div>
          <div className="text-sm text-gray-600">
            Showing {paginatedLogs.length} of {filteredLogs.length} entries
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="VIEW">View</option>
              <option value="EXPORT">Export</option>
              <option value="LOGIN">Login</option>
              <option value="LOGOUT">Logout</option>
            </select>

            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Entities</option>
              <option value="customer">Customer</option>
              <option value="contact">Contact</option>
              <option value="address">Address</option>
              <option value="document">Document</option>
              <option value="portal">Portal</option>
              <option value="financial">Financial</option>
              <option value="contract">Contract</option>
              <option value="interaction">Interaction</option>
            </select>

            <input
              type="text"
              placeholder="Filter by user..."
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />

            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="From date"
            />

            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="To date"
            />
          </div>
        )}
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading audit logs...</p>
          </div>
        ) : paginatedLogs.length === 0 ? (
          <div className="p-8 text-center">
            <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No audit logs found</h4>
            <p className="text-gray-600">
              {searchTerm || actionFilter || entityFilter || userFilter || dateRange.from || dateRange.to
                ? 'No audit logs match your current filters.'
                : 'No audit logs available for this customer.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Entity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Field Changed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Changes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedLogs.map((log) => {
                  const { date, time } = formatTimestamp(log.timestamp);
                  return (
                    <React.Fragment key={log.id}>
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{date}</div>
                            <div className="text-gray-500">{time}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-medium">{log.userName}</div>
                              <div className="text-gray-500">{log.userRole}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                            {getActionIcon(log.action)}
                            <span className="ml-1">{log.action}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center space-x-2">
                            {getEntityIcon(log.entityType)}
                            <span className="capitalize">{log.entityType}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {log.fieldChanged || '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {log.oldValue && log.newValue ? (
                            <div className="max-w-xs">
                              <div className="flex items-center space-x-2">
                                <span className="text-red-600 truncate">{log.oldValue}</span>
                                <ArrowRight className="h-3 w-3 text-gray-400" />
                                <span className="text-green-600 truncate">{log.newValue}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center space-x-2">
                            <span className="truncate max-w-xs">{log.description}</span>
                            {log.metadata && (
                              <button
                                onClick={() => setExpandedEntry(expandedEntry === log.id ? null : log.id)}
                                className="text-purple-600 hover:text-purple-800"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedEntry === log.id && log.metadata && (
                        <tr>
                          <td colSpan={7} className="px-6 py-4 bg-gray-50">
                            <div className="space-y-2">
                              <h4 className="font-medium text-gray-900">Additional Details</h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">IP Address:</span> {log.ipAddress}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">User Agent:</span> {log.userAgent.substring(0, 50)}...
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">Entity ID:</span> {log.entityId}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">User ID:</span> {log.userId}
                                  </p>
                                </div>
                              </div>
                              {log.metadata && (
                                <div>
                                  <p className="text-sm font-medium text-gray-900 mb-2">Metadata:</p>
                                  <div className="bg-white p-3 rounded border">
                                    <pre className="text-xs text-gray-700">
                                      {JSON.stringify(log.metadata, null, 2)}
                                    </pre>
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerAuditLog; 