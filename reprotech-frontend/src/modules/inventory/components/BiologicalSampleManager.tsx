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
  Snowflake,
  Package,
  Send,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Thermometer,
  MapPin,
  Eye,
  BarChart3,
  Filter,
  Download,
  Upload,
  Search,
  Plus,
  Trash2,
  RefreshCw,
  TrendingUp,
  Calendar,
  Users,
  FlaskConical,
  Microscope
} from 'lucide-react';

import { BiologicalSampleType, ViabilityStatus, BiobankIntegrationStatus } from '../types/inventoryTypes';

export interface BiologicalSampleBatch {
  id: string;
  batchNumber: string;
  itemName: string;
  isBiologicalSample: boolean;
  sampleType: BiologicalSampleType;
  viabilityStatus: ViabilityStatus;
  quantityInStock: number;
  unitOfMeasure: string;
  qualityScore: number;
  receivedDate: string;
  status: string;
  readyForBiobank: boolean;
  animalId?: string;
  animalName?: string;
  biobankTransferId?: string;
  biobankStoragePosition?: string;
  biobankTransferDate?: string;
  biobankTransferredBy?: string;
  temperatureAtTransfer?: number;
  qualityScoreAtTransfer?: number;
  biobankNotes?: string;
}

export interface BiobankTransferRequest {
  batchIds: string[];
  targetTankId: string;
  transferredBy: string;
  transferNotes?: string;
}

interface BiologicalSampleManagerProps {
  onTransferComplete?: (transferId: string) => void;
  onBatchUpdate?: (batchId: string, updates: Partial<BiologicalSampleBatch>) => void;
}

export const BiologicalSampleManager: React.FC<BiologicalSampleManagerProps> = ({
  onTransferComplete,
  onBatchUpdate
}) => {
  const [biologicalBatches, setBiologicalBatches] = useState<BiologicalSampleBatch[]>([]);
  const [selectedBatches, setSelectedBatches] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState<'overview' | 'batches' | 'transfers' | 'analytics'>('overview');
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [filters, setFilters] = useState({
    sampleType: '',
    viabilityStatus: '',
    status: '',
    search: ''
  });

  // Transfer form state
  const [transferForm, setTransferForm] = useState<BiobankTransferRequest>({
    batchIds: [],
    targetTankId: '',
    transferredBy: 'Current User',
    transferNotes: ''
  });

  const [integrationStats, setIntegrationStats] = useState<any>(null);
  const [availableTanks, setAvailableTanks] = useState<any[]>([]);

  useEffect(() => {
    loadBiologicalBatches();
    loadIntegrationStats();
    loadAvailableTanks();
  }, []);

  const loadBiologicalBatches = async () => {
    setLoading(true);
    try {
      // Mock data - in production, this would call biobankIntegrationService.getBiologicalInventoryBatches()
      const mockBatches: BiologicalSampleBatch[] = [
        {
          id: 'batch-001',
          batchNumber: 'BS-2025-001',
          itemName: 'Bovine Embryos - Grade A',
          isBiologicalSample: true,
          sampleType: 'Embryo',
          viabilityStatus: 'viable',
          quantityInStock: 25,
          unitOfMeasure: 'units',
          qualityScore: 9.2,
          receivedDate: '2025-01-20',
          status: 'AVAILABLE',
          readyForBiobank: true,
          animalId: 'RT-A-2001',
          animalName: 'Donor Female A'
        },
        {
          id: 'batch-002',
          batchNumber: 'BS-2025-002',
          itemName: 'Equine Semen - Premium Collection',
          isBiologicalSample: true,
          sampleType: 'Semen',
          viabilityStatus: 'viable',
          quantityInStock: 15,
          unitOfMeasure: 'straws',
          qualityScore: 8.7,
          receivedDate: '2025-01-22',
          status: 'AVAILABLE',
          readyForBiobank: true,
          animalId: 'RT-E-1505',
          animalName: 'Stallion Champion'
        },
        {
          id: 'batch-003',
          batchNumber: 'BS-2025-003',
          itemName: 'Oocytes - IVF Grade',
          isBiologicalSample: true,
          sampleType: 'Oocyte',
          viabilityStatus: 'viable',
          quantityInStock: 42,
          unitOfMeasure: 'units',
          qualityScore: 8.1,
          receivedDate: '2025-01-24',
          status: 'AVAILABLE',
          readyForBiobank: false,
          animalId: 'RT-B-3221',
          animalName: 'Donor Heifer B'
        },
        {
          id: 'batch-004',
          batchNumber: 'BS-2025-004',
          itemName: 'Fibroblast Cell Line',
          isBiologicalSample: true,
          sampleType: 'Fibroblast',
          viabilityStatus: 'viable',
          quantityInStock: 8,
          unitOfMeasure: 'vials',
          qualityScore: 7.9,
          receivedDate: '2025-01-18',
          status: 'ASSIGNED_TO_BIOBANK',
          readyForBiobank: false,
          biobankTransferId: 'BT-2025-0003',
          biobankStoragePosition: 'Tank-A-Canister-2-Goblet-4-Position-12',
          biobankTransferDate: '2025-01-19',
          biobankTransferredBy: 'Dr. Smith',
          temperatureAtTransfer: -196,
          qualityScoreAtTransfer: 7.9,
          animalId: 'RT-S-4001',
          animalName: 'Research Subject Alpha'
        },
        {
          id: 'batch-005',
          batchNumber: 'BS-2025-005',
          itemName: 'DNA Extraction - High Purity',
          isBiologicalSample: true,
          sampleType: 'DNA',
          viabilityStatus: 'viable',
          quantityInStock: 12,
          unitOfMeasure: 'tubes',
          qualityScore: 9.5,
          receivedDate: '2025-01-23',
          status: 'AVAILABLE',
          readyForBiobank: true,
          animalId: 'RT-M-7755',
          animalName: 'Elite Bull X'
        }
      ];

      setBiologicalBatches(mockBatches);
    } catch (error) {
      console.error('Error loading biological batches:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadIntegrationStats = async () => {
    try {
      // Mock integration stats
      const stats = {
        totalBiologicalBatches: 5,
        batchesInBiobank: 1,
        batchesReadyForTransfer: 3,
        sampleTypeDistribution: {
          Embryo: 1,
          Semen: 1,
          Oocyte: 1,
          Fibroblast: 1,
          DNA: 1,
          RNA: 0,
          Protein: 0
        },
        viabilityStatus: {
          viable: 5,
          'non-viable': 0,
          unknown: 0
        },
        averageQualityScore: 8.68,
        pendingTransfers: 0,
        lastUpdateTime: new Date().toISOString()
      };

      setIntegrationStats(stats);
    } catch (error) {
      console.error('Error loading integration stats:', error);
    }
  };

  const loadAvailableTanks = async () => {
    try {
      // Mock LN2 tank data
      const tanks = [
        {
          id: '1',
          tankNumber: 'LN2-001',
          location: 'Main Laboratory - Section A',
          status: 'OPERATIONAL',
          currentLevel: 425,
          capacity: 500,
          utilizationPercentage: 85,
          temperature: -196
        },
        {
          id: '2',
          tankNumber: 'LN2-002',
          location: 'Field Laboratory - Mobile Unit',
          status: 'LOW_LEVEL',
          currentLevel: 45,
          capacity: 200,
          utilizationPercentage: 22.5,
          temperature: -195.8
        },
        {
          id: '3',
          tankNumber: 'LN2-003',
          location: 'Research Laboratory - Section B',
          status: 'OPERATIONAL',
          currentLevel: 680,
          capacity: 750,
          utilizationPercentage: 90.7,
          temperature: -196.1
        }
      ];

      setAvailableTanks(tanks);
    } catch (error) {
      console.error('Error loading available tanks:', error);
    }
  };

  const filteredBatches = biologicalBatches.filter(batch => {
    const matchesSearch = !filters.search || 
      batch.batchNumber.toLowerCase().includes(filters.search.toLowerCase()) ||
      batch.itemName.toLowerCase().includes(filters.search.toLowerCase()) ||
      (batch.animalName && batch.animalName.toLowerCase().includes(filters.search.toLowerCase()));

    const matchesSampleType = !filters.sampleType || batch.sampleType === filters.sampleType;
    const matchesViability = !filters.viabilityStatus || batch.viabilityStatus === filters.viabilityStatus;
    const matchesStatus = !filters.status || batch.status === filters.status;

    return matchesSearch && matchesSampleType && matchesViability && matchesStatus;
  });

  const handleBatchSelect = (batchId: string, selected: boolean) => {
    const newSelected = new Set(selectedBatches);
    if (selected) {
      newSelected.add(batchId);
    } else {
      newSelected.delete(batchId);
    }
    setSelectedBatches(newSelected);
  };

  const handleSelectAll = () => {
    const availableBatches = filteredBatches.filter(batch => batch.readyForBiobank && batch.status === 'AVAILABLE');
    if (selectedBatches.size === availableBatches.length) {
      setSelectedBatches(new Set());
    } else {
      setSelectedBatches(new Set(availableBatches.map(batch => batch.id)));
    }
  };

  const handleTransferSubmit = async () => {
    if (selectedBatches.size === 0 || !transferForm.targetTankId) {
      return;
    }

    setLoading(true);
    try {
      const transferData = {
        ...transferForm,
        batchIds: Array.from(selectedBatches)
      };

      // Mock transfer creation
      const transferId = `BT-${new Date().getFullYear()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`;
      
      // Update batch status to TRANSFER_PENDING
      setBiologicalBatches(prev => prev.map(batch => 
        selectedBatches.has(batch.id) 
          ? { ...batch, status: 'TRANSFER_PENDING', biobankTransferId: transferId }
          : batch
      ));

      // Clear selections and close modal
      setSelectedBatches(new Set());
      setShowTransferModal(false);
      setTransferForm({
        batchIds: [],
        targetTankId: '',
        transferredBy: 'Current User',
        transferNotes: ''
      });

      // Simulate transfer completion after delay
      setTimeout(() => {
        setBiologicalBatches(prev => prev.map(batch => 
          batch.biobankTransferId === transferId
            ? { 
                ...batch, 
                status: 'ASSIGNED_TO_BIOBANK',
                biobankTransferDate: new Date().toISOString(),
                biobankTransferredBy: transferData.transferredBy,
                temperatureAtTransfer: -196,
                biobankStoragePosition: `Tank-${transferData.targetTankId}-Canister-${Math.floor(Math.random() * 10) + 1}-Goblet-${Math.floor(Math.random() * 20) + 1}-Position-${Math.floor(Math.random() * 50) + 1}`,
                qualityScoreAtTransfer: batch.qualityScore
              }
            : batch
        ));

        onTransferComplete?.(transferId);
        loadIntegrationStats(); // Refresh stats
      }, 3000);

    } catch (error) {
      console.error('Error creating transfer:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSampleTypeIcon = (sampleType: BiologicalSampleType) => {
    switch (sampleType) {
      case 'Embryo':
        return <FlaskConical className="h-4 w-4" />;
      case 'Semen':
        return <Microscope className="h-4 w-4" />;
      case 'Oocyte':
        return <Package className="h-4 w-4" />;
      case 'Fibroblast':
        return <FlaskConical className="h-4 w-4" />;
      case 'DNA':
      case 'RNA':
      case 'Protein':
        return <FlaskConical className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getViabilityColor = (viabilityStatus: ViabilityStatus) => {
    switch (viabilityStatus) {
      case 'viable':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'non-viable':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'unknown':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ASSIGNED_TO_BIOBANK':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'TRANSFER_PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'LOW':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'EXPIRED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {integrationStats?.totalBiologicalBatches || 0}
                </div>
                <div className="text-sm text-gray-600">Total Biological Batches</div>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {integrationStats?.batchesReadyForTransfer || 0}
                </div>
                <div className="text-sm text-gray-600">Ready for Biobank</div>
              </div>
              <Send className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {integrationStats?.batchesInBiobank || 0}
                </div>
                <div className="text-sm text-gray-600">In Biobank</div>
              </div>
              <Snowflake className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {integrationStats?.averageQualityScore?.toFixed(1) || '0.0'}
                </div>
                <div className="text-sm text-gray-600">Avg Quality Score</div>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sample Type Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Sample Type Distribution</CardTitle>
          <CardDescription>Breakdown of biological samples by type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {integrationStats && Object.entries(integrationStats.sampleTypeDistribution).map(([type, count]) => (
              <div key={type} className="text-center">
                <div className="flex items-center justify-center mb-2">
                  {getSampleTypeIcon(type as BiologicalSampleType)}
                </div>
                <div className="text-2xl font-bold text-gray-900">{count as number}</div>
                <div className="text-sm text-gray-600">{type}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Viability Status */}
      <Card>
        <CardHeader>
          <CardTitle>Viability Status Overview</CardTitle>
          <CardDescription>Current viability status of all biological samples</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-3xl font-bold text-green-600">
                {integrationStats?.viabilityStatus?.viable || 0}
              </div>
              <div className="text-sm text-green-800">Viable</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="text-3xl font-bold text-red-600">
                {integrationStats?.viabilityStatus?.['non-viable'] || 0}
              </div>
              <div className="text-sm text-red-800">Non-Viable</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="text-3xl font-bold text-gray-600">
                {integrationStats?.viabilityStatus?.unknown || 0}
              </div>
              <div className="text-sm text-gray-800">Unknown</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderBatchesTab = () => (
    <div className="space-y-6">
      {/* Filters and Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search batches..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>

            <Select 
              value={filters.sampleType} 
              onValueChange={(value) => setFilters(prev => ({ ...prev, sampleType: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sample Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="Embryo">Embryo</SelectItem>
                <SelectItem value="Semen">Semen</SelectItem>
                <SelectItem value="Oocyte">Oocyte</SelectItem>
                <SelectItem value="Fibroblast">Fibroblast</SelectItem>
                <SelectItem value="DNA">DNA</SelectItem>
                <SelectItem value="RNA">RNA</SelectItem>
                <SelectItem value="Protein">Protein</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.viabilityStatus} 
              onValueChange={(value) => setFilters(prev => ({ ...prev, viabilityStatus: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Viability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Viability</SelectItem>
                <SelectItem value="viable">Viable</SelectItem>
                <SelectItem value="non-viable">Non-Viable</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.status} 
              onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="AVAILABLE">Available</SelectItem>
                <SelectItem value="ASSIGNED_TO_BIOBANK">In Biobank</SelectItem>
                <SelectItem value="TRANSFER_PENDING">Transfer Pending</SelectItem>
                <SelectItem value="LOW">Low Stock</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setFilters({ sampleType: '', viabilityStatus: '', status: '', search: '' })}
              >
                Clear
              </Button>
              <Button onClick={() => setShowTransferModal(true)} disabled={selectedBatches.size === 0}>
                <Send className="h-4 w-4 mr-2" />
                Transfer ({selectedBatches.size})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Batch Selection */}
      {filteredBatches.some(batch => batch.readyForBiobank && batch.status === 'AVAILABLE') && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedBatches.size > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                  <span>Select {filteredBatches.filter(batch => batch.readyForBiobank && batch.status === 'AVAILABLE').length} available batches</span>
                </Label>
              </div>
              <div className="text-sm text-gray-600">
                {selectedBatches.size} selected for transfer
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Batch List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBatches.map(batch => (
          <Card key={batch.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {batch.readyForBiobank && batch.status === 'AVAILABLE' && (
                    <input
                      type="checkbox"
                      checked={selectedBatches.has(batch.id)}
                      onChange={(e) => handleBatchSelect(batch.id, e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  )}
                  <CardTitle className="text-lg">{batch.batchNumber}</CardTitle>
                </div>
                <Badge className={getStatusColor(batch.status)}>
                  {batch.status.replace('_', ' ')}
                </Badge>
              </div>
              <CardDescription>
                {batch.itemName}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Type:</span>
                  <div className="flex items-center space-x-1 mt-1">
                    {getSampleTypeIcon(batch.sampleType)}
                    <span className="font-medium">{batch.sampleType}</span>
                  </div>
                </div>
                <div>
                  <span className="text-gray-600">Viability:</span>
                  <div className="mt-1">
                    <Badge className={getViabilityColor(batch.viabilityStatus)}>
                      {batch.viabilityStatus}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="text-gray-600">Quantity:</span>
                  <span className="ml-1 font-medium">{batch.quantityInStock} {batch.unitOfMeasure}</span>
                </div>
                <div>
                  <span className="text-gray-600">Quality:</span>
                  <span className="ml-1 font-medium">{batch.qualityScore.toFixed(1)}/10</span>
                </div>
              </div>

              {batch.animalName && (
                <div className="text-sm">
                  <span className="text-gray-600">Animal: </span>
                  <span className="font-medium">{batch.animalName} ({batch.animalId})</span>
                </div>
              )}

              <div className="text-sm text-gray-600">
                <div>Received: {new Date(batch.receivedDate).toLocaleDateString()}</div>
              </div>

              {batch.biobankStoragePosition && (
                <div className="p-3 bg-purple-50 rounded border border-purple-200">
                  <div className="flex items-center space-x-2 text-sm">
                    <MapPin className="h-4 w-4 text-purple-600" />
                    <span className="font-medium text-purple-900">Biobank Position:</span>
                  </div>
                  <div className="text-sm text-purple-800 mt-1">{batch.biobankStoragePosition}</div>
                  {batch.biobankTransferDate && (
                    <div className="text-xs text-purple-600 mt-1">
                      Transferred: {new Date(batch.biobankTransferDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              )}

              <div className="flex space-x-2 pt-2">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                {batch.readyForBiobank && batch.status === 'AVAILABLE' && (
                  <Button 
                    size="sm"
                    onClick={() => {
                      setSelectedBatches(new Set([batch.id]));
                      setShowTransferModal(true);
                    }}
                  >
                    <Send className="h-4 w-4 mr-1" />
                    Transfer
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredBatches.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Biological Samples Found</h3>
          <p className="text-gray-600">
            {filters.search || filters.sampleType || filters.viabilityStatus || filters.status
              ? 'Try adjusting your search criteria'
              : 'No biological sample batches available'
            }
          </p>
        </div>
      )}
    </div>
  );

  // Transfer Modal
  const renderTransferModal = () => (
    showTransferModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Transfer to Biobank</h2>
            <Button variant="ghost" onClick={() => setShowTransferModal(false)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Selected Batches */}
            <div>
              <Label>Selected Batches ({selectedBatches.size})</Label>
              <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                {Array.from(selectedBatches).map(batchId => {
                  const batch = biologicalBatches.find(b => b.id === batchId);
                  return batch ? (
                    <div key={batchId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="font-medium">{batch.batchNumber}</span>
                      <span className="text-sm text-gray-600">{batch.quantityInStock} {batch.unitOfMeasure}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            {/* Target Tank */}
            <div>
              <Label htmlFor="targetTank">Target LN₂ Tank *</Label>
              <Select 
                value={transferForm.targetTankId} 
                onValueChange={(value) => setTransferForm(prev => ({ ...prev, targetTankId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tank" />
                </SelectTrigger>
                <SelectContent>
                  {availableTanks.filter(tank => tank.status === 'OPERATIONAL').map(tank => (
                    <SelectItem key={tank.id} value={tank.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{tank.tankNumber}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          {tank.utilizationPercentage.toFixed(1)}% full
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Transfer Notes */}
            <div>
              <Label htmlFor="transferNotes">Transfer Notes</Label>
              <Textarea
                id="transferNotes"
                value={transferForm.transferNotes}
                onChange={(e) => setTransferForm(prev => ({ ...prev, transferNotes: e.target.value }))}
                placeholder="Optional notes for this transfer..."
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-4">
              <Button variant="outline" onClick={() => setShowTransferModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleTransferSubmit} disabled={!transferForm.targetTankId || loading}>
                {loading ? 'Processing...' : 'Start Transfer'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Snowflake className="h-6 w-6 mr-2 text-blue-600" />
            Biological Sample Manager
          </h2>
          <p className="text-gray-600 mt-1">
            Manage biological inventory samples and biobank integration
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Biobank Integration
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            LN₂ Storage
          </Badge>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
        <Button
          variant={activeView === 'overview' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveView('overview')}
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Overview
        </Button>
        <Button
          variant={activeView === 'batches' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveView('batches')}
        >
          <Package className="h-4 w-4 mr-2" />
          Biological Batches
        </Button>
      </div>

      {/* Content */}
      {activeView === 'overview' && renderOverviewTab()}
      {activeView === 'batches' && renderBatchesTab()}

      {/* Transfer Modal */}
      {renderTransferModal()}
    </div>
  );
};

export default BiologicalSampleManager; 