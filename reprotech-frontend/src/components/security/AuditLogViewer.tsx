// Audit Log Viewer Component for Security Monitoring
import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Filter, 
  Download, 
  Search, 
  Calendar, 
  User, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Clock,
  Eye,
  Edit,
  Trash2,
  Upload,
  Settings,
  ChevronDown,
  ChevronUp,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  AuditLogEntry, 
  GenomicModule, 
  UserRole 
} from '../../shared/types/rbac';
import { useAuditLogger, useUserPermission } from '../../hooks/useUserPermission';

interface AuditLogViewerProps {
  className?: string;
  maxHeight?: string;
  showFilters?: boolean;
  autoRefresh?: boolean;
}

interface LogFilters {
  module?: GenomicModule;
  action?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  success?: boolean;
}

const AuditLogViewer: React.FC<AuditLogViewerProps> = ({
  className = '',
  maxHeight = '600px',
  showFilters = true,
  autoRefresh = false
}) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLogEntry[]>([]);
  const [filters, setFilters] = useState<LogFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  
  const { getAuditLogs } = useAuditLogger();
  const { isAdmin, checkPermission } = useUserPermission('system_administration');

  useEffect(() => {
    loadAuditLogs();
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        loadAuditLogs();
      }, 30000); // Refresh every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  useEffect(() => {
    applyFilters();
  }, [logs, filters, searchTerm]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const auditLogs = getAuditLogs(filters.module, filters.userId, 1000);
      setLogs(auditLogs);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = logs;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.details && JSON.stringify(log.details).toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply module filter
    if (filters.module) {
      filtered = filtered.filter(log => log.module === filters.module);
    }

    // Apply action filter
    if (filters.action) {
      filtered = filtered.filter(log => log.action.includes(filters.action));
    }

    // Apply user filter
    if (filters.userId) {
      filtered = filtered.filter(log => log.userId === filters.userId);
    }

    // Apply date range filter
    if (filters.startDate) {
      filtered = filtered.filter(log => new Date(log.timestamp) >= filters.startDate!);
    }

    if (filters.endDate) {
      filtered = filtered.filter(log => new Date(log.timestamp) <= filters.endDate!);
    }

    // Apply success filter
    if (filters.success !== undefined) {
      filtered = filtered.filter(log => log.details?.success === filters.success);
    }

    setFilteredLogs(filtered);
    setCurrentPage(1);
  };

  const handleFilterChange = (key: keyof LogFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
  };

  const exportLogs = () => {
    const exportData = filteredLogs.map(log => ({
      timestamp: log.timestamp,
      user: log.userName,
      action: log.action,
      module: log.module,
      resource: log.resourceId,
      success: log.details?.success,
      error: log.details?.error,
      ip_address: log.ipAddress
    }));

    const csv = [
      Object.keys(exportData[0]).join(','),
      ...exportData.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getActionIcon = (action: string) => {
    if (action.includes('VIEW') || action.includes('ACCESS')) return <Eye className="w-4 h-4" />;
    if (action.includes('EDIT') || action.includes('UPDATE')) return <Edit className="w-4 h-4" />;
    if (action.includes('DELETE')) return <Trash2 className="w-4 h-4" />;
    if (action.includes('UPLOAD')) return <Upload className="w-4 h-4" />;
    if (action.includes('DOWNLOAD') || action.includes('EXPORT')) return <Download className="w-4 h-4" />;
    return <Settings className="w-4 h-4" />;
  };

  const getActionColor = (action: string, success?: boolean) => {
    if (success === false) return 'text-red-500';
    if (action.includes('VIEW') || action.includes('ACCESS')) return 'text-blue-500';
    if (action.includes('EDIT') || action.includes('UPDATE')) return 'text-green-500';
    if (action.includes('DELETE')) return 'text-red-500';
    if (action.includes('UPLOAD')) return 'text-orange-500';
    if (action.includes('DOWNLOAD') || action.includes('EXPORT')) return 'text-purple-500';
    return 'text-gray-500';
  };

  const getStatusIcon = (success?: boolean) => {
    if (success === true) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (success === false) return <XCircle className="w-4 h-4 text-red-500" />;
    return <Info className="w-4 h-4 text-blue-500" />;
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleString();
  };

  const toggleLogExpansion = (logId: string) => {
    setExpandedLog(expandedLog === logId ? null : logId);
  };

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLogs = filteredLogs.slice(startIndex, endIndex);

  if (!checkPermission('view').allowed) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-600">You don't have permission to view audit logs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-gray-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Audit Logs</h3>
              <p className="text-sm text-gray-600">
                Security monitoring and access tracking
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadAuditLogs}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportLogs}
              disabled={filteredLogs.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={filters.module || ''}
              onChange={(e) => handleFilterChange('module', e.target.value || undefined)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Modules</option>
              <option value="gwas_analysis">GWAS Analysis</option>
              <option value="snp_panel_builder">SNP Panel Builder</option>
              <option value="kinship_analysis">Kinship Analysis</option>
              <option value="parent_finder">Parent Finder</option>
              <option value="quality_control">Quality Control</option>
              <option value="genomic_prediction">Genomic Prediction</option>
              <option value="system_administration">System Admin</option>
            </select>

            <select
              value={filters.action || ''}
              onChange={(e) => handleFilterChange('action', e.target.value || undefined)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Actions</option>
              <option value="VIEW">View</option>
              <option value="EDIT">Edit</option>
              <option value="DELETE">Delete</option>
              <option value="UPLOAD">Upload</option>
              <option value="DOWNLOAD">Download</option>
              <option value="ACCESS">Access</option>
            </select>

            <select
              value={filters.success === undefined ? '' : filters.success ? 'true' : 'false'}
              onChange={(e) => handleFilterChange('success', e.target.value === '' ? undefined : e.target.value === 'true')}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="true">Success</option>
              <option value="false">Failed</option>
            </select>

            <input
              type="date"
              value={filters.startDate ? filters.startDate.toISOString().split('T')[0] : ''}
              onChange={(e) => handleFilterChange('startDate', e.target.value ? new Date(e.target.value) : undefined)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Clear</span>
            </Button>
          </div>
        </div>
      )}

      {/* Log Entries */}
      <div style={{ maxHeight }} className="overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading audit logs...</span>
          </div>
        ) : currentLogs.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Audit Logs</h3>
            <p className="text-gray-600">No logs match your current filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {currentLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={getActionColor(log.action, log.details?.success)}>
                      {getActionIcon(log.action)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{log.action}</span>
                        <span className="text-sm text-gray-500">by {log.userName}</span>
                        {getStatusIcon(log.details?.success)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {log.module.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        {log.resourceId && ` • ${log.resourceId}`}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-gray-500">
                      <Clock className="w-4 h-4 inline mr-1" />
                      {formatTimestamp(log.timestamp)}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleLogExpansion(log.id)}
                    >
                      {expandedLog === log.id ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {expandedLog === log.id && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">User ID:</span>
                        <span className="ml-2 text-gray-600">{log.userId}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">IP Address:</span>
                        <span className="ml-2 text-gray-600">{log.ipAddress || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Resource Type:</span>
                        <span className="ml-2 text-gray-600">{log.resourceType || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">User Agent:</span>
                        <span className="ml-2 text-gray-600 truncate">{log.userAgent || 'N/A'}</span>
                      </div>
                    </div>
                    
                    {log.details && (
                      <div className="mt-4">
                        <span className="font-medium text-gray-700">Details:</span>
                        <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} entries
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogViewer; 