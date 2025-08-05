import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  CheckCircle, 
  Calendar, 
  User, 
  Microscope,
  Clock,
  AlertCircle,
  Zap,
  Download,
  MoreHorizontal,
  ExternalLink,
  Crown,
  Stethoscope,
  Building,
  QrCode,
  Award,
  MapPin,
  Users
} from 'lucide-react';
import { OPUSession, OPUFilters, OPU_STATUSES, SESSION_RESULTS, ANIMAL_ROLES, PROCEDURE_TYPES, SERVICE_TYPES } from '../types/opuTypes';

interface OPUTableProps {
  sessions: OPUSession[];
  loading?: boolean;
  onViewSession: (session: OPUSession) => void;
  onEditSession: (session: OPUSession) => void;
  onCompleteSession: (session: OPUSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

const OPUTable: React.FC<OPUTableProps> = ({
  sessions,
  loading = false,
  onViewSession,
  onEditSession,
  onCompleteSession,
  onDeleteSession
}) => {
  const [filters, setFilters] = useState<OPUFilters>({
    searchTerm: '',
    donorId: '',
    // Step 3: Enhanced filtering with internal numbers
    donorInternalNumber: '',
    animalRole: '',
    branchId: '',
    protocolId: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    operatorId: '',
    // Step 3: New filter fields
    performedBy: '',
    verifiedBy: '',
    serviceId: '',
    procedureType: '',
    sessionResult: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortField, setSortField] = useState<keyof OPUSession>('sessionDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);

  // Step 3: Enhanced filtering with internal number support
  const filteredSessions = sessions.filter(session => {
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matches = session.sessionId.toLowerCase().includes(searchLower) ||
                     session.donorInfo?.name.toLowerCase().includes(searchLower) ||
                     session.donorInternalNumber?.toLowerCase().includes(searchLower) ||
                     session.donorInfo?.internalNumber?.toLowerCase().includes(searchLower);
      if (!matches) return false;
    }
    
    if (filters.donorId && session.donorId !== filters.donorId) return false;
    if (filters.donorInternalNumber && session.donorInternalNumber !== filters.donorInternalNumber) return false;
    if (filters.animalRole && session.animalRole !== filters.animalRole) return false;
    if (filters.branchId && session.branchId !== filters.branchId) return false;
    if (filters.status && session.status !== filters.status) return false;
    if (filters.sessionResult && session.sessionResult !== filters.sessionResult) return false;
    if (filters.dateFrom && session.sessionDate < filters.dateFrom) return false;
    if (filters.dateTo && session.sessionDate > filters.dateTo) return false;
    if (filters.operatorId && session.operatorId !== filters.operatorId) return false;
    if (filters.performedBy && session.performedBy !== filters.performedBy) return false;
    if (filters.verifiedBy && session.verifiedBy !== filters.verifiedBy) return false;
    if (filters.serviceId && session.serviceId !== filters.serviceId) return false;
    if (filters.procedureType && session.procedureType !== filters.procedureType) return false;
    
    return true;
  });

  // Sort sessions
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (field: keyof OPUSession) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectSession = (sessionId: string) => {
    setSelectedSessions(prev => 
      prev.includes(sessionId) 
        ? prev.filter(id => id !== sessionId)
        : [...prev, sessionId]
    );
  };

  const handleSelectAll = () => {
    if (selectedSessions.length === sortedSessions.length) {
      setSelectedSessions([]);
    } else {
      setSelectedSessions(sortedSessions.map(s => s.id));
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      SCHEDULED: 'bg-blue-100 text-blue-800',
      IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-gray-100 text-gray-800',
      FAILED: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors]}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const getResultBadge = (result: string) => {
    const resultColors = {
      EXCELLENT: 'bg-emerald-100 text-emerald-800',
      GOOD: 'bg-green-100 text-green-800',
      FAIR: 'bg-yellow-100 text-yellow-800',
      POOR: 'bg-orange-100 text-orange-800',
      FAILED: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${resultColors[result as keyof typeof resultColors]}`}>
        {result}
      </span>
    );
  };

  // Step 3: Enhanced role and service type badges
  const getRoleBadge = (role: string) => {
    const roleColors = {
      DONOR: 'bg-purple-100 text-purple-800',
      RECIPIENT: 'bg-green-100 text-green-800',
      SIRE: 'bg-blue-100 text-blue-800',
      BREEDING: 'bg-pink-100 text-pink-800',
      OTHER: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleColors[role as keyof typeof roleColors]}`}>
        {role}
      </span>
    );
  };

  const getServiceBadge = (service: string) => {
    const serviceColors = {
      OPU_STANDARD: 'bg-blue-100 text-blue-800',
      OPU_PREMIUM: 'bg-purple-100 text-purple-800',
      OPU_RESEARCH: 'bg-orange-100 text-orange-800',
      OPU_SUPEROVULATION: 'bg-indigo-100 text-indigo-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${serviceColors[service as keyof typeof serviceColors]}`}>
        {service.replace('OPU_', '').replace('_', ' ')}
      </span>
    );
  };

  const calculateViableOocytes = (session: OPUSession) => {
    return session.oocytesGradeA + session.oocytesGradeB;
  };

  const calculateSuccessRate = (session: OPUSession) => {
    const total = session.oocytesRetrieved;
    const viable = calculateViableOocytes(session);
    return total > 0 ? ((viable / total) * 100).toFixed(1) : '0';
  };

  // Navigation functions for linked entities
  const navigateToAnimal = (animalId: string, internalNumber?: string) => {
    window.open(`/animal/${animalId}${internalNumber ? `?internalNumber=${internalNumber}` : ''}`, '_blank');
  };

  const navigateToEmployee = (employeeId: string) => {
    window.open(`/employee/${employeeId}`, '_blank');
  };

  // Step 3: Enhanced Animal badge chip with internal number priority
  const AnimalBadge = ({ animal, donorId, internalNumber }: { animal: any, donorId: string, internalNumber?: string }) => (
    <div className="group relative">
      <button
        onClick={() => navigateToAnimal(donorId, internalNumber)}
        className="flex items-center space-x-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition-colors"
      >
        {internalNumber ? (
          <>
            <QrCode className="h-3 w-3" />
            <span className="text-xs font-mono font-semibold">{internalNumber}</span>
            <span className="text-xs text-gray-600">({animal?.name || 'Unknown'})</span>
          </>
        ) : (
          <>
            <Crown className="h-3 w-3" />
            <span className="text-xs font-medium">{animal?.name || 'Unknown'}</span>
          </>
        )}
        <ExternalLink className="h-3 w-3 opacity-60" />
      </button>
      
      {/* Hover tooltip */}
      <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
          <div className="font-medium">{animal?.name || 'Unknown Animal'}</div>
          <div className="text-gray-300">Internal #: {internalNumber || 'Not assigned'}</div>
          <div className="text-gray-300">ID: {animal?.animalID || donorId}</div>
          <div className="text-gray-300">Species: {animal?.species || 'Holstein'}</div>
          <div className="text-gray-300">Breed: {animal?.breed || 'Holstein'}</div>
          {animal?.role && <div className="text-gray-300">Role: {animal.role}</div>}
          {animal?.branchName && <div className="text-gray-300">Branch: {animal.branchName}</div>}
        </div>
      </div>
    </div>
  );

  // Step 3: Enhanced Employee badge with HR integration
  const EmployeeBadge = ({ employee, employeeId, type }: { employee: any, employeeId: string, type: 'operator' | 'technician' }) => (
    <div className="group relative">
      <button
        onClick={() => navigateToEmployee(employeeId)}
        className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-colors ${
          type === 'operator' 
            ? 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200'
            : 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200'
        }`}
      >
        {type === 'operator' ? <Stethoscope className="h-3 w-3" /> : <User className="h-3 w-3" />}
        <span className="text-xs font-medium">{employee?.fullName || employee?.name || 'Unknown'}</span>
        <ExternalLink className="h-3 w-3 opacity-60" />
      </button>
      
      {/* Hover tooltip */}
      <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
          <div className="font-medium">{employee?.fullName || employee?.name || `Unknown ${type}`}</div>
          <div className="text-gray-300">ID: {employee?.employeeId || 'N/A'}</div>
          <div className="text-gray-300">Role: {employee?.title || (type === 'operator' ? 'Primary Operator' : 'Technician')}</div>
          <div className="text-gray-300">Dept: {employee?.department || 'Clinical Operations'}</div>
          <div className="text-gray-300">Spec: {employee?.specialization || 'Reproduction'}</div>
          {employee?.branchName && <div className="text-gray-300">Branch: {employee.branchName}</div>}
          {employee?.level && <div className="text-gray-300">Level: {employee.level}</div>}
        </div>
      </div>
    </div>
  );

  // Protocol badge component
  const ProtocolBadge = ({ protocol }: { protocol: any }) => (
    <div className="group relative">
      <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg border border-gray-200">
        <Building className="h-3 w-3" />
        <span className="text-xs font-medium">{protocol?.name || 'Standard Protocol'}</span>
      </div>
      
      {/* Hover tooltip */}
      <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
          <div className="font-medium">{protocol?.name || 'Standard Protocol'}</div>
          <div className="text-gray-300">Type: {protocol?.type || 'OPU'}</div>
          <div className="text-gray-300">Duration: {protocol?.duration || '60'} min</div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          OPU Sessions
          <span className="text-sm text-blue-600 ml-2">(Internal Number Integrated)</span>
        </h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors ${
              showFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : ''
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
          
          <button className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Step 3: Enhanced Search Bar with internal number search */}
      <div className="relative">
        <QrCode className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
        <input
          type="text"
          placeholder="Search by internal number, session ID, or donor name..."
          value={filters.searchTerm}
          onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Step 3: Enhanced Advanced Filters */}
      {showFilters && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
          <div className="text-sm font-medium text-gray-700 mb-3">Advanced Filters</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Step 3: Internal Number Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <QrCode className="h-3 w-3 inline mr-1" />
                Internal Number
              </label>
              <input
                type="text"
                placeholder="Enter internal number..."
                value={filters.donorInternalNumber}
                onChange={(e) => setFilters({ ...filters, donorInternalNumber: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Step 3: Animal Role Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Crown className="h-3 w-3 inline mr-1" />
                Animal Role
              </label>
              <select
                value={filters.animalRole}
                onChange={(e) => setFilters({ ...filters, animalRole: e.target.value as any })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Roles</option>
                {ANIMAL_ROLES.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            {/* Step 3: Branch Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Building className="h-3 w-3 inline mr-1" />
                Branch
              </label>
              <select
                value={filters.branchId}
                onChange={(e) => setFilters({ ...filters, branchId: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Branches</option>
                <option value="br1">Main Branch</option>
                <option value="br2">Research Branch</option>
                <option value="br3">Northern Branch</option>
              </select>
            </div>

            {/* Step 3: Service Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Award className="h-3 w-3 inline mr-1" />
                Service Type
              </label>
              <select
                value={filters.serviceId}
                onChange={(e) => setFilters({ ...filters, serviceId: e.target.value as any })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Services</option>
                {SERVICE_TYPES.map(service => (
                  <option key={service} value={service}>{service.replace('OPU_', '').replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            {/* Step 3: Procedure Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Microscope className="h-3 w-3 inline mr-1" />
                Procedure Type
              </label>
              <select
                value={filters.procedureType}
                onChange={(e) => setFilters({ ...filters, procedureType: e.target.value as any })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Procedures</option>
                {PROCEDURE_TYPES.map(procedure => (
                  <option key={procedure} value={procedure}>{procedure.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            {/* Step 3: Technician Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Users className="h-3 w-3 inline mr-1" />
                Technician
              </label>
              <select
                value={filters.performedBy}
                onChange={(e) => setFilters({ ...filters, performedBy: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Technicians</option>
                <option value="emp1">Dr. Sarah Al-Ahmed</option>
                <option value="emp2">Dr. Ahmed Al-Rashid</option>
                <option value="emp3">Fatima Al-Zahra</option>
              </select>
            </div>

            {/* Existing filters */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                {OPU_STATUSES.map(status => (
                  <option key={status} value={status}>{status.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Result</label>
              <select
                value={filters.sessionResult}
                onChange={(e) => setFilters({ ...filters, sessionResult: e.target.value as any })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Results</option>
                {SESSION_RESULTS.map(result => (
                  <option key={result} value={result}>{result}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => setFilters({
                searchTerm: '',
                donorId: '',
                donorInternalNumber: '',
                animalRole: '',
                branchId: '',
                protocolId: '',
                status: '',
                dateFrom: '',
                dateTo: '',
                operatorId: '',
                performedBy: '',
                verifiedBy: '',
                serviceId: '',
                procedureType: '',
                sessionResult: ''
              })}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Clear All Filters
            </button>
            <div className="text-sm text-gray-600">
              {Object.values(filters).filter(v => v).length} active filters
            </div>
          </div>
        </div>
      )}

      {/* Summary Info */}
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {sortedSessions.length} of {sessions.length} sessions
          {selectedSessions.length > 0 && (
            <span className="ml-2 text-blue-600 font-medium">
              ({selectedSessions.length} selected)
            </span>
          )}
        </div>

        {selectedSessions.length > 0 && (
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors">
              Bulk Export
            </button>
            <button className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors">
              Cancel Selected
            </button>
          </div>
        )}
      </div>

      {/* Step 3: Enhanced Sessions Table */}
      <div className="mt-4">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedSessions.length === sortedSessions.length && sortedSessions.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('sessionId')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Session ID</span>
                    {sortField === 'sessionId' && (
                      <span className="text-blue-500">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('sessionDate')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    {sortField === 'sessionDate' && (
                      <span className="text-blue-500">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                {/* Step 3: Enhanced Animal Column with Internal Number Priority */}
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('donorInternalNumber')}
                >
                  <div className="flex items-center space-x-1">
                    <QrCode className="h-3 w-3" />
                    <span>Animal (Internal #)</span>
                    {sortField === 'donorInternalNumber' && (
                      <span className="text-blue-500">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                {/* Step 3: Enhanced Team Column with HR Integration */}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center space-x-1">
                    <Users className="h-3 w-3" />
                    <span>Team (HR)</span>
                  </div>
                </th>
                {/* Step 3: Service & Procedure Column */}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center space-x-1">
                    <Award className="h-3 w-3" />
                    <span>Service</span>
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Protocol
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Oocytes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Success
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedSessions.map((session) => (
                <tr key={session.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedSessions.includes(session.id)}
                      onChange={() => handleSelectSession(session.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Microscope className="h-4 w-4 text-blue-500 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{session.sessionId}</div>
                        <div className="text-sm text-gray-500">{session.protocolInfo?.name || 'Standard Protocol'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm text-gray-900">{new Date(session.sessionDate).toLocaleDateString()}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {session.sessionStartTime}
                        </div>
                      </div>
                    </div>
                  </td>
                  {/* Step 3: Enhanced Animal Cell with Internal Number Priority */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <AnimalBadge 
                        animal={session.donorInfo} 
                        donorId={session.donorId}
                        internalNumber={session.donorInternalNumber}
                      />
                      <div className="flex items-center space-x-2">
                        {session.animalRole && getRoleBadge(session.animalRole)}
                        {session.donorInfo?.branchName && (
                          <span className="text-xs text-gray-500 flex items-center">
                            <Building className="h-3 w-3 mr-1" />
                            {session.donorInfo.branchName}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  {/* Step 3: Enhanced Team Cell with HR Integration */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-2">
                      {session.primaryTechnician && (
                        <EmployeeBadge 
                          employee={session.primaryTechnician} 
                          employeeId={session.performedBy}
                          type="operator"
                        />
                      )}
                      {session.secondaryTechnician && (
                        <EmployeeBadge 
                          employee={session.secondaryTechnician} 
                          employeeId={session.verifiedBy || ''}
                          type="technician"
                        />
                      )}
                    </div>
                  </td>
                  {/* Step 3: Service & Procedure Cell */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      {session.serviceId && getServiceBadge(session.serviceId)}
                      {session.procedureType && (
                        <div className="text-xs text-gray-500">{session.procedureType.replace('_', ' ')}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ProtocolBadge protocol={session.protocolInfo} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      {getStatusBadge(session.status)}
                      {session.sessionResult && getResultBadge(session.sessionResult)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      Total: <span className="font-medium">{session.oocytesRetrieved}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      A: {session.oocytesGradeA} | B: {session.oocytesGradeB} | C: {session.oocytesGradeC}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <span className="font-medium">{calculateSuccessRate(session)}%</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Viable: {calculateViableOocytes(session)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onViewSession(session)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onEditSession(session)}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {session.status === 'SCHEDULED' && (
                        <button
                          onClick={() => onCompleteSession(session)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sortedSessions.length === 0 && (
          <div className="text-center py-12">
            <Microscope className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No OPU sessions found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filters.searchTerm || filters.status || filters.dateFrom ? 
                'Try adjusting your filters or search terms.' :
                'Get started by creating your first OPU session.'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OPUTable; 