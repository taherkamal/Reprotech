import React, { useState, useEffect, useCallback } from 'react';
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
  Beaker,
  Save,
  AlertTriangle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Thermometer,
  Calendar,
  Package,
  Zap,
  Eye,
  Search,
  Filter,
  X,
  Shield,
  XCircle
} from 'lucide-react';

// Interfaces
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
  qc_status: 'Passed' | 'Failed' | 'Pending';
  usage_count: number;
  last_used?: string;
  notes?: string;
}

interface MediaUsageData {
  procedure_id: string;
  media_batch_id: string;
  volume_used: number;
  used_by: string;
  used_at: string;
  usage_notes?: string;
  procedure_type: 'IVF' | 'ICSI' | 'SCNT' | 'Flushing' | 'OPU' | 'Embryo Transfer' | 'Other';
  qc_validated: boolean;  // NEW: Track QC validation
}

interface MediaSelectorProps {
  procedure_id: string;
  procedure_type: 'IVF' | 'ICSI' | 'SCNT' | 'Flushing' | 'OPU' | 'Embryo Transfer' | 'Other';
  onMediaUsageLogged?: (usage: MediaUsageData) => void;
  onMediaSelectionChange?: (batchId: string | null, availableVolume: number) => void;
  className?: string;
  required?: boolean;
  disabled?: boolean;
}

interface MediaUsageValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Enhanced QC Validation Rules
const validateMediaBatchQC = (batch: BatchStockRecord): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Rule 1: QC Status must be 'Passed' - CRITICAL FILTER
  if (batch.qc_status !== 'Passed') {
    errors.push(`❌ QC BLOCK: Media batch QC status is '${batch.qc_status}'. Only QC-passed media can be used in procedures.`);
  }

  // Rule 2: Batch must not be expired
  const expiryDate = new Date(batch.expiry_date);
  const today = new Date();
  if (expiryDate < today) {
    errors.push(`❌ EXPIRY BLOCK: Media batch expired on ${expiryDate.toLocaleDateString()}. Expired media cannot be used.`);
  }

  // Rule 3: Must have remaining volume
  if (batch.remaining_volume <= 0) {
    errors.push('❌ VOLUME BLOCK: Media batch has no remaining volume.');
  }

  // Rule 4: Status must be appropriate for usage
  if (!['Approved', 'In Use'].includes(batch.status)) {
    errors.push(`❌ STATUS BLOCK: Media batch status '${batch.status}' is not suitable for usage.`);
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Enhanced filter for usable media batches
const filterUsableMediaBatches = (batches: BatchStockRecord[]): BatchStockRecord[] => {
  return batches.filter(batch => {
    // CRITICAL FILTER: Exclude failed QC batches
    if (batch.qc_status === 'Failed') {
      console.warn(`🚫 BLOCKING batch ${batch.batch_id} - Failed QC validation`);
      return false;
    }
    
    // Apply full validation (this includes expiry checks)
    const validation = validateMediaBatchQC(batch);
    return validation.isValid;
  });
};

// Enhanced filter that shows all batches but marks expired ones for UI display
const filterBatchesForDisplay = (batches: BatchStockRecord[]): BatchStockRecord[] => {
  return batches.filter(batch => {
    // Only exclude failed QC batches completely - show expired ones as disabled
    if (batch.qc_status === 'Failed') {
      console.warn(`🚫 HIDING batch ${batch.batch_id} - Failed QC validation`);
      return false;
    }
    return true;
  });
};

const MediaSelectorComponent: React.FC<MediaSelectorProps> = ({
  procedure_id,
  procedure_type,
  onMediaUsageLogged,
  onMediaSelectionChange,
  className = '',
  required = false,
  disabled = false
}) => {
  // State management
  const [availableBatches, setAvailableBatches] = useState<BatchStockRecord[]>([]);
  const [filteredBatches, setFilteredBatches] = useState<BatchStockRecord[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<BatchStockRecord | null>(null);
  const [showBatchDetails, setShowBatchDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [qcBlockedCount, setQcBlockedCount] = useState(0);  // NEW: Track blocked batches
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [mediaNameFilter, setMediaNameFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  
  // Usage form state
  const [usageForm, setUsageForm] = useState({
    volume_used: 0,
    used_by: 'Current User',
    used_at: new Date().toISOString().slice(0, 16), // datetime-local format
    usage_notes: ''
  });
  
  // Validation state
  const [validation, setValidation] = useState<MediaUsageValidation>({
    isValid: false,
    errors: [],
    warnings: []
  });

  // Load available batches
  useEffect(() => {
    loadAvailableBatches();
  }, []);

  // Filter batches when search term or filters change
  useEffect(() => {
    filterBatches();
  }, [availableBatches, searchTerm, mediaNameFilter, locationFilter]);

  // Validate usage form whenever it changes
  useEffect(() => {
    validateUsage();
  }, [usageForm, selectedBatch]);

  // Notify parent of selection changes
  useEffect(() => {
    if (onMediaSelectionChange) {
      onMediaSelectionChange(
        selectedBatch?.batch_id || null,
        selectedBatch?.remaining_volume || 0
      );
    }
  }, [selectedBatch, onMediaSelectionChange]);

  const loadAvailableBatches = useCallback(async () => {
    setIsLoading(true);
    try {
      // Mock data - including some with failed QC that should be blocked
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
          status: 'Approved',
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
          status: 'Approved',
          qc_status: 'Failed',  // ❌ This should be BLOCKED
          usage_count: 8,
          last_used: '2025-01-07T09:15:00Z',
          notes: 'QC FAILED: pH out of range, sterility test failed'
        },
        {
          batch_id: 'MED-20250105-003',
          media_name: 'ICSI Medium Enhanced',
          prepared_by: 'Lab Tech 2',
          preparation_date: '2025-01-05',
          expiry_date: '2025-01-25',
          initial_volume: 800,
          remaining_volume: 320,
          storage_location: 'Refrigerator A (+4°C)',
          compartment_id: 'REF-A-R1-B3-P2',
          status: 'Approved',
          qc_status: 'Failed',  // ❌ This should be BLOCKED
          usage_count: 5,
          last_used: '2025-01-06T16:45:00Z',
          notes: 'QC FAILED: Osmolality out of range'
        },
        {
          batch_id: 'MED-20250104-004',
          media_name: 'SCNT Activation Medium',
          prepared_by: 'Research Tech',
          preparation_date: '2025-01-04',
          expiry_date: '2025-01-11',
          initial_volume: 200,
          remaining_volume: 180,
          storage_location: 'Refrigerator B (+4°C)',
          status: 'Approved',
          qc_status: 'Pending',  // ⚠️ This should be flagged
          usage_count: 1,
          last_used: '2025-01-05T10:30:00Z'
        },
        {
          batch_id: 'MED-20250103-005',
          media_name: 'Flushing Medium Standard',
          prepared_by: 'Vet Tech 1',
          preparation_date: '2025-01-03',
          expiry_date: '2025-01-17',
          initial_volume: 600,
          remaining_volume: 420,
          storage_location: 'Room Temperature',
          status: 'Approved',
          qc_status: 'Passed',
          usage_count: 2,
          last_used: '2025-01-06T14:20:00Z'
        },
        // Additional test batches for expiry warning demonstration
        {
          batch_id: 'MED-20241220-006',
          media_name: 'Culture Medium (EXPIRED)',
          prepared_by: 'Lab Tech 3',
          preparation_date: '2024-12-20',
          expiry_date: '2025-01-05', // Already expired
          initial_volume: 300,
          remaining_volume: 180,
          storage_location: 'Refrigerator A (+4°C)',
          status: 'Expired',
          qc_status: 'Passed',
          usage_count: 2,
          last_used: '2025-01-04T08:00:00Z',
          notes: 'EXPIRED - Schedule for disposal'
        },
        {
          batch_id: 'MED-20250107-007',
          media_name: 'Transfer Medium (EXPIRES TODAY)',
          prepared_by: 'Senior Tech',
          preparation_date: '2025-01-07',
          expiry_date: new Date().toISOString().split('T')[0], // Expires today
          initial_volume: 200,
          remaining_volume: 150,
          storage_location: 'Refrigerator B (+4°C)',
          status: 'Approved',
          qc_status: 'Passed',
          usage_count: 1,
          last_used: '2025-01-07T10:00:00Z'
        },
        {
          batch_id: 'MED-20250108-008',
          media_name: 'ICSI Medium (EXPIRES SOON)',
          prepared_by: 'Lab Tech 1',
          preparation_date: '2025-01-08',
          expiry_date: (() => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow.toISOString().split('T')[0];
          })(), // Expires tomorrow
          initial_volume: 400,
          remaining_volume: 380,
          storage_location: 'Refrigerator A (+4°C)',
          status: 'Approved',
          qc_status: 'Passed',
          usage_count: 0
        },
        {
          batch_id: 'MED-20250109-009',
          media_name: 'OPU Medium (7-DAY WARNING)',
          prepared_by: 'Research Tech',
          preparation_date: '2025-01-09',
          expiry_date: (() => {
            const oneWeek = new Date();
            oneWeek.setDate(oneWeek.getDate() + 6);
            return oneWeek.toISOString().split('T')[0];
          })(), // Expires in 6 days
          initial_volume: 500,
          remaining_volume: 480,
          storage_location: 'Refrigerator B (+4°C)',
          status: 'Approved',
          qc_status: 'Passed',
          usage_count: 0
        }
      ];

      // Count batches blocked by QC and expired
      const totalBatches = mockBatches.length;
      const usableBatches = filterUsableMediaBatches(mockBatches);
      const displayBatches = filterBatchesForDisplay(mockBatches);
      const blockedCount = totalBatches - displayBatches.length;
      
      setQcBlockedCount(blockedCount);
      setAvailableBatches(displayBatches);
      
      if (blockedCount > 0) {
        console.warn(`🚫 QC INTEGRITY: Blocked ${blockedCount} batches with failed QC from selection`);
      }

    } catch (error) {
      console.error('Error loading media batches:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const filterBatches = useCallback(() => {
    let filtered = [...availableBatches];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(batch =>
        batch.batch_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        batch.media_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Media name filter
    if (mediaNameFilter !== 'all') {
      filtered = filtered.filter(batch => batch.media_name === mediaNameFilter);
    }

    // Storage location filter
    if (locationFilter !== 'all') {
      filtered = filtered.filter(batch => batch.storage_location === locationFilter);
    }

    setFilteredBatches(filtered);
  }, [availableBatches, searchTerm, mediaNameFilter, locationFilter]);

  const validateUsage = useCallback(() => {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!selectedBatch) {
      errors.push('Please select a media batch');
    } else {
      // ENHANCED QC validation with detailed error messages
      const qcValidation = validateMediaBatchQC(selectedBatch);
      if (!qcValidation.isValid) {
        errors.push(...qcValidation.errors);
      }
    }

    if (usageForm.volume_used <= 0) {
      errors.push('Volume used must be greater than 0');
    }

    if (selectedBatch && usageForm.volume_used > selectedBatch.remaining_volume) {
      errors.push(`Volume exceeds available amount (${selectedBatch.remaining_volume} mL)`);
    }

    if (!usageForm.used_by) {
      errors.push('Please specify who is using the media');
    }

    // Warnings
    if (selectedBatch) {
      const expiryDate = new Date(selectedBatch.expiry_date);
      const today = new Date();
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry <= 1) {
        warnings.push('⚠️ EXPIRY WARNING: Media expires today or very soon!');
      } else if (daysUntilExpiry <= 3) {
        warnings.push(`⚠️ EXPIRY WARNING: Media expires in ${daysUntilExpiry} days`);
      }

      const remainingPercentage = (selectedBatch.remaining_volume / selectedBatch.initial_volume) * 100;
      if (remainingPercentage < 25) {
        warnings.push('⚠️ STOCK WARNING: Low stock - consider ordering more');
      }
    }

    setValidation({
      isValid: errors.length === 0,
      errors,
      warnings
    });
  }, [usageForm, selectedBatch]);

  const handleBatchSelect = (batchId: string) => {
    const batch = filteredBatches.find(b => b.batch_id === batchId);
    
    if (batch) {
      // ENHANCED EXPIRY VALIDATION with strict blocking
      const expiryStatus = getExpiryStatus(batch.expiry_date);
      
      if (expiryStatus.disabled) {
        alert(`❌ EXPIRED MEDIA BLOCK\n\nCannot select this media batch:\n\nBatch: ${batch.batch_id}\nExpiry Date: ${new Date(batch.expiry_date).toLocaleDateString()}\nStatus: ${expiryStatus.warning}\n\n🔒 Expired media cannot be used in procedures for safety.\n\nContact lab manager to dispose of expired media.`);
        return;
      }
      
      // ENHANCED QC validation with strict blocking
      const qcValidation = validateMediaBatchQC(batch);
      if (!qcValidation.isValid) {
        alert(`❌ CRITICAL QC BLOCK\n\nCannot select this media batch:\n\n${qcValidation.errors.join('\n\n')}\n\n🔒 This batch is blocked for safety. Contact QC manager if needed.`);
        return;
      }
      
      // Enhanced expiry warning with detailed status
      if (expiryStatus.warning) {
        const expiryDate = new Date(batch.expiry_date);
        const daysToExpire = getDaysUntilExpiry(batch.expiry_date);
        
        let warningMessage = '';
        if (expiryStatus.status === 'critical') {
          warningMessage = `🚨 CRITICAL EXPIRY WARNING\n\nThis media expires TODAY!\nExpiry Date: ${expiryDate.toLocaleDateString()}\n\n⚠️ Use immediately or discard.\n✅ QC Status: ${batch.qc_status}`;
        } else if (expiryStatus.status === 'urgent') {
          warningMessage = `⚠️ URGENT EXPIRY WARNING\n\nMedia expires in ${daysToExpire} day(s).\nExpiry Date: ${expiryDate.toLocaleDateString()}\n\n⚠️ Consider using fresh media if available.\n✅ QC Status: ${batch.qc_status}`;
        } else if (expiryStatus.status === 'warning') {
          warningMessage = `⚠️ EXPIRY WARNING\n\nMedia expires in ${daysToExpire} day(s).\nExpiry Date: ${expiryDate.toLocaleDateString()}\n\n💡 Plan to use soon or order replacement.\n✅ QC Status: ${batch.qc_status}`;
        }
        
        if (expiryStatus.status === 'critical' || expiryStatus.status === 'urgent') {
          const proceed = confirm(`${warningMessage}\n\nDo you want to proceed with this batch?`);
          if (!proceed) return;
        } else {
          // Just log the warning for 7-day expiry
          console.warn(`${expiryStatus.warning}: ${batch.batch_id} expires ${expiryDate.toLocaleDateString()}`);
        }
      }
    }
    
    setSelectedBatch(batch || null);
    setShowBatchDetails(false);
  };

  const handleLogUsage = async () => {
    if (!validation.isValid || !selectedBatch) return;

    // FINAL QC INTEGRITY CHECK before usage
    const finalQcValidation = validateMediaBatchQC(selectedBatch);
    if (!finalQcValidation.isValid) {
      alert(`❌ FINAL QC BLOCK\n\nCannot proceed with usage:\n\n${finalQcValidation.errors.join('\n\n')}\n\n🛡️ Media usage blocked for safety.`);
      return;
    }

    try {
      const usageData: MediaUsageData = {
        procedure_id,
        media_batch_id: selectedBatch.batch_id,
        volume_used: usageForm.volume_used,
        used_by: usageForm.used_by,
        used_at: usageForm.used_at,
        usage_notes: usageForm.usage_notes || undefined,
        procedure_type,
        qc_validated: true  // NEW: Mark as QC validated
      };

      // TODO: Call API to log usage and update stock
      console.log('✅ QC VALIDATED - Logging media usage:', usageData);

      // Update local batch data
      const updatedBatch = {
        ...selectedBatch,
        remaining_volume: selectedBatch.remaining_volume - usageForm.volume_used,
        usage_count: selectedBatch.usage_count + 1,
        last_used: usageForm.used_at,
        status: (selectedBatch.remaining_volume - usageForm.volume_used === 0) ? 'Used Up' as const : selectedBatch.status
      };

      // Update available batches
      setAvailableBatches(prev => 
        prev.map(batch => 
          batch.batch_id === selectedBatch.batch_id ? updatedBatch : batch
        )
      );

      // Reset form
      setUsageForm({
        volume_used: 0,
        used_by: 'Current User',
        used_at: new Date().toISOString().slice(0, 16),
        usage_notes: ''
      });
      setSelectedBatch(null);

      // Notify parent component
      if (onMediaUsageLogged) {
        onMediaUsageLogged(usageData);
      }

      alert('✅ QC VALIDATED\n\nMedia usage logged successfully!\n\n🛡️ QC validation passed - procedure can continue safely.');

    } catch (error) {
      console.error('Error logging media usage:', error);
      alert('❌ Error logging media usage. Please try again.');
    }
  };

  const getDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Enhanced expiry checking functions
  const isExpired = (expiryDate: string): boolean => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    expiry.setHours(0, 0, 0, 0); // Reset time to start of day
    return expiry < today;
  };

  const isExpiringSoon = (expiryDate: string, warningDays: number = 7): boolean => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= warningDays && diffDays > 0;
  };

  const getExpiryStatus = (expiryDate: string) => {
    if (isExpired(expiryDate)) {
      return {
        status: 'expired',
        badge: { text: 'Expired', className: 'bg-red-100 text-red-800 border-red-300' },
        disabled: true,
        warning: '❌ EXPIRED'
      };
    }
    
    if (isExpiringSoon(expiryDate, 1)) {
      return {
        status: 'critical',
        badge: { text: 'Expires Today', className: 'bg-red-100 text-red-800 border-red-300' },
        disabled: false,
        warning: '🚨 EXPIRES TODAY'
      };
    }
    
    if (isExpiringSoon(expiryDate, 3)) {
      return {
        status: 'urgent',
        badge: { text: `Expires ${getDaysUntilExpiry(expiryDate)}d`, className: 'bg-orange-100 text-orange-800 border-orange-300' },
        disabled: false,
        warning: '⚠️ EXPIRES SOON'
      };
    }
    
    if (isExpiringSoon(expiryDate, 7)) {
      return {
        status: 'warning',
        badge: { text: `Expires ${getDaysUntilExpiry(expiryDate)}d`, className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
        disabled: false,
        warning: '⚠️ EXPIRING SOON'
      };
    }
    
    return {
      status: 'good',
      badge: null,
      disabled: false,
      warning: null
    };
  };

  const getVolumeWarning = (remaining: number, initial: number) => {
    const percentage = (remaining / initial) * 100;
    if (percentage < 10) return { color: 'text-red-600', icon: '⚠️', message: 'Critical Low' };
    if (percentage < 25) return { color: 'text-orange-600', icon: '⚠️', message: 'Low Stock' };
    return { color: 'text-green-600', icon: '✅', message: 'Good' };
  };

  const getUniqueMediaNames = () => {
    const names = [...new Set(availableBatches.map(batch => batch.media_name))];
    return names.sort();
  };

  const getUniqueLocations = () => {
    const locations = [...new Set(availableBatches.map(batch => batch.storage_location))];
    return locations.sort();
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading available media batches...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Beaker className="h-5 w-5 mr-2" />
          Media Selection - {procedure_type}
          {required && <span className="text-red-500 ml-1">*</span>}
        </CardTitle>
        <CardDescription>
          Select and consume media for procedure: {procedure_id}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* QC Integrity Status */}
        {qcBlockedCount > 0 && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center mb-2">
              <Shield className="h-5 w-5 text-red-600 mr-2" />
              <span className="text-sm font-semibold text-red-800">QC Integrity Protection Active</span>
            </div>
            <div className="text-sm text-red-700">
              <div className="flex items-center">
                <XCircle className="h-4 w-4 mr-2" />
                <span>{qcBlockedCount} batch(es) blocked due to failed QC validation</span>
              </div>
              <p className="mt-2 text-xs">
                🛡️ Only QC-passed media batches are available for selection. Blocked batches cannot be used in procedures for safety.
              </p>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-2">
            <Label htmlFor="search">Search Batches</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="search"
                placeholder="Batch ID or media name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="media-filter">Media Type</Label>
            <Select value={mediaNameFilter} onValueChange={setMediaNameFilter}>
              <SelectTrigger id="media-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Media Types</SelectItem>
                {getUniqueMediaNames().map(name => (
                  <SelectItem key={name} value={name}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location-filter">Storage Location</Label>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger id="location-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {getUniqueLocations().map(location => (
                  <SelectItem key={location} value={location}>{location}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Batch Status Summary */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-sm text-gray-600">Total Batches</div>
            <div className="text-lg font-bold text-gray-900">{filteredBatches.length}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Usable</div>
            <div className="text-lg font-bold text-green-600">
              {filteredBatches.filter(batch => {
                const expiryStatus = getExpiryStatus(batch.expiry_date);
                return !expiryStatus.disabled && validateMediaBatchQC(batch).isValid;
              }).length}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Expired</div>
            <div className="text-lg font-bold text-red-600">
              {filteredBatches.filter(batch => isExpired(batch.expiry_date)).length}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Expiring Soon</div>
            <div className="text-lg font-bold text-orange-600">
              {filteredBatches.filter(batch => isExpiringSoon(batch.expiry_date, 7) && !isExpired(batch.expiry_date)).length}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">QC Blocked</div>
            <div className="text-lg font-bold text-red-600">{qcBlockedCount}</div>
          </div>
        </div>

        {/* Available Batches */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Media Batch Selection</Label>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                {filteredBatches.length} total
              </Badge>
              <Badge variant="outline" className="bg-green-50 text-green-700">
                {filteredBatches.filter(batch => {
                  const expiryStatus = getExpiryStatus(batch.expiry_date);
                  return !expiryStatus.disabled && validateMediaBatchQC(batch).isValid;
                }).length} usable
              </Badge>
            </div>
          </div>
          
          {filteredBatches.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No available media batches</p>
              <p className="text-sm">Try adjusting your filters or contact the lab team</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto">
              {filteredBatches.map((batch) => {
                const volumeWarning = getVolumeWarning(batch.remaining_volume, batch.initial_volume);
                const daysUntilExpiry = getDaysUntilExpiry(batch.expiry_date);
                const expiryStatus = getExpiryStatus(batch.expiry_date);
                const isSelected = selectedBatch?.batch_id === batch.batch_id;
                const isDisabled = expiryStatus.disabled;
                
                return (
                  <div
                    key={batch.batch_id}
                    className={`border rounded-lg p-3 transition-all ${
                      isDisabled
                        ? 'border-red-300 bg-red-50 opacity-60 cursor-not-allowed'
                        : isSelected 
                          ? 'border-blue-500 bg-blue-50 cursor-pointer' 
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 cursor-pointer'
                    }`}
                    onClick={() => !isDisabled && handleBatchSelect(batch.batch_id)}
                    title={isDisabled ? `${expiryStatus.warning} - Cannot be used` : undefined}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className={`font-medium ${isDisabled ? 'text-red-600' : 'text-blue-600'}`}>
                            {isDisabled && '🚫 '}{batch.batch_id}
                          </span>
                          <Badge variant="outline" className={`${isDisabled ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                            {batch.status}
                          </Badge>
                          
                          {/* Enhanced expiry warning badges */}
                          {expiryStatus.badge && (
                            <Badge variant="outline" className={`${expiryStatus.badge.className} font-medium`}>
                              {expiryStatus.badge.text}
                            </Badge>
                          )}
                          
                          {/* QC Status Badge */}
                          <Badge variant="outline" className={
                            batch.qc_status === 'Passed' ? 'bg-green-100 text-green-800' :
                            batch.qc_status === 'Failed' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            QC: {batch.qc_status}
                          </Badge>
                        </div>
                        <div className="text-sm font-medium text-gray-900 mt-1">
                          {batch.media_name}
                        </div>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Thermometer className="h-3 w-3" />
                            <span>{batch.storage_location}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>Exp: {new Date(batch.expiry_date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${volumeWarning.color}`}>
                          {volumeWarning.icon} {batch.remaining_volume} mL
                        </div>
                        <div className="text-xs text-gray-500">
                          of {batch.initial_volume} mL
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          
          {/* Expiry Status Legend */}
          <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border">
            <div className="font-medium mb-2">🔍 Batch Status Guide:</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="flex items-center space-x-1">
                <span className="w-3 h-3 bg-green-100 border border-green-300 rounded"></span>
                <span>Ready to use</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded"></span>
                <span>Expires in 7 days</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-3 h-3 bg-orange-100 border border-orange-300 rounded"></span>
                <span>Expires in 1-3 days</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-3 h-3 bg-red-100 border border-red-300 rounded"></span>
                <span>🚫 Expired/Blocked</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Batch Details */}
        {selectedBatch && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle2 className="h-4 w-4 mr-2 text-blue-600" />
                  Selected Batch: {selectedBatch.batch_id}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowBatchDetails(!showBatchDetails)}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  {showBatchDetails ? 'Hide' : 'Show'} Details
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Media:</span>
                  <div className="font-medium">{selectedBatch.media_name}</div>
                </div>
                <div>
                  <span className="text-gray-600">Available:</span>
                  <div className="font-medium text-green-600">{selectedBatch.remaining_volume} mL</div>
                </div>
                <div>
                  <span className="text-gray-600">Expires:</span>
                  <div className="font-medium">{new Date(selectedBatch.expiry_date).toLocaleDateString()}</div>
                </div>
                <div>
                  <span className="text-gray-600">Location:</span>
                  <div className="font-medium">{selectedBatch.storage_location}</div>
                </div>
              </div>
              
              {showBatchDetails && (
                <div className="mt-4 pt-4 border-t border-blue-200 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Prepared by:</span>
                    <div className="font-medium">{selectedBatch.prepared_by}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Prepared:</span>
                    <div className="font-medium">{new Date(selectedBatch.preparation_date).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Usage count:</span>
                    <div className="font-medium">{selectedBatch.usage_count} times</div>
                  </div>
                  {selectedBatch.compartment_id && (
                    <div>
                      <span className="text-gray-600">Compartment:</span>
                      <div className="font-medium">{selectedBatch.compartment_id}</div>
                    </div>
                  )}
                  {selectedBatch.last_used && (
                    <div>
                      <span className="text-gray-600">Last used:</span>
                      <div className="font-medium">{new Date(selectedBatch.last_used).toLocaleDateString()}</div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Usage Form */}
        {selectedBatch && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center">
                <Zap className="h-4 w-4 mr-2" />
                Log Media Usage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="volume-used">Volume to Use (mL) *</Label>
                  <Input
                    id="volume-used"
                    type="number"
                    value={usageForm.volume_used}
                    onChange={(e) => setUsageForm(prev => ({ 
                      ...prev, 
                      volume_used: parseFloat(e.target.value) || 0 
                    }))}
                    max={selectedBatch.remaining_volume}
                    min="0"
                    step="0.1"
                    disabled={disabled}
                  />
                  <p className="text-xs text-gray-500">
                    Max available: {selectedBatch.remaining_volume} mL
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="used-by">Used By *</Label>
                  <Select 
                    value={usageForm.used_by} 
                    onValueChange={(value) => setUsageForm(prev => ({ ...prev, used_by: value }))}
                    disabled={disabled}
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="used-at">Usage Date & Time</Label>
                <Input
                  id="used-at"
                  type="datetime-local"
                  value={usageForm.used_at}
                  onChange={(e) => setUsageForm(prev => ({ ...prev, used_at: e.target.value }))}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="usage-notes">Usage Notes</Label>
                <Textarea
                  id="usage-notes"
                  value={usageForm.usage_notes}
                  onChange={(e) => setUsageForm(prev => ({ ...prev, usage_notes: e.target.value }))}
                  placeholder="Optional notes about this usage..."
                  rows={2}
                  disabled={disabled}
                />
              </div>

              {/* Validation Messages */}
              {(validation.errors.length > 0 || validation.warnings.length > 0) && (
                <div className="space-y-2">
                  {validation.errors.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                        <span className="text-sm font-medium text-red-800">Errors</span>
                      </div>
                      <ul className="text-sm text-red-700 space-y-1">
                        {validation.errors.map((error, i) => (
                          <li key={i} className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>{error}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {validation.warnings.length > 0 && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-yellow-800">Warnings</span>
                      </div>
                      <ul className="text-sm text-yellow-700 space-y-1">
                        {validation.warnings.map((warning, i) => (
                          <li key={i} className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>{warning}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedBatch(null);
                    setUsageForm({
                      volume_used: 0,
                      used_by: 'Current User',
                      used_at: new Date().toISOString().slice(0, 16),
                      usage_notes: ''
                    });
                  }}
                  disabled={disabled}
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear Selection
                </Button>
                <Button
                  onClick={handleLogUsage}
                  disabled={!validation.isValid || disabled}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Log Usage
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
};

export default MediaSelectorComponent; 