import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/Select';
import { 
  FileText,
  Search,
  Filter,
  Download,
  Calendar,
  User,
  Activity,
  Archive,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  Edit,
  Plus,
  RotateCcw,
  Lock,
  Unlock,
  RefreshCw
} from 'lucide-react';

// Interfaces
interface AuditLogEntry {
  id: string;
  event_type: 'Created' | 'Modified' | 'Used' | 'Expired' | 'QC Failed' | 'QC Passed' | 'Discarded' | 'Archived';
  batch_id: string;
  media_name: string;
  user: string;
  timestamp: string;
  details: string;
  source_module: 'MediaPreparation' | 'UsageLog' | 'QualityControl' | 'Inventory' | 'ExpiryEngine';
  affected_volume?: number;
  previous_value?: string;
  new_value?: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
}

interface AuditFilters {
  event_type: string;
  batch_id: string;
  media_type: string;
  user: string;
  date_from: string;
  date_to: string;
  qc_status: string;
  severity: string;
  source_module: string;
}

const MediaAuditLog: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState<AuditFilters>({
    event_type: 'all',
    batch_id: '',
    media_type: 'all',
    user: 'all',
    date_from: '',
    date_to: '',
    qc_status: 'all',
    severity: 'all',
    source_module: 'all'
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLogs = filteredLogs.slice(startIndex, endIndex);

  // Load audit logs
  useEffect(() => {
    loadAuditLogs();
  }, []);

  // Apply filters
  useEffect(() => {
    applyFilters();
  }, [auditLogs, searchTerm, filters]);

  const loadAuditLogs = async () => {
    setIsLoading(true);
    try {
      // Mock audit log data - in real app, fetch from API
      const mockLogs: AuditLogEntry[] = [
        {
          id: 'LOG-001',
          event_type: 'Created',
          batch_id: 'MED-20250107-001',
          media_name: 'IVF Culture Medium Plus',
          user: 'Lab Tech 1',
          timestamp: '2025-01-07T08:30:00Z',
          details: 'New batch created with 1000mL volume. QC parameters set: pH 7.2-7.4, Osmolarity 290-310.',
          source_module: 'MediaPreparation',
          severity: 'Low'
        },
        {
          id: 'LOG-002',
          event_type: 'QC Passed',
          batch_id: 'MED-20250107-001',
          media_name: 'IVF Culture Medium Plus',
          user: 'QC Technician',
          timestamp: '2025-01-07T10:15:00Z',
          details: 'Quality control passed. pH: 7.3, Osmolarity: 295 mOsm/kg, Visual clarity: Clear, Sterility: Negative.',
          source_module: 'QualityControl',
          severity: 'Low'
        },
        {
          id: 'LOG-003',
          event_type: 'Used',
          batch_id: 'MED-20250107-001',
          media_name: 'IVF Culture Medium Plus',
          user: 'Dr. Smith',
          timestamp: '2025-01-07T14:30:00Z',
          details: 'Media used in IVF procedure IVF-123456. Volume consumed: 25mL. Remaining: 975mL.',
          source_module: 'UsageLog',
          affected_volume: 25,
          severity: 'Low'
        },
        {
          id: 'LOG-004',
          event_type: 'Used',
          batch_id: 'MED-20250107-001',
          media_name: 'IVF Culture Medium Plus',
          user: 'Dr. Johnson',
          timestamp: '2025-01-07T16:45:00Z',
          details: 'Media used in ICSI procedure ICSI-789012. Volume consumed: 30mL. Remaining: 945mL.',
          source_module: 'UsageLog',
          affected_volume: 30,
          severity: 'Low'
        },
        {
          id: 'LOG-005',
          event_type: 'QC Failed',
          batch_id: 'MED-20250105-007',
          media_name: 'SCNT Activation Medium',
          user: 'QC Technician',
          timestamp: '2025-01-05T11:30:00Z',
          details: 'Quality control failed. pH out of range: 6.8 (target: 7.2-7.4). Batch marked for disposal.',
          source_module: 'QualityControl',
          previous_value: 'QC Pending',
          new_value: 'QC Failed',
          severity: 'High'
        },
        {
          id: 'LOG-006',
          event_type: 'Discarded',
          batch_id: 'MED-20250105-007',
          media_name: 'SCNT Activation Medium',
          user: 'Lab Supervisor',
          timestamp: '2025-01-05T15:20:00Z',
          details: 'Failed QC batch properly discarded according to disposal protocols. Volume: 200mL.',
          source_module: 'MediaPreparation',
          affected_volume: 200,
          severity: 'Medium'
        },
        {
          id: 'LOG-007',
          event_type: 'Expired',
          batch_id: 'MED-20241220-001',
          media_name: 'Embryo Transfer Medium',
          user: 'System',
          timestamp: '2024-12-20T00:00:00Z',
          details: 'Batch automatically expired. Expiry date reached. Status changed from Active to Expired.',
          source_module: 'ExpiryEngine',
          previous_value: 'Active',
          new_value: 'Expired',
          severity: 'Medium'
        },
        {
          id: 'LOG-008',
          event_type: 'Modified',
          batch_id: 'MED-20250106-002',
          media_name: 'Embryo Transfer Medium',
          user: 'Lab Tech 2',
          timestamp: '2025-01-06T13:15:00Z',
          details: 'Storage location updated from Refrigerator A to Refrigerator B. Compartment: REF-B-R2-B1-P3.',
          source_module: 'MediaPreparation',
          previous_value: 'REF-A-R1-B2-P5',
          new_value: 'REF-B-R2-B1-P3',
          severity: 'Low'
        },
        {
          id: 'LOG-009',
          event_type: 'Created',
          batch_id: 'MED-20250106-002',
          media_name: 'Embryo Transfer Medium',
          user: 'Senior Technician',
          timestamp: '2025-01-06T09:00:00Z',
          details: 'New batch created with 500mL volume. Enhanced formula with improved osmolarity buffer.',
          source_module: 'MediaPreparation',
          severity: 'Low'
        },
        {
          id: 'LOG-010',
          event_type: 'Used',
          batch_id: 'MED-20250106-002',
          media_name: 'Embryo Transfer Medium',
          user: 'Dr. Williams',
          timestamp: '2025-01-06T15:30:00Z',
          details: 'Media used in Embryo Transfer procedure ET-345678. Volume consumed: 15mL. Remaining: 485mL.',
          source_module: 'UsageLog',
          affected_volume: 15,
          severity: 'Low'
        },
        {
          id: 'LOG-011',
          event_type: 'Archived',
          batch_id: 'MED-20241201-015',
          media_name: 'IVF Culture Medium',
          user: 'System',
          timestamp: '2025-01-01T00:00:00Z',
          details: 'Batch archived after 1 year retention period. All associated usage logs maintained.',
          source_module: 'ExpiryEngine',
          severity: 'Low'
        },
        {
          id: 'LOG-012',
          event_type: 'Used',
          batch_id: 'MED-20250104-004',
          media_name: 'SCNT Activation Medium',
          user: 'Research Tech',
          timestamp: '2025-01-05T10:30:00Z',
          details: 'Media used in SCNT procedure SCNT-456789. Volume consumed: 20mL. Remaining: 180mL.',
          source_module: 'UsageLog',
          affected_volume: 20,
          severity: 'Low'
        }
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setAuditLogs(mockLogs);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...auditLogs];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.batch_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.media_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Event type filter
    if (filters.event_type !== 'all') {
      filtered = filtered.filter(log => log.event_type === filters.event_type);
    }

    // User filter
    if (filters.user !== 'all') {
      filtered = filtered.filter(log => log.user === filters.user);
    }

    // Severity filter
    if (filters.severity !== 'all') {
      filtered = filtered.filter(log => log.severity === filters.severity);
    }

    // Source module filter
    if (filters.source_module !== 'all') {
      filtered = filtered.filter(log => log.source_module === filters.source_module);
    }

    // Date range filter
    if (filters.date_from) {
      filtered = filtered.filter(log => new Date(log.timestamp) >= new Date(filters.date_from));
    }
    if (filters.date_to) {
      filtered = filtered.filter(log => new Date(log.timestamp) <= new Date(filters.date_to + 'T23:59:59'));
    }

    // Batch ID filter
    if (filters.batch_id) {
      filtered = filtered.filter(log => 
        log.batch_id.toLowerCase().includes(filters.batch_id.toLowerCase())
      );
    }

    setFilteredLogs(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'Created': return <Plus className="h-4 w-4 text-green-600" />;
      case 'Modified': return <Edit className="h-4 w-4 text-blue-600" />;
      case 'Used': return <Activity className="h-4 w-4 text-purple-600" />;
      case 'QC Passed': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'QC Failed': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'Expired': return <Clock className="h-4 w-4 text-orange-600" />;
      case 'Discarded': return <Trash2 className="h-4 w-4 text-red-600" />;
      case 'Archived': return <Archive className="h-4 w-4 text-gray-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleClearFilters = () => {
    setFilters({
      event_type: 'all',
      batch_id: '',
      media_type: 'all',
      user: 'all',
      date_from: '',
      date_to: '',
      qc_status: 'all',
      severity: 'all',
      source_module: 'all'
    });
    setSearchTerm('');
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    // TODO: Implement actual export functionality
    console.log(`Exporting ${filteredLogs.length} records as ${format.toUpperCase()}`);
    alert(`Export as ${format.toUpperCase()} functionality would be implemented here`);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
      relative: getRelativeTime(date)
    };
  };

  const getRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const getUniqueUsers = () => {
    const users = [...new Set(auditLogs.map(log => log.user))];
    return users.sort();
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FileText className="h-8 w-8 mr-3 text-blue-600" />
            Media Audit Log
          </h1>
          <p className="text-gray-600 mt-2">
            Complete audit trail for media batches, usage, QC, and inventory changes
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Step 6: Complete
          </Badge>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport('pdf')}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters & Search
            </div>
            <Button variant="outline" size="sm" onClick={handleClearFilters}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Batch ID, user, details..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Event Type */}
            <div className="space-y-2">
              <Label>Event Type</Label>
              <Select value={filters.event_type} onValueChange={(value) => setFilters(prev => ({ ...prev, event_type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="Created">Created</SelectItem>
                  <SelectItem value="Modified">Modified</SelectItem>
                  <SelectItem value="Used">Used</SelectItem>
                  <SelectItem value="QC Passed">QC Passed</SelectItem>
                  <SelectItem value="QC Failed">QC Failed</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                  <SelectItem value="Discarded">Discarded</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* User */}
            <div className="space-y-2">
              <Label>User</Label>
              <Select value={filters.user} onValueChange={(value) => setFilters(prev => ({ ...prev, user: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {getUniqueUsers().map(user => (
                    <SelectItem key={user} value={user}>{user}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Severity */}
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select value={filters.severity} onValueChange={(value) => setFilters(prev => ({ ...prev, severity: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date From */}
            <div className="space-y-2">
              <Label>Date From</Label>
              <Input
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters(prev => ({ ...prev, date_from: e.target.value }))}
              />
            </div>

            {/* Date To */}
            <div className="space-y-2">
              <Label>Date To</Label>
              <Input
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters(prev => ({ ...prev, date_to: e.target.value }))}
              />
            </div>

            {/* Batch ID */}
            <div className="space-y-2">
              <Label>Batch ID</Label>
              <Input
                placeholder="MED-20250107-001"
                value={filters.batch_id}
                onChange={(e) => setFilters(prev => ({ ...prev, batch_id: e.target.value }))}
              />
            </div>

            {/* Source Module */}
            <div className="space-y-2">
              <Label>Source Module</Label>
              <Select value={filters.source_module} onValueChange={(value) => setFilters(prev => ({ ...prev, source_module: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modules</SelectItem>
                  <SelectItem value="MediaPreparation">Media Preparation</SelectItem>
                  <SelectItem value="UsageLog">Usage Log</SelectItem>
                  <SelectItem value="QualityControl">Quality Control</SelectItem>
                  <SelectItem value="Inventory">Inventory</SelectItem>
                  <SelectItem value="ExpiryEngine">Expiry Engine</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {startIndex + 1} to {Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} audit entries
          {filteredLogs.length !== auditLogs.length && ` (filtered from ${auditLogs.length} total)`}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Audit Log Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left p-4">Event</th>
                  <th className="text-left p-4">Batch ID</th>
                  <th className="text-left p-4">Media Name</th>
                  <th className="text-left p-4">User</th>
                  <th className="text-left p-4">Timestamp</th>
                  <th className="text-left p-4">Severity</th>
                  <th className="text-left p-4">Source</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentLogs.map((log) => {
                  const timestamp = formatTimestamp(log.timestamp);
                  return (
                    <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          {getEventIcon(log.event_type)}
                          <span className="font-medium">{log.event_type}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-blue-600">{log.batch_id}</span>
                      </td>
                      <td className="p-4 max-w-xs truncate">
                        {log.media_name}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3 text-gray-400" />
                          <span>{log.user}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <div className="font-medium">{timestamp.date}</div>
                          <div className="text-xs text-gray-500">{timestamp.time}</div>
                          <div className="text-xs text-gray-400">{timestamp.relative}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={getSeverityBadge(log.severity)}>
                          {log.severity}
                        </Badge>
                      </td>
                      <td className="p-4 text-xs text-gray-600">
                        {log.source_module}
                      </td>
                      <td className="p-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedEntry(log);
                            setShowDetails(true);
                          }}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Details Modal */}
      {showDetails && selectedEntry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getEventIcon(selectedEntry.event_type)}
                  <span>Audit Entry Details</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDetails(false)}
                >
                  ✕
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Event Type</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    {getEventIcon(selectedEntry.event_type)}
                    <span className="font-medium">{selectedEntry.event_type}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Severity</Label>
                  <div className="mt-1">
                    <Badge variant="outline" className={getSeverityBadge(selectedEntry.severity)}>
                      {selectedEntry.severity}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Batch ID</Label>
                  <div className="font-mono text-blue-600 mt-1">{selectedEntry.batch_id}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Media Name</Label>
                  <div className="mt-1">{selectedEntry.media_name}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">User</Label>
                  <div className="flex items-center space-x-1 mt-1">
                    <User className="h-4 w-4 text-gray-400" />
                    <span>{selectedEntry.user}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Source Module</Label>
                  <div className="mt-1">{selectedEntry.source_module}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Timestamp</Label>
                  <div className="mt-1">
                    <div>{formatTimestamp(selectedEntry.timestamp).date}</div>
                    <div className="text-sm text-gray-500">{formatTimestamp(selectedEntry.timestamp).time}</div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Entry ID</Label>
                  <div className="font-mono text-xs text-gray-600 mt-1">{selectedEntry.id}</div>
                </div>
              </div>

              {selectedEntry.affected_volume && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">Affected Volume</Label>
                  <div className="mt-1">{selectedEntry.affected_volume} mL</div>
                </div>
              )}

              {(selectedEntry.previous_value || selectedEntry.new_value) && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedEntry.previous_value && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Previous Value</Label>
                      <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded text-sm">
                        {selectedEntry.previous_value}
                      </div>
                    </div>
                  )}
                  {selectedEntry.new_value && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">New Value</Label>
                      <div className="mt-1 p-2 bg-green-50 border border-green-200 rounded text-sm">
                        {selectedEntry.new_value}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <Label className="text-sm font-medium text-gray-600">Details</Label>
                <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded text-sm">
                  {selectedEntry.details}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* No Results */}
      {filteredLogs.length === 0 && !isLoading && (
        <Card>
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No audit entries found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters or search terms
            </p>
            <Button variant="outline" onClick={handleClearFilters}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* System Info */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <Lock className="h-6 w-6 text-blue-600" />
            <div>
              <div className="font-medium text-blue-800">Audit Trail Security</div>
              <div className="text-sm text-blue-700">
                All entries are immutable and tamper-proof. Export access restricted to administrators.
                Retention period: 7 years for compliance.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MediaAuditLog; 