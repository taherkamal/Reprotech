import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  MapPin,
  Users,
  Activity,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Home,
  Heart,
  FileText,
  Download,
  Upload,
  RefreshCw,
  ChevronRight,
  Info,
  X,
  Save,
  Copy,
  ExternalLink,
  Shuffle,
  UserCheck,
  Shield,
  Target,
  Move,
  History,
  Tag,
  BarChart3,
  TrendingUp,
  Package,
  Truck
} from 'lucide-react';
import { 
  AnimalAssignment,
  AssignmentType,
  AssignmentPurpose,
  AssignmentStatus,
  Farm,
  Facility
} from '@/shared/types/farmOperations';
import { farmOperationsService } from '@/services/farmOperationsService';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import AssignmentForm from '../components/AssignmentForm';
import AssignmentDetailModal from '../components/AssignmentDetailModal';
import TransferModal from '../components/TransferModal';
import AssignmentAnalytics from '../components/AssignmentAnalytics';

interface AssignmentFilters {
  farmId: string;
  status: AssignmentStatus | 'all';
  type: AssignmentType | 'all';
  search: string;
}

interface AssignmentStats {
  total: number;
  active: number;
  pending: number;
  completed: number;
  byPurpose: Record<string, number>;
  byFarm: Record<string, number>;
}

const AnimalAssignmentsPage: React.FC = () => {
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'assignments' | 'transfers' | 'history' | 'analytics'>('assignments');
  
  // Data states
  const [assignments, setAssignments] = useState<AnimalAssignment[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<AnimalAssignment | null>(null);
  const [stats, setStats] = useState<AssignmentStats | null>(null);
  
  // Filter states
  const [filters, setFilters] = useState<AssignmentFilters>({
    farmId: 'all',
    status: 'all',
    type: 'all',
    search: ''
  });
  
  // Modal states
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<AnimalAssignment | null>(null);
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);

  // Mock data for development
  const mockAnimals = [
    { id: '1', name: 'Daisy', internalNumber: 'RT-001', species: 'Bovine', breed: 'Holstein' },
    { id: '2', name: 'Max', internalNumber: 'RT-002', species: 'Bovine', breed: 'Angus' },
    { id: '3', name: 'Bella', internalNumber: 'RT-003', species: 'Bovine', breed: 'Jersey' },
    { id: '4', name: 'Rocky', internalNumber: 'RT-004', species: 'Bovine', breed: 'Hereford' },
    { id: '5', name: 'Luna', internalNumber: 'RT-005', species: 'Bovine', breed: 'Simmental' }
  ];

  const mockStaff = [
    { id: '1', name: 'John Smith', role: 'CARETAKER' },
    { id: '2', name: 'Sarah Johnson', role: 'VETERINARIAN' },
    { id: '3', name: 'Mike Wilson', role: 'FARM_WORKER' },
    { id: '4', name: 'Dr. Emily Brown', role: 'VETERINARIAN' },
    { id: '5', name: 'Tom Davis', role: 'CARETAKER' }
  ];

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load farms
      const farmsResponse = await farmOperationsService.getFarms();
      if (farmsResponse.success) {
        setFarms(farmsResponse.data);
      }

      // Load assignments
      await loadAssignments();
      
      // Calculate stats
      calculateStats();
    } catch (err) {
      setError('Failed to load assignment data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAssignments = async () => {
    const assignmentsResponse = await farmOperationsService.getAssignments(
      filters.farmId !== 'all' || filters.status !== 'all' || filters.search
        ? {
            farmId: filters.farmId !== 'all' ? filters.farmId : undefined,
            status: filters.status !== 'all' ? filters.status : undefined,
            search: filters.search || undefined
          }
        : undefined
    );
    
    if (assignmentsResponse.success) {
      setAssignments(assignmentsResponse.data);
    }
  };

  const calculateStats = () => {
    const statsData: AssignmentStats = {
      total: assignments.length,
      active: assignments.filter(a => a.status === 'ACTIVE').length,
      pending: assignments.filter(a => a.status === 'PENDING').length,
      completed: assignments.filter(a => a.status === 'COMPLETED').length,
      byPurpose: {},
      byFarm: {}
    };

    assignments.forEach(assignment => {
      // Count by purpose
      statsData.byPurpose[assignment.purpose] = (statsData.byPurpose[assignment.purpose] || 0) + 1;
      
      // Count by farm
      statsData.byFarm[assignment.farmName] = (statsData.byFarm[assignment.farmName] || 0) + 1;
    });

    setStats(statsData);
  };

  const openCreateAssignmentModal = () => {
    setEditingAssignment(null);
    setShowAssignmentModal(true);
  };

  const handleBulkAssignment = () => {
    if (selectedAnimals.length === 0) {
      alert('Please select animals to assign');
      return;
    }
    setShowAssignmentModal(true);
  };

  const handleTransfer = (assignment: AnimalAssignment) => {
    setSelectedAssignment(assignment);
    setShowTransferModal(true);
  };

  const handleViewAssignment = (assignment: AnimalAssignment) => {
    setSelectedAssignment(assignment);
    setShowDetailModal(true);
  };

  const handleCreateAssignment = (formData: any) => {
    const newAssignment: AnimalAssignment = {
      id: Date.now().toString(),
      animalId: formData.animalId,
      animalName: formData.animalName,
      animalInternalNumber: formData.animalInternalNumber,
      species: formData.species,
      breed: formData.breed,
      farmId: formData.farmId,
      farmName: farms.find(f => f.id === formData.farmId)?.name || '',
      facilityId: formData.facilityId,
      facilityName: facilities.find(f => f.id === formData.facilityId)?.name || '',
      pen: formData.pen,
      position: formData.position,
      purpose: formData.purpose,
      type: formData.type,
      primaryCaretaker: formData.primaryCaretaker,
      veterinarian: formData.veterinarian,
      assignedDate: formData.assignedDate,
      expectedEndDate: formData.expectedEndDate,
      notes: formData.notes,
      priority: formData.priority,
      healthStatus: formData.healthStatus,
      status: 'ACTIVE'
    };

    setAssignments(prev => [newAssignment, ...prev]);
    setShowAssignmentModal(false);
    calculateStats();
  };

  const handleUpdateAssignment = (formData: any) => {
    if (!editingAssignment) return;

    const updatedAssignment: AnimalAssignment = {
      ...editingAssignment,
      animalId: formData.animalId,
      animalName: formData.animalName,
      animalInternalNumber: formData.animalInternalNumber,
      species: formData.species,
      breed: formData.breed,
      farmId: formData.farmId,
      farmName: farms.find(f => f.id === formData.farmId)?.name || '',
      facilityId: formData.facilityId,
      facilityName: facilities.find(f => f.id === formData.facilityId)?.name || '',
      pen: formData.pen,
      position: formData.position,
      purpose: formData.purpose,
      type: formData.type,
      primaryCaretaker: formData.primaryCaretaker,
      veterinarian: formData.veterinarian,
      assignedDate: formData.assignedDate,
      expectedEndDate: formData.expectedEndDate,
      notes: formData.notes,
      priority: formData.priority,
      healthStatus: formData.healthStatus
    };

    setAssignments(prev => prev.map(a => a.id === editingAssignment.id ? updatedAssignment : a));
    setShowAssignmentModal(false);
    setEditingAssignment(null);
    calculateStats();
  };

  const handleDeleteAssignment = (assignmentId: string) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      setAssignments(prev => prev.filter(a => a.id !== assignmentId));
      setShowDetailModal(false);
      setSelectedAssignment(null);
      calculateStats();
    }
  };

  const handleTransferAssignment = (transferData: any) => {
    if (!selectedAssignment) return;

    // Update the assignment status to TRANSFERRED
    const updatedAssignment: AnimalAssignment = {
      ...selectedAssignment,
      status: 'TRANSFERRED',
      notes: `${selectedAssignment.notes || ''}\n\nTransfer: ${transferData.notes}`
    };

    setAssignments(prev => prev.map(a => a.id === selectedAssignment.id ? updatedAssignment : a));
    setShowTransferModal(false);
    setSelectedAssignment(null);
    calculateStats();
  };

  const handleEditAssignment = (assignment: AnimalAssignment) => {
    setEditingAssignment(assignment);
    setShowAssignmentModal(true);
    setShowDetailModal(false);
  };

  const renderTransfers = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-12">
          <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Transfer management coming soon...</p>
        </div>
      </div>
    );
  };

  const renderHistory = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-12">
          <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Assignment history coming soon...</p>
        </div>
      </div>
    );
  };

  const getStatusColor = (status: AssignmentStatus) => {
    const colors = {
      ACTIVE: 'text-green-600 bg-green-50',
      PENDING: 'text-yellow-600 bg-yellow-50',
      COMPLETED: 'text-blue-600 bg-blue-50',
      CANCELLED: 'text-gray-600 bg-gray-50',
      TRANSFERRED: 'text-purple-600 bg-purple-50'
    };
    return colors[status] || 'text-gray-600 bg-gray-50';
  };

  const getPurposeIcon = (purpose: AssignmentPurpose) => {
    const icons = {
      PRODUCTION: '🥛',
      BREEDING: '🐄',
      FATTENING: '🥩',
      QUARANTINE: '🏥',
      MEDICAL_CARE: '💊',
      RESEARCH: '🔬',
      SHOW: '🏆',
      TRAINING: '📚'
    };
    return icons[purpose] || '📍';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  const renderAssignmentsList = () => {
    return (
      <div className="space-y-6">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Assignments</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <Package className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-green-600">{stats.active}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.completed}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-blue-500" />
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Search animals..."
                  className="pl-10 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Farm</label>
              <select
                value={filters.farmId}
                onChange={(e) => setFilters({ ...filters, farmId: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Farms</option>
                {farms.map(farm => (
                  <option key={farm.id} value={farm.id}>{farm.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value as AssignmentStatus | 'all' })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="TRANSFERRED">Transferred</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value as AssignmentType | 'all' })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="PERMANENT">Permanent</option>
                <option value="TEMPORARY">Temporary</option>
                <option value="QUARANTINE">Quarantine</option>
                <option value="MEDICAL">Medical</option>
                <option value="BREEDING">Breeding</option>
                <option value="RESEARCH">Research</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkAssignment}
                disabled={selectedAnimals.length === 0}
                className="flex items-center gap-2"
              >
                <Shuffle className="w-4 h-4" />
                Bulk Assign ({selectedAnimals.length})
              </Button>
            </div>

            <Button
              variant="primary"
              onClick={openCreateAssignmentModal}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Assignment
            </Button>
          </div>
        </div>

        {/* Assignments Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAnimals(assignments.map(a => a.animalId));
                        } else {
                          setSelectedAnimals([]);
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Animal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Purpose
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Staff
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assigned Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {assignments.map((assignment) => (
                  <tr key={assignment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedAnimals.includes(assignment.animalId)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAnimals([...selectedAnimals, assignment.animalId]);
                          } else {
                            setSelectedAnimals(selectedAnimals.filter(id => id !== assignment.animalId));
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{assignment.animalName}</p>
                        <p className="text-xs text-gray-500">{assignment.animalInternalNumber}</p>
                        <p className="text-xs text-gray-400">{assignment.species} - {assignment.breed}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{assignment.farmName}</p>
                        <p className="text-gray-500">{assignment.facilityName}</p>
                        {assignment.pen && (
                          <p className="text-xs text-gray-400">
                            {assignment.pen} {assignment.position && `- ${assignment.position}`}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getPurposeIcon(assignment.purpose)}</span>
                        <span className="text-sm text-gray-900">{assignment.purpose}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{assignment.primaryCaretaker}</p>
                        {assignment.veterinarian && (
                          <p className="text-xs text-gray-500">Vet: {assignment.veterinarian}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(assignment.status)}`}>
                        {assignment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(assignment.assignedDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewAssignment(assignment)}
                          className="text-gray-400 hover:text-gray-600"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleTransfer(assignment)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Transfer"
                        >
                          <Move className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {assignments.length === 0 && (
            <div className="text-center py-12">
              <ArrowLeftRight className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No assignments found</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {renderAssignmentsList()}

      {/* Modals */}
      {showAssignmentModal && (
        <AssignmentForm
          isOpen={showAssignmentModal}
          onClose={() => {
            setShowAssignmentModal(false);
            setEditingAssignment(null);
          }}
          onSubmit={editingAssignment ? handleUpdateAssignment : handleCreateAssignment}
          assignment={editingAssignment}
          farms={farms}
          facilities={facilities}
          animals={mockAnimals}
          staff={mockStaff}
        />
      )}

      {showDetailModal && selectedAssignment && (
        <AssignmentDetailModal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedAssignment(null);
          }}
          assignment={selectedAssignment}
          onEdit={handleEditAssignment}
          onDelete={handleDeleteAssignment}
          onTransfer={() => {
            setShowTransferModal(true);
            setShowDetailModal(false);
          }}
        />
      )}

      {showTransferModal && selectedAssignment && (
        <TransferModal
          isOpen={showTransferModal}
          onClose={() => {
            setShowTransferModal(false);
            setSelectedAssignment(null);
          }}
          onSubmit={handleTransferAssignment}
          assignment={selectedAssignment}
          farms={farms}
          facilities={facilities}
          staff={mockStaff}
        />
      )}
    </>
  );
};



export default AnimalAssignmentsPage; 