import React, { useState, useEffect } from 'react';
import { 
  Grid, 
  Shield, 
  Save, 
  RotateCcw, 
  Filter, 
  Search, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Info,
  AlertCircle,
  X,
  Download,
  Upload,
  Settings,
  Users,
  Lock,
  Unlock,
  Copy,
  Trash2
} from 'lucide-react';
import { 
  AdminRole, 
  PermissionMatrix as PermissionMatrixType,
  PermissionDefinition,
  PermissionMatrixCell,
  RoleCategory,
  UserPermissions
} from '../types/adminTypes';
import { permissionMatrixService } from '../services/userManagementService';

interface PermissionMatrixProps {
  className?: string;
}

const PermissionMatrix: React.FC<PermissionMatrixProps> = ({ className = '' }) => {
  const [matrix, setMatrix] = useState<PermissionMatrixType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [changes, setChanges] = useState<PermissionMatrixCell[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<string>('ALL');
  const [showOnlyChanged, setShowOnlyChanged] = useState(false);
  const [showRoleFilter, setShowRoleFilter] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(new Set());
  const [showPermissionDetails, setShowPermissionDetails] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<PermissionDefinition | null>(null);

  useEffect(() => {
    loadMatrix();
  }, []);

  const loadMatrix = async () => {
    try {
      setLoading(true);
      const matrixData = await permissionMatrixService.getPermissionMatrix();
      setMatrix(matrixData);
      setSelectedRoles(new Set(matrixData.roles.map(r => r.id)));
    } catch (err) {
      setError('Failed to load permission matrix');
      console.error('Error loading matrix:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (roleId: string, permissionId: string, granted: boolean) => {
    if (!matrix) return;

    // Find or create the change
    const existingChangeIndex = changes.findIndex(
      c => c.roleId === roleId && c.permissionId === permissionId
    );

    const newChange: PermissionMatrixCell = {
      roleId,
      permissionId,
      granted,
      inherited: false,
      source: undefined
    };

    if (existingChangeIndex >= 0) {
      const updatedChanges = [...changes];
      updatedChanges[existingChangeIndex] = newChange;
      setChanges(updatedChanges);
    } else {
      setChanges([...changes, newChange]);
    }

    // Update the matrix locally for immediate feedback
    const updatedMatrix = { ...matrix };
    const roleIndex = updatedMatrix.roles.findIndex(r => r.id === roleId);
    const permissionIndex = updatedMatrix.permissions.findIndex(p => p.id === permissionId);
    
    if (roleIndex >= 0 && permissionIndex >= 0) {
      updatedMatrix.matrix[roleIndex][permissionIndex] = {
        ...updatedMatrix.matrix[roleIndex][permissionIndex],
        granted
      };
      setMatrix(updatedMatrix);
    }
  };

  const saveChanges = async () => {
    if (!matrix || changes.length === 0) return;

    try {
      setSaving(true);
      await permissionMatrixService.updatePermissionMatrix(changes);
      setChanges([]);
      await loadMatrix(); // Reload to get the latest state
    } catch (err) {
      setError('Failed to save changes');
      console.error('Error saving changes:', err);
    } finally {
      setSaving(false);
    }
  };

  const discardChanges = () => {
    setChanges([]);
    loadMatrix();
  };

  const bulkUpdateRole = (roleId: string, granted: boolean) => {
    if (!matrix) return;

    const rolePermissions = matrix.permissions.map(permission => ({
      roleId,
      permissionId: permission.id,
      granted,
      inherited: false,
      source: undefined
    }));

    setChanges([...changes.filter(c => c.roleId !== roleId), ...rolePermissions]);

    // Update matrix locally
    const updatedMatrix = { ...matrix };
    const roleIndex = updatedMatrix.roles.findIndex(r => r.id === roleId);
    
    if (roleIndex >= 0) {
      updatedMatrix.matrix[roleIndex] = updatedMatrix.matrix[roleIndex].map(cell => ({
        ...cell,
        granted
      }));
      setMatrix(updatedMatrix);
    }
  };

  const bulkUpdatePermission = (permissionId: string, granted: boolean) => {
    if (!matrix) return;

    const permissionChanges = matrix.roles.map(role => ({
      roleId: role.id,
      permissionId,
      granted,
      inherited: false,
      source: undefined
    }));

    setChanges([...changes.filter(c => c.permissionId !== permissionId), ...permissionChanges]);

    // Update matrix locally
    const updatedMatrix = { ...matrix };
    const permissionIndex = updatedMatrix.permissions.findIndex(p => p.id === permissionId);
    
    if (permissionIndex >= 0) {
      updatedMatrix.matrix.forEach(row => {
        row[permissionIndex] = {
          ...row[permissionIndex],
          granted
        };
      });
      setMatrix(updatedMatrix);
    }
  };

  const toggleRoleSelection = (roleId: string) => {
    const newSelection = new Set(selectedRoles);
    if (newSelection.has(roleId)) {
      newSelection.delete(roleId);
    } else {
      newSelection.add(roleId);
    }
    setSelectedRoles(newSelection);
  };

  const selectAllRoles = () => {
    if (!matrix) return;
    setSelectedRoles(new Set(matrix.roles.map(r => r.id)));
  };

  const deselectAllRoles = () => {
    setSelectedRoles(new Set());
  };

  const exportMatrix = () => {
    if (!matrix) return;

    const csvData = [
      ['Role', ...matrix.permissions.map(p => p.name)],
      ...matrix.roles.map((role, roleIndex) => [
        role.displayName,
        ...matrix.matrix[roleIndex].map(cell => cell.granted ? 'Yes' : 'No')
      ])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'permission_matrix.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredPermissions = matrix?.permissions.filter(permission => {
    const matchesSearch = permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         permission.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || permission.category === selectedCategory;
    const matchesRiskLevel = selectedRiskLevel === 'ALL' || permission.riskLevel === selectedRiskLevel;
    
    return matchesSearch && matchesCategory && matchesRiskLevel;
  }) || [];

  const filteredRoles = matrix?.roles.filter(role => selectedRoles.has(role.id)) || [];

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'text-green-600 bg-green-50';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50';
      case 'HIGH': return 'text-orange-600 bg-orange-50';
      case 'CRITICAL': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Basic Operations': return 'bg-blue-100 text-blue-800';
      case 'Administrative': return 'bg-red-100 text-red-800';
      case 'Clinical': return 'bg-green-100 text-green-800';
      case 'Laboratory': return 'bg-purple-100 text-purple-800';
      case 'Research': return 'bg-orange-100 text-orange-800';
      case 'Specialized': return 'bg-pink-100 text-pink-800';
      case 'Development': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPermissionValue = (roleId: string, permissionId: string): boolean => {
    if (!matrix) return false;
    
    const roleIndex = matrix.roles.findIndex(r => r.id === roleId);
    const permissionIndex = matrix.permissions.findIndex(p => p.id === permissionId);
    
    if (roleIndex >= 0 && permissionIndex >= 0) {
      return matrix.matrix[roleIndex][permissionIndex].granted;
    }
    
    return false;
  };

  const hasChanges = (roleId: string, permissionId: string): boolean => {
    return changes.some(c => c.roleId === roleId && c.permissionId === permissionId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!matrix) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No permission matrix data available</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Permission Matrix</h2>
          <p className="text-gray-600">Visual interface for managing permissions across roles</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportMatrix}
            className="btn btn-outline flex items-center gap-2"
          >
            <Download size={16} />
            Export CSV
          </button>
          {changes.length > 0 && (
            <>
              <button
                onClick={discardChanges}
                className="btn btn-outline flex items-center gap-2"
              >
                <RotateCcw size={16} />
                Discard ({changes.length})
              </button>
              <button
                onClick={saveChanges}
                disabled={saving}
                className="btn btn-primary flex items-center gap-2"
              >
                <Save size={16} />
                {saving ? 'Saving...' : `Save Changes (${changes.length})`}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
          <AlertTriangle className="text-red-600" size={20} />
          <span className="text-red-800">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-600 hover:text-red-800"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search permissions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Categories</option>
              <option value="Basic Operations">Basic Operations</option>
              <option value="Administrative">Administrative</option>
              <option value="Clinical">Clinical</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Research">Research</option>
              <option value="Specialized">Specialized</option>
              <option value="Development">Development</option>
            </select>
            <select
              value={selectedRiskLevel}
              onChange={(e) => setSelectedRiskLevel(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="LOW">Low Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="CRITICAL">Critical Risk</option>
            </select>
            <button
              onClick={() => setShowRoleFilter(!showRoleFilter)}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter size={16} />
            </button>
          </div>
        </div>

        {/* Role Filter */}
        {showRoleFilter && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900">Visible Roles</h4>
              <div className="flex gap-2">
                <button
                  onClick={selectAllRoles}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Select All
                </button>
                <button
                  onClick={deselectAllRoles}
                  className="text-sm text-gray-600 hover:text-gray-800"
                >
                  Deselect All
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {matrix.roles.map(role => (
                <label key={role.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.has(role.id)}
                    onChange={() => toggleRoleSelection(role.id)}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">{role.displayName}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Matrix Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Permissions</p>
              <p className="text-2xl font-bold text-gray-900">{matrix.permissions.length}</p>
            </div>
            <Shield className="text-blue-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Roles</p>
              <p className="text-2xl font-bold text-green-600">{matrix.roles.filter(r => r.isActive).length}</p>
            </div>
            <Users className="text-green-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Changes</p>
              <p className="text-2xl font-bold text-orange-600">{changes.length}</p>
            </div>
            <Settings className="text-orange-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical Permissions</p>
              <p className="text-2xl font-bold text-red-600">{matrix.permissions.filter(p => p.riskLevel === 'CRITICAL').length}</p>
            </div>
            <AlertTriangle className="text-red-600" size={24} />
          </div>
        </div>
      </div>

      {/* Permission Matrix Grid */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Permission Matrix ({filteredPermissions.length} permissions × {filteredRoles.length} roles)
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                  Permission
                </th>
                {filteredRoles.map(role => (
                  <th key={role.id} className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200 min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <span className="truncate max-w-[100px]" title={role.displayName}>
                        {role.displayName}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => bulkUpdateRole(role.id, true)}
                          className="text-xs text-green-600 hover:text-green-800"
                          title="Grant all permissions to this role"
                        >
                          <CheckCircle size={12} />
                        </button>
                        <button
                          onClick={() => bulkUpdateRole(role.id, false)}
                          className="text-xs text-red-600 hover:text-red-800"
                          title="Revoke all permissions from this role"
                        >
                          <XCircle size={12} />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPermissions.map(permission => (
                <tr key={permission.id} className="hover:bg-gray-50">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 border-r border-gray-200 hover:bg-gray-50">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{permission.name}</span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(permission.category)}`}>
                            {permission.category}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRiskLevelColor(permission.riskLevel)}`}>
                            {permission.riskLevel}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{permission.description}</p>
                        {permission.dependencies && permission.dependencies.length > 0 && (
                          <p className="text-xs text-orange-600 mt-1">
                            Requires: {permission.dependencies.join(', ')}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => bulkUpdatePermission(permission.id, true)}
                          className="text-xs text-green-600 hover:text-green-800"
                          title="Grant this permission to all roles"
                        >
                          <CheckCircle size={12} />
                        </button>
                        <button
                          onClick={() => bulkUpdatePermission(permission.id, false)}
                          className="text-xs text-red-600 hover:text-red-800"
                          title="Revoke this permission from all roles"
                        >
                          <XCircle size={12} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPermission(permission);
                            setShowPermissionDetails(true);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-800"
                          title="View permission details"
                        >
                          <Info size={12} />
                        </button>
                      </div>
                    </div>
                  </td>
                  {filteredRoles.map(role => (
                    <td key={role.id} className="px-2 py-3 text-center border-r border-gray-200">
                      <div className="flex items-center justify-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={getPermissionValue(role.id, permission.id)}
                            onChange={(e) => handlePermissionChange(role.id, permission.id, e.target.checked)}
                            className="sr-only"
                          />
                          <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                            getPermissionValue(role.id, permission.id)
                              ? 'bg-green-500 border-green-500'
                              : 'bg-white border-gray-300'
                          } ${
                            hasChanges(role.id, permission.id) ? 'ring-2 ring-blue-500' : ''
                          }`}>
                            {getPermissionValue(role.id, permission.id) && (
                              <CheckCircle className="text-white" size={12} />
                            )}
                          </div>
                        </label>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permission Details Modal */}
      {showPermissionDetails && selectedPermission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Permission Details</h3>
                <button
                  onClick={() => setShowPermissionDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Basic Information</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Name:</span>
                      <p className="text-sm text-gray-900">{selectedPermission.name}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Category:</span>
                      <p className="text-sm text-gray-900">{selectedPermission.category}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Risk Level:</span>
                      <span className={`text-sm font-medium ${getRiskLevelColor(selectedPermission.riskLevel).split(' ')[0]}`}>
                        {selectedPermission.riskLevel}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">ID:</span>
                      <p className="text-sm text-gray-900 font-mono">{selectedPermission.id}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-sm text-gray-600">{selectedPermission.description}</p>
                </div>

                {selectedPermission.dependencies && selectedPermission.dependencies.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Dependencies</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedPermission.dependencies.map(dep => (
                        <span key={dep} className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Role Assignment</h4>
                  <div className="space-y-2">
                    {matrix.roles.map(role => (
                      <div key={role.id} className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">{role.displayName}</span>
                        <div className="flex items-center gap-2">
                          {getPermissionValue(role.id, selectedPermission.id) ? (
                            <CheckCircle className="text-green-600" size={16} />
                          ) : (
                            <XCircle className="text-red-600" size={16} />
                          )}
                          <span className="text-sm text-gray-500">
                            {getPermissionValue(role.id, selectedPermission.id) ? 'Granted' : 'Revoked'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionMatrix; 