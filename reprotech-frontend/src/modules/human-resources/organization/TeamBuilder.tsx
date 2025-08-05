import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  ArrowRight, 
  Save, 
  Undo, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  Building,
  MapPin,
  Calendar,
  Award,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  UserPlus,
  Shuffle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import EmployeeProfileCard from './EmployeeProfileCard';
import { 
  OrgNode, 
  TeamAssignment, 
  EmployeeProfile,
  HierarchyLevel,
  EmployeeStatus,
  OrgSearchFilters
} from '../types/hrOrgTypes';
import onboardingService from '../services/onboardingService';

interface TeamBuilderProps {
  onSave?: (assignments: TeamAssignment[]) => void;
  onCancel?: () => void;
  className?: string;
}

interface DraggedEmployee {
  employeeId: string;
  name: string;
  position: string;
  department: string;
  currentSupervisorId?: string;
  currentSupervisorName?: string;
}

interface SupervisorCandidate extends OrgNode {
  canSupervise: boolean;
  currentTeamSize: number;
  maxTeamSize: number;
  reasonsCannotSupervise: string[];
}

const TeamBuilder: React.FC<TeamBuilderProps> = ({
  onSave,
  onCancel,
  className = ''
}) => {
  // State Management
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [supervisors, setSupervisors] = useState<SupervisorCandidate[]>([]);
  const [pendingAssignments, setPendingAssignments] = useState<TeamAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);

  // Filter and Search State
  const [filters, setFilters] = useState<OrgSearchFilters>({
    searchTerm: '',
    department: '',
    level: '',
    status: 'active',
    location: '',
    showVacantPositions: false
  });
  const [supervisorFilter, setSupervisorFilter] = useState({
    searchTerm: '',
    department: '',
    minLevel: 'Staff' as HierarchyLevel,
    showFullTeams: false
  });

  // Drag and Drop State
  const [draggedEmployee, setDraggedEmployee] = useState<DraggedEmployee | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  // UI State
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'split' | 'employees' | 'supervisors'>('split');
  const [showFilters, setShowFilters] = useState(false);

  // Load Data
  useEffect(() => {
    loadTeamData();
  }, []);

  const loadTeamData = async () => {
    try {
      setLoading(true);
      
      // Load organizational structure and employee profiles
      const [orgResponse] = await Promise.all([
        onboardingService.getOrgStructure()
      ]);

      if (orgResponse.success && orgResponse.data) {
        // Convert org nodes to employee profiles and supervisor candidates
        const allEmployees: EmployeeProfile[] = [];
        const allSupervisors: SupervisorCandidate[] = [];

        const processNode = async (node: OrgNode) => {
          try {
            const profileResponse = await onboardingService.getEmployeeProfile(node.employeeId);
            if (profileResponse.success && profileResponse.data) {
              allEmployees.push(profileResponse.data);
            }

            // Check if this employee can be a supervisor
            const canSupervise = ['CEO', 'Executive', 'Director', 'Manager', 'Senior Staff'].includes(node.level);
            const currentTeamSize = node.directReports;
            const maxTeamSize = getMaxTeamSize(node.level);
            const reasonsCannotSupervise: string[] = [];

            if (!canSupervise) {
              reasonsCannotSupervise.push('Insufficient hierarchy level');
            }
            if (currentTeamSize >= maxTeamSize) {
              reasonsCannotSupervise.push('Team at maximum capacity');
            }
            if (node.status !== 'active') {
              reasonsCannotSupervise.push('Employee not active');
            }

            allSupervisors.push({
              ...node,
              canSupervise: canSupervise && currentTeamSize < maxTeamSize && node.status === 'active',
              currentTeamSize,
              maxTeamSize,
              reasonsCannotSupervise
            });

            // Process children
            if (node.children) {
              for (const child of node.children) {
                await processNode(child);
              }
            }
          } catch (err) {
            console.error(`Failed to process node ${node.id}:`, err);
          }
        };

        await processNode(orgResponse.data.rootNode);
        
        setEmployees(allEmployees);
        setSupervisors(allSupervisors);
      } else {
        setError(orgResponse.error || 'Failed to load team data');
      }
    } catch (err) {
      setError('An error occurred while loading team data');
      console.error('Team data loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMaxTeamSize = (level: HierarchyLevel): number => {
    switch (level) {
      case 'CEO': return 8;
      case 'Executive': return 12;
      case 'Director': return 15;
      case 'Manager': return 10;
      case 'Senior Staff': return 5;
      case 'Staff': return 2;
      case 'Junior Staff': return 0;
      case 'Intern': return 0;
      default: return 0;
    }
  };

  // Filter Functions
  const filteredEmployees = employees.filter(emp => {
    if (filters.searchTerm && !emp.personalInfo.firstName.toLowerCase().includes(filters.searchTerm.toLowerCase()) &&
        !emp.personalInfo.lastName.toLowerCase().includes(filters.searchTerm.toLowerCase()) &&
        !emp.employment.position.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
      return false;
    }
    if (filters.department && emp.employment.department !== filters.department) return false;
    if (filters.level && emp.organizational.level !== filters.level) return false;
    if (filters.status && emp.employment.status !== filters.status) return false;
    if (filters.location && emp.employment.location !== filters.location) return false;
    return true;
  });

  const filteredSupervisors = supervisors.filter(sup => {
    if (supervisorFilter.searchTerm && !sup.name.toLowerCase().includes(supervisorFilter.searchTerm.toLowerCase()) &&
        !sup.title.toLowerCase().includes(supervisorFilter.searchTerm.toLowerCase())) {
      return false;
    }
    if (supervisorFilter.department && sup.department !== supervisorFilter.department) return false;
    
    const levelOrder = ['CEO', 'Executive', 'Director', 'Manager', 'Senior Staff', 'Staff', 'Junior Staff', 'Intern'];
    const minLevelIndex = levelOrder.indexOf(supervisorFilter.minLevel);
    const supLevelIndex = levelOrder.indexOf(sup.level);
    if (supLevelIndex > minLevelIndex) return false;
    
    if (!supervisorFilter.showFullTeams && !sup.canSupervise) return false;
    return true;
  });

  // Drag and Drop Handlers
  const handleDragStart = (employee: EmployeeProfile) => {
    const dragData: DraggedEmployee = {
      employeeId: employee.id,
      name: `${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`,
      position: employee.employment.position,
      department: employee.employment.department,
      currentSupervisorId: employee.organizational.supervisorId,
      currentSupervisorName: employee.organizational.supervisorName
    };
    setDraggedEmployee(dragData);
  };

  const handleDragEnd = () => {
    setDraggedEmployee(null);
    setDropTarget(null);
    setDragOverTarget(null);
  };

  const handleDragOver = (e: React.DragEvent, supervisorId: string) => {
    e.preventDefault();
    setDragOverTarget(supervisorId);
  };

  const handleDragLeave = () => {
    setDragOverTarget(null);
  };

  const handleDrop = (e: React.DragEvent, targetSupervisor: SupervisorCandidate) => {
    e.preventDefault();
    setDragOverTarget(null);

    if (!draggedEmployee || !targetSupervisor.canSupervise) return;

    // Check if this is a valid assignment
    if (draggedEmployee.employeeId === targetSupervisor.employeeId) {
      alert('Cannot assign employee to themselves');
      return;
    }

    if (draggedEmployee.currentSupervisorId === targetSupervisor.employeeId) {
      alert('Employee is already reporting to this supervisor');
      return;
    }

    // Create pending assignment
    const newAssignment: TeamAssignment = {
      employeeId: draggedEmployee.employeeId,
      fromSupervisorId: draggedEmployee.currentSupervisorId,
      toSupervisorId: targetSupervisor.employeeId,
      fromDepartment: draggedEmployee.department,
      toDepartment: targetSupervisor.department,
      effectiveDate: new Date().toISOString(),
      reason: 'Team restructure via Team Builder',
      approvedBy: 'current-user', // Would be actual user ID
      status: 'pending'
    };

    // Check if assignment already exists
    const existingIndex = pendingAssignments.findIndex(
      a => a.employeeId === draggedEmployee.employeeId
    );

    if (existingIndex >= 0) {
      // Update existing assignment
      const updated = [...pendingAssignments];
      updated[existingIndex] = newAssignment;
      setPendingAssignments(updated);
    } else {
      // Add new assignment
      setPendingAssignments([...pendingAssignments, newAssignment]);
    }

    setDraggedEmployee(null);
  };

  // Assignment Management
  const handleRemoveAssignment = (employeeId: string) => {
    setPendingAssignments(prev => prev.filter(a => a.employeeId !== employeeId));
  };

  const handleSaveAssignments = async () => {
    if (pendingAssignments.length === 0) return;

    try {
      setSaveLoading(true);
      
      // In a real implementation, this would save to backend
      for (const assignment of pendingAssignments) {
        const response = await onboardingService.createTeamAssignment(assignment);
        if (!response.success) {
          throw new Error(response.error || 'Failed to save assignment');
        }
      }

      if (onSave) {
        onSave(pendingAssignments);
      }

      // Clear pending assignments
      setPendingAssignments([]);
      
      // Reload team data to reflect changes
      await loadTeamData();
      
    } catch (err) {
      setError('Failed to save team assignments');
      console.error('Save error:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleClearAssignments = () => {
    setPendingAssignments([]);
  };

  // Get employee's pending assignment
  const getPendingAssignment = (employeeId: string): TeamAssignment | undefined => {
    return pendingAssignments.find(a => a.employeeId === employeeId);
  };

  // Get supervisor info
  const getSupervisorInfo = (supervisorId: string) => {
    return supervisors.find(s => s.employeeId === supervisorId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadTeamData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Team Builder</h2>
            <p className="text-gray-600 mt-1">Drag employees to reassign team structure</p>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === 'split' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('split')}
              >
                Split View
              </Button>
              <Button
                variant={viewMode === 'employees' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('employees')}
              >
                Employees
              </Button>
              <Button
                variant={viewMode === 'supervisors' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('supervisors')}
              >
                Supervisors
              </Button>
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </Button>

            {/* Action Buttons */}
            {pendingAssignments.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAssignments}
                  disabled={saveLoading}
                >
                  <Undo className="w-4 h-4 mr-1" />
                  Clear All
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveAssignments}
                  disabled={saveLoading}
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save Changes ({pendingAssignments.length})
                </Button>
              </>
            )}

            {onCancel && (
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Employee Filters */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Employee Filters</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search employees..."
                      value={filters.searchTerm}
                      onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 w-full"
                    />
                  </div>
                  
                  <select
                    value={filters.department}
                    onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Departments</option>
                    <option value="Research & Development">Research & Development</option>
                    <option value="Laboratory Operations">Laboratory Operations</option>
                    <option value="Clinical Services">Clinical Services</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Finance & Accounting">Finance & Accounting</option>
                  </select>

                  <select
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as EmployeeStatus }))}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="onboarding">Onboarding</option>
                    <option value="on_leave">On Leave</option>
                  </select>

                  <select
                    value={filters.level}
                    onChange={(e) => setFilters(prev => ({ ...prev, level: e.target.value as HierarchyLevel }))}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Levels</option>
                    <option value="Executive">Executive</option>
                    <option value="Director">Director</option>
                    <option value="Manager">Manager</option>
                    <option value="Senior Staff">Senior Staff</option>
                    <option value="Staff">Staff</option>
                    <option value="Junior Staff">Junior Staff</option>
                  </select>
                </div>
              </div>

              {/* Supervisor Filters */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Supervisor Filters</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search supervisors..."
                      value={supervisorFilter.searchTerm}
                      onChange={(e) => setSupervisorFilter(prev => ({ ...prev, searchTerm: e.target.value }))}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 w-full"
                    />
                  </div>
                  
                  <select
                    value={supervisorFilter.department}
                    onChange={(e) => setSupervisorFilter(prev => ({ ...prev, department: e.target.value }))}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Departments</option>
                    <option value="Research & Development">Research & Development</option>
                    <option value="Laboratory Operations">Laboratory Operations</option>
                    <option value="Clinical Services">Clinical Services</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Finance & Accounting">Finance & Accounting</option>
                  </select>

                  <select
                    value={supervisorFilter.minLevel}
                    onChange={(e) => setSupervisorFilter(prev => ({ ...prev, minLevel: e.target.value as HierarchyLevel }))}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="CEO">CEO+</option>
                    <option value="Executive">Executive+</option>
                    <option value="Director">Director+</option>
                    <option value="Manager">Manager+</option>
                    <option value="Senior Staff">Senior Staff+</option>
                    <option value="Staff">Staff+</option>
                  </select>

                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={supervisorFilter.showFullTeams}
                      onChange={(e) => setSupervisorFilter(prev => ({ ...prev, showFullTeams: e.target.checked }))}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Show Full Teams</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pending Changes Summary */}
      {pendingAssignments.length > 0 && (
        <div className="bg-yellow-50 border-b border-yellow-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Clock className="w-5 h-5 text-yellow-600 mr-2" />
              <span className="text-sm font-medium text-yellow-800">
                {pendingAssignments.length} pending team assignments
              </span>
            </div>
            <div className="text-sm text-yellow-700">
              Changes will take effect after saving
            </div>
          </div>
          
          <div className="mt-3 space-y-2">
            {pendingAssignments.map((assignment, index) => {
              const employee = employees.find(e => e.id === assignment.employeeId);
              const newSupervisor = getSupervisorInfo(assignment.toSupervisorId);
              const oldSupervisor = assignment.fromSupervisorId ? getSupervisorInfo(assignment.fromSupervisorId) : null;
              
              return (
                <div key={index} className="flex items-center justify-between bg-white rounded-lg p-3 border border-yellow-200">
                  <div className="flex items-center space-x-3">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium">
                      {employee ? `${employee.personalInfo.firstName} ${employee.personalInfo.lastName}` : 'Unknown Employee'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {newSupervisor ? newSupervisor.name : 'Unknown Supervisor'}
                    </span>
                    {assignment.fromDepartment !== assignment.toDepartment && (
                      <Badge color="blue" className="text-xs">
                        Dept. Change
                      </Badge>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveAssignment(assignment.employeeId)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        {viewMode === 'split' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Employees Column */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Employees ({filteredEmployees.length})
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search employees..."
                    value={filters.searchTerm}
                    onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredEmployees.map((employee) => {
                  const pendingAssignment = getPendingAssignment(employee.id);
                  const isDragging = draggedEmployee?.employeeId === employee.id;
                  
                  return (
                    <div
                      key={employee.id}
                      draggable
                      onDragStart={() => handleDragStart(employee)}
                      onDragEnd={handleDragEnd}
                      className={`border rounded-lg p-3 cursor-move transition-all ${
                        isDragging ? 'opacity-50 scale-95' : 'hover:shadow-md'
                      } ${pendingAssignment ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-white'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            {employee.personalInfo.photoUrl ? (
                              <img
                                src={employee.personalInfo.photoUrl}
                                alt={`${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-5 h-5 text-blue-600" />
                              </div>
                            )}
                            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                              employee.employment.status === 'active' ? 'bg-green-400' : 
                              employee.employment.status === 'onboarding' ? 'bg-blue-400' : 'bg-gray-400'
                            }`} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900">
                              {employee.personalInfo.firstName} {employee.personalInfo.lastName}
                            </h4>
                            <p className="text-xs text-gray-500">{employee.employment.position}</p>
                            <p className="text-xs text-gray-400">{employee.employment.department}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Badge>{employee.organizational.level}</Badge>
                          {pendingAssignment && (
                            <Badge color="yellow" className="text-xs">
                              Pending
                            </Badge>
                          )}
                        </div>
                      </div>

                      {pendingAssignment && (
                        <div className="mt-2 pt-2 border-t border-yellow-200">
                          <div className="flex items-center text-xs text-yellow-700">
                            <ArrowRight className="w-3 h-3 mr-1" />
                            Moving to {getSupervisorInfo(pendingAssignment.toSupervisorId)?.name || 'Unknown'}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Supervisors Column */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Supervisors ({filteredSupervisors.filter(s => s.canSupervise).length} available)
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search supervisors..."
                    value={supervisorFilter.searchTerm}
                    onChange={(e) => setSupervisorFilter(prev => ({ ...prev, searchTerm: e.target.value }))}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredSupervisors.map((supervisor) => {
                  const isDropTarget = dragOverTarget === supervisor.employeeId;
                  const canDrop = draggedEmployee && supervisor.canSupervise && 
                                 draggedEmployee.employeeId !== supervisor.employeeId &&
                                 draggedEmployee.currentSupervisorId !== supervisor.employeeId;
                  
                  return (
                    <div
                      key={supervisor.id}
                      onDragOver={(e) => canDrop ? handleDragOver(e, supervisor.employeeId) : undefined}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => canDrop ? handleDrop(e, supervisor) : undefined}
                      className={`border rounded-lg p-3 transition-all ${
                        isDropTarget && canDrop ? 'border-green-400 bg-green-50' : 
                        supervisor.canSupervise ? 'border-gray-200 bg-white' : 'border-gray-200 bg-gray-50'
                      } ${canDrop ? 'cursor-pointer' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            {supervisor.photoUrl ? (
                              <img
                                src={supervisor.photoUrl}
                                alt={supervisor.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                                <Users className="w-5 h-5 text-purple-600" />
                              </div>
                            )}
                            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                              supervisor.canSupervise ? 'bg-green-400' : 'bg-gray-400'
                            }`} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900">{supervisor.name}</h4>
                            <p className="text-xs text-gray-500">{supervisor.title}</p>
                            <p className="text-xs text-gray-400">{supervisor.department}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <Badge color={supervisor.canSupervise ? 'green' : 'gray'}>
                            {supervisor.level}
                          </Badge>
                          <div className="text-xs text-gray-500 mt-1">
                            {supervisor.currentTeamSize}/{supervisor.maxTeamSize} team
                          </div>
                        </div>
                      </div>

                      {!supervisor.canSupervise && supervisor.reasonsCannotSupervise.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <div className="text-xs text-gray-500">
                            Cannot supervise: {supervisor.reasonsCannotSupervise.join(', ')}
                          </div>
                        </div>
                      )}

                      {isDropTarget && canDrop && (
                        <div className="mt-2 pt-2 border-t border-green-200">
                          <div className="flex items-center text-xs text-green-700">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Drop to assign {draggedEmployee?.name}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : viewMode === 'employees' ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                All Employees ({filteredEmployees.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEmployees.map((employee) => (
                <EmployeeProfileCard
                  key={employee.id}
                  employee={employee}
                  variant="compact"
                  showActions={false}
                />
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                All Supervisors ({filteredSupervisors.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSupervisors.map((supervisor) => {
                // Convert supervisor to employee profile format for the card
                const supervisorProfile: EmployeeProfile = {
                  id: supervisor.employeeId,
                  personalInfo: {
                    firstName: supervisor.name.split(' ')[0] || '',
                    lastName: supervisor.name.split(' ').slice(1).join(' ') || '',
                    email: supervisor.email,
                    phone: supervisor.phone,
                    photoUrl: supervisor.photoUrl
                  },
                  employment: {
                    employeeId: supervisor.employeeId,
                    position: supervisor.title,
                    department: supervisor.department,
                    startDate: supervisor.startDate,
                    employmentType: 'full_time',
                    status: supervisor.status,
                    location: supervisor.location,
                    workSchedule: {
                      type: 'standard',
                      hoursPerWeek: 40,
                      workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
                    }
                  },
                  organizational: {
                    supervisorId: supervisor.supervisorId,
                    directReports: [],
                    level: supervisor.level,
                    orgPath: []
                  },
                  performance: {},
                  attendance: {
                    daysPresent: 0,
                    daysAbsent: 0,
                    attendanceRate: 100,
                    lastThirtyDays: []
                  }
                };

                return (
                  <div key={supervisor.id} className="relative">
                    <EmployeeProfileCard
                      employee={supervisorProfile}
                      variant="compact"
                      showActions={false}
                    />
                    <div className="absolute top-2 right-2">
                      <Badge color={supervisor.canSupervise ? 'green' : 'gray'} className="text-xs">
                        {supervisor.currentTeamSize}/{supervisor.maxTeamSize}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Drag Instructions */}
      {draggedEmployee && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          <div className="text-sm">
            Dragging {draggedEmployee.name} - Drop on available supervisor to reassign
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamBuilder; 