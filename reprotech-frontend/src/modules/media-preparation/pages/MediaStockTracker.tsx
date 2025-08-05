import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/Select';
import { 
  Archive, 
  Save, 
  RotateCcw, 
  FileText, 
  Calendar,
  User,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Package,
  Calculator,
  AlertCircle,
  Check,
  X,
  Timer,
  Beaker,
  Scale,
  TestTube,
  Microscope,
  PrinterIcon,
  Download,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  MapPin,
  Thermometer,
  BarChart3,
  Zap,
  Eye,
  Edit3,
  Calendar as CalendarIcon,
  TrendingDown,
  ExternalLink
} from 'lucide-react';

// Interfaces for Stock Tracking System
interface BatchStockRecord {
  batch_id: string;
  media_name: string;
  prepared_by: string;
  preparation_date: string;
  expiry_date: string;
  initial_volume: number;
  remaining_volume: number;
  storage_location: string;
  compartment_id?: string;
  status: 'Approved' | 'In Use' | 'Used Up' | 'Expired' | 'Discarded';
  discard_reason?: string;
  qc_status: 'Passed' | 'Failed' | 'Pending';
  usage_count: number;
  last_used?: string;
  notes?: string;
}

interface UsageLog {
  use_id: string;
  batch_id: string;
  volume_used: number;
  used_by: string;
  use_date: string;
  purpose: string;
  notes?: string;
  procedure_type?: 'IVF' | 'ICSI' | 'Research' | 'Testing' | 'QC' | 'Other';
}

interface StorageCompartment {
  compartment_id: string;
  location: string;
  rack?: string;
  box?: string;
  position?: string;
  temperature: string;
  capacity: number;
  occupied_slots: number;
  is_available: boolean;
}

const MediaStockTracker: React.FC = () => {
  const [stockRecords, setStockRecords] = useState<BatchStockRecord[]>([]);
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>([]);
  const [storageCompartments, setStorageCompartments] = useState<StorageCompartment[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<BatchStockRecord | null>(null);
  const [showUsageForm, setShowUsageForm] = useState(false);
  const [showStorageSelector, setShowStorageSelector] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterLocation, setFilterLocation] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Usage form state
  const [usageForm, setUsageForm] = useState({
    volume_used: 0,
    used_by: 'Current User',
    purpose: '',
    procedure_type: 'Other' as 'IVF' | 'ICSI' | 'Research' | 'Testing' | 'QC' | 'Other',
    notes: ''
  });

  // Load mock data
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    // Mock batch stock records
    const mockBatches: BatchStockRecord[] = [
      {
        batch_id: 'MED-20250107-001',
        media_name: 'IVF Culture Medium Plus',
        prepared_by: 'Lab Tech 1',
        preparation_date: '2025-01-07',
        expiry_date: '2025-02-06',
        initial_volume: 1000,
        remaining_volume: 750,
        storage_location: 'Refrigerator A (+4°C)',
        compartment_id: 'REF-A-R1-B2-P5',
        status: 'In Use',
        qc_status: 'Passed',
        usage_count: 3,
        last_used: '2025-01-07T14:30:00Z'
      },
      {
        batch_id: 'MED-20250106-002',
        media_name: 'Embryo Transfer Medium',
        prepared_by: 'Senior Technician',
        preparation_date: '2025-01-06',
        expiry_date: '2025-01-20',
        initial_volume: 500,
        remaining_volume: 50,
        storage_location: 'Refrigerator B (+4°C)',
        compartment_id: 'REF-B-R2-B1-P3',
        status: 'In Use',
        qc_status: 'Passed',
        usage_count: 8,
        last_used: '2025-01-07T09:15:00Z'
      },
      {
        batch_id: 'MED-20250105-003',
        media_name: 'ICSI Medium Enhanced',
        prepared_by: 'Lab Tech 2',
        preparation_date: '2025-01-05',
        expiry_date: '2025-01-19',
        initial_volume: 800,
        remaining_volume: 0,
        storage_location: 'Refrigerator A (+4°C)',
        status: 'Used Up',
        qc_status: 'Passed',
        usage_count: 12,
        last_used: '2025-01-07T11:45:00Z'
      },
      {
        batch_id: 'MED-20241220-004',
        media_name: 'Research Buffer',
        prepared_by: 'Research Tech',
        preparation_date: '2024-12-20',
        expiry_date: '2024-12-27',
        initial_volume: 200,
        remaining_volume: 180,
        storage_location: 'Room Temperature',
        status: 'Expired',
        qc_status: 'Passed',
        usage_count: 1,
        last_used: '2024-12-21T16:20:00Z'
      }
    ];

    // Mock usage logs
    const mockUsage: UsageLog[] = [
      {
        use_id: 'USE-001',
        batch_id: 'MED-20250107-001',
        volume_used: 100,
        used_by: 'Dr. Smith',
        use_date: '2025-01-07T14:30:00Z',
        purpose: 'IVF procedure for Patient #12345',
        procedure_type: 'IVF'
      },
      {
        use_id: 'USE-002',
        batch_id: 'MED-20250107-001',
        volume_used: 75,
        used_by: 'Lab Tech 3',
        use_date: '2025-01-07T10:15:00Z',
        purpose: 'Oocyte culture setup',
        procedure_type: 'IVF'
      },
      {
        use_id: 'USE-003',
        batch_id: 'MED-20250106-002',
        volume_used: 50,
        used_by: 'Dr. Johnson',
        use_date: '2025-01-07T09:15:00Z',
        purpose: 'Embryo transfer procedure',
        procedure_type: 'Other'
      }
    ];

    // Mock storage compartments
    const mockStorage: StorageCompartment[] = [
      {
        compartment_id: 'REF-A-R1-B2-P5',
        location: 'Refrigerator A (+4°C)',
        rack: 'Rack 1',
        box: 'Box 2',
        position: 'Position 5',
        temperature: '+4°C',
        capacity: 20,
        occupied_slots: 3,
        is_available: true
      },
      {
        compartment_id: 'REF-B-R2-B1-P3',
        location: 'Refrigerator B (+4°C)',
        rack: 'Rack 2',
        box: 'Box 1',
        position: 'Position 3',
        temperature: '+4°C',
        capacity: 15,
        occupied_slots: 8,
        is_available: true
      }
    ];

    setStockRecords(mockBatches);
    setUsageLogs(mockUsage);
    setStorageCompartments(mockStorage);
  };

  // Calculate remaining volume based on usage logs
  const calculateRemainingVolume = (batchId: string, initialVolume: number): number => {
    const totalUsed = usageLogs
      .filter(log => log.batch_id === batchId)
      .reduce((sum, log) => sum + log.volume_used, 0);
    return Math.max(0, initialVolume - totalUsed);
  };

  // Update stock record remaining volumes
  useEffect(() => {
    setStockRecords(prev => 
      prev.map(batch => ({
        ...batch,
        remaining_volume: calculateRemainingVolume(batch.batch_id, batch.initial_volume),
        status: calculateStatus(batch, calculateRemainingVolume(batch.batch_id, batch.initial_volume))
      }))
    );
  }, [usageLogs]);

  // Calculate batch status
  const calculateStatus = (batch: BatchStockRecord, remainingVolume: number): BatchStockRecord['status'] => {
    const today = new Date();
    const expiryDate = new Date(batch.expiry_date);
    
    if (today > expiryDate) return 'Expired';
    if (remainingVolume === 0) return 'Used Up';
    if (remainingVolume < batch.initial_volume) return 'In Use';
    return 'Approved';
  };

  // Handle usage logging
  const handleLogUsage = () => {
    if (!selectedBatch || usageForm.volume_used <= 0) return;

    const newUsage: UsageLog = {
      use_id: `USE-${Date.now()}`,
      batch_id: selectedBatch.batch_id,
      volume_used: usageForm.volume_used,
      used_by: usageForm.used_by,
      use_date: new Date().toISOString(),
      purpose: usageForm.purpose,
      procedure_type: usageForm.procedure_type,
      notes: usageForm.notes || undefined
    };

    setUsageLogs(prev => [...prev, newUsage]);
    
    // Reset form
    setUsageForm({
      volume_used: 0,
      used_by: 'Current User',
      purpose: '',
      procedure_type: 'Other',
      notes: ''
    });
    
    setShowUsageForm(false);
    setSelectedBatch(null);
  };

  // Filter and search records
  const filteredRecords = stockRecords.filter(batch => {
    const matchesStatus = filterStatus === 'all' || batch.status === filterStatus;
    const matchesLocation = filterLocation === 'all' || batch.storage_location === filterLocation;
    const matchesSearch = searchTerm === '' || 
      batch.batch_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.media_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.prepared_by.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesLocation && matchesSearch;
  });

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'In Use':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Used Up':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Expired':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Discarded':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get volume warning
  const getVolumeWarning = (remaining: number, initial: number) => {
    const percentage = (remaining / initial) * 100;
    if (remaining === 0) return { color: 'text-gray-500', icon: '🔄', message: 'Used Up' };
    if (percentage < 10) return { color: 'text-red-600', icon: '⚠️', message: 'Critical Low' };
    if (percentage < 25) return { color: 'text-orange-600', icon: '⚠️', message: 'Low Stock' };
    return { color: 'text-green-600', icon: '✅', message: 'Good' };
  };

  // Check if expired
  const isExpired = (expiryDate: string) => {
    return new Date() > new Date(expiryDate);
  };

  // Get days until expiry
  const getDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Archive className="h-8 w-8 mr-3 text-blue-600" />
            Media Stock Tracker
          </h1>
          <p className="text-gray-600 mt-2">Monitor media batch inventory, consumption, and storage locations</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {filteredRecords.length} Batches
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Step 4: Stock Tracking
          </Badge>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Active Batches</p>
                <p className="text-2xl font-bold text-green-800">
                  {stockRecords.filter(b => ['Approved', 'In Use'].includes(b.status)).length}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Low Stock</p>
                <p className="text-2xl font-bold text-orange-800">
                  {stockRecords.filter(b => (b.remaining_volume / b.initial_volume) < 0.25 && b.remaining_volume > 0).length}
                </p>
              </div>
              <TrendingDown className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">Expired</p>
                <p className="text-2xl font-bold text-red-800">
                  {stockRecords.filter(b => isExpired(b.expiry_date)).length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Volume</p>
                <p className="text-2xl font-bold text-blue-800">
                  {stockRecords.reduce((sum, b) => sum + b.remaining_volume, 0).toFixed(0)} mL
                </p>
              </div>
              <Beaker className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search Batches</Label>
              <Input
                id="search"
                placeholder="Batch ID, media name, or technician..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status-filter">Filter by Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger id="status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="In Use">In Use</SelectItem>
                  <SelectItem value="Used Up">Used Up</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                  <SelectItem value="Discarded">Discarded</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-filter">Filter by Location</Label>
              <Select value={filterLocation} onValueChange={setFilterLocation}>
                <SelectTrigger id="location-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="Refrigerator A (+4°C)">Refrigerator A (+4°C)</SelectItem>
                  <SelectItem value="Refrigerator B (+4°C)">Refrigerator B (+4°C)</SelectItem>
                  <SelectItem value="Freezer (-20°C)">Freezer (-20°C)</SelectItem>
                  <SelectItem value="Room Temperature">Room Temperature</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Export Options</Label>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" className="flex items-center space-x-1">
                  <Download className="h-4 w-4" />
                  <span>CSV</span>
                </Button>
                <Button variant="outline" size="sm" className="flex items-center space-x-1">
                  <PrinterIcon className="h-4 w-4" />
                  <span>Print</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stock Records Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="h-5 w-5 mr-2" />
            Media Batch Stock Records
          </CardTitle>
          <CardDescription>
            Real-time tracking of all prepared media batches with consumption monitoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3">Batch ID</th>
                  <th className="text-left p-3">Media Name</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Volume</th>
                  <th className="text-left p-3">Expiry</th>
                  <th className="text-left p-3">Storage</th>
                  <th className="text-left p-3">Usage</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((batch) => {
                  const volumeWarning = getVolumeWarning(batch.remaining_volume, batch.initial_volume);
                  const daysUntilExpiry = getDaysUntilExpiry(batch.expiry_date);
                  const volumePercentage = (batch.remaining_volume / batch.initial_volume) * 100;
                  
                  return (
                    <tr key={batch.batch_id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3">
                        <div className="font-medium text-blue-600">{batch.batch_id}</div>
                        <div className="text-xs text-gray-500">by {batch.prepared_by}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium">{batch.media_name}</div>
                        <div className="text-xs text-gray-500">
                          Prepared: {new Date(batch.preparation_date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className={getStatusColor(batch.status)}>
                          {batch.status}
                        </Badge>
                        {batch.qc_status === 'Failed' && (
                          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 ml-1">
                            QC Failed
                          </Badge>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center space-x-2">
                          <div>
                            <div className={`font-medium ${volumeWarning.color}`}>
                              {volumeWarning.icon} {batch.remaining_volume} / {batch.initial_volume} mL
                            </div>
                            <div className="text-xs text-gray-500">
                              {volumePercentage.toFixed(1)}% remaining
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className={`h-2 rounded-full ${
                              volumePercentage > 25 ? 'bg-green-500' : 
                              volumePercentage > 10 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.max(2, volumePercentage)}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className={`font-medium ${isExpired(batch.expiry_date) ? 'text-red-600' : daysUntilExpiry < 7 ? 'text-orange-600' : 'text-green-600'}`}>
                          {new Date(batch.expiry_date).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {isExpired(batch.expiry_date) ? 
                            `Expired ${Math.abs(daysUntilExpiry)} days ago` : 
                            `${daysUntilExpiry} days left`
                          }
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1">
                          <Thermometer className="h-4 w-4 text-blue-500" />
                          <span className="text-sm">{batch.storage_location}</span>
                        </div>
                        {batch.compartment_id && (
                          <div className="text-xs text-gray-500 flex items-center space-x-1">
                            <MapPin className="h-3 w-3" />
                            <span>{batch.compartment_id}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="text-sm font-medium">{batch.usage_count} uses</div>
                        {batch.last_used && (
                          <div className="text-xs text-gray-500">
                            Last: {new Date(batch.last_used).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedBatch(batch);
                              setShowUsageForm(true);
                            }}
                            disabled={batch.remaining_volume === 0 || isExpired(batch.expiry_date)}
                            className="flex items-center space-x-1"
                          >
                            <Zap className="h-3 w-3" />
                            <span>Use</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center space-x-1"
                          >
                            <Eye className="h-3 w-3" />
                            <span>View</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Usage Logging Modal */}
      {showUsageForm && selectedBatch && (
        <Card className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Zap className="h-5 w-5 mr-2" />
                  Log Media Usage
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowUsageForm(false);
                    setSelectedBatch(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
              <CardDescription>
                Record usage for batch: {selectedBatch.batch_id}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm">
                  <strong>Available Volume:</strong> {selectedBatch.remaining_volume} mL
                </div>
                <div className="text-sm">
                  <strong>Media:</strong> {selectedBatch.media_name}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="volume-used">Volume Used (mL) *</Label>
                <Input
                  id="volume-used"
                  type="number"
                  value={usageForm.volume_used}
                  onChange={(e) => setUsageForm(prev => ({ ...prev, volume_used: parseFloat(e.target.value) || 0 }))}
                  max={selectedBatch.remaining_volume}
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="used-by">Used By *</Label>
                <Select 
                  value={usageForm.used_by} 
                  onValueChange={(value) => setUsageForm(prev => ({ ...prev, used_by: value }))}
                >
                  <SelectTrigger id="used-by">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Current User">Current User</SelectItem>
                    <SelectItem value="Dr. Smith">Dr. Smith</SelectItem>
                    <SelectItem value="Dr. Johnson">Dr. Johnson</SelectItem>
                    <SelectItem value="Lab Tech 1">Lab Tech 1</SelectItem>
                    <SelectItem value="Lab Tech 2">Lab Tech 2</SelectItem>
                    <SelectItem value="Lab Tech 3">Lab Tech 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="procedure-type">Procedure Type *</Label>
                <Select 
                  value={usageForm.procedure_type} 
                  onValueChange={(value) => setUsageForm(prev => ({ ...prev, procedure_type: value as any }))}
                >
                  <SelectTrigger id="procedure-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IVF">IVF - In Vitro Fertilization</SelectItem>
                    <SelectItem value="ICSI">ICSI - Intracytoplasmic Sperm Injection</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="Testing">Testing</SelectItem>
                    <SelectItem value="QC">Quality Control</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose / Notes</Label>
                <Textarea
                  id="purpose"
                  value={usageForm.purpose}
                  onChange={(e) => setUsageForm(prev => ({ ...prev, purpose: e.target.value }))}
                  placeholder="Describe the purpose of this usage..."
                  rows={3}
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowUsageForm(false);
                    setSelectedBatch(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleLogUsage}
                  disabled={usageForm.volume_used <= 0 || usageForm.volume_used > selectedBatch.remaining_volume}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Log Usage
                </Button>
              </div>
            </CardContent>
          </div>
        </Card>
      )}
    </div>
  );
};

export default MediaStockTracker; 