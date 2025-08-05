import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  Shield, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  MoreVertical,
  UserCheck,
  Clock,
  MapPin,
  Wifi,
  Key,
  Eye,
  EyeOff,
  Save,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  AdminRole, 
  RoleCategory, 
  UserPermissions, 
  ModuleAccessConfig,
  DataFilterConfig,
  CreateRoleForm,
  UpdateRoleForm,
  RoleRestriction,
  FilterOperator
} from '../types/adminTypes';
import { roleManagementService } from '../services/userManagementService';

interface RoleManagementProps {
  className?: string;
}

const RoleManagement: React.FC<RoleManagementProps> = ({ className = '' }) => {
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<AdminRole | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCloneModal, setShowCloneModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<RoleCategory | 'ALL'>('ALL');
  const [filterActive, setFilterActive] = useState<boolean | 'ALL'>('ALL');
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      const rolesData = await roleManagementService.getRoles();
      setRoles(rolesData);
    } catch (err) {
      setError('Failed to load roles');
      console.error('Error loading roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = async (roleData: CreateRoleForm) => {
    try {
      await roleManagementService.createRole(roleData);
      await loadRoles();
      setShowCreateModal(false);
    } catch (err) {
      setError('Failed to create role');
      console.error('Error creating role:', err);
    }
  };

  const handleUpdateRole = async (roleData: UpdateRoleForm) => {
    try {
      await roleManagementService.updateRole(roleData);
      await loadRoles();
      setShowEditModal(false);
      setSelectedRole(null);
    } catch (err) {
      setError('Failed to update role');
      console.error('Error updating role:', err);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      await roleManagementService.deleteRole(roleId);
      await loadRoles();
      setShowDeleteModal(false);
      setSelectedRole(null);
    } catch (err) {
      setError('Failed to delete role');
      console.error('Error deleting role:', err);
    }
  };

  const handleCloneRole = async (roleId: string, newName: string) => {
    try {
      await roleManagementService.cloneRole(roleId, newName);
      await loadRoles();
      setShowCloneModal(false);
      setSelectedRole(null);
    } catch (err) {
      setError('Failed to clone role');
      console.error('Error cloning role:', err);
    }
  };

  const toggleRoleExpansion = (roleId: string) => {
    const newExpanded = new Set(expandedRoles);
    if (newExpanded.has(roleId)) {
      newExpanded.delete(roleId);
    } else {
      newExpanded.add(roleId);
    }
    setExpandedRoles(newExpanded);
  };

  const filteredRoles = roles.filter(role => {
    const matchesSearch = role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         role.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         role.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'ALL' || role.category === filterCategory;
    const matchesActive = filterActive === 'ALL' || role.isActive === filterActive;
    
    return matchesSearch && matchesCategory && matchesActive;
  });

  const getCategoryColor = (category: RoleCategory) => {
    switch (category) {
      case RoleCategory.ADMINISTRATIVE: return 'bg-red-100 text-red-800';
      case RoleCategory.CLINICAL: return 'bg-blue-100 text-blue-800';
      case RoleCategory.LABORATORY: return 'bg-green-100 text-green-800';
      case RoleCategory.BUSINESS: return 'bg-purple-100 text-purple-800';
      case RoleCategory.RESEARCH: return 'bg-orange-100 text-orange-800';
      case RoleCategory.CUSTOMER: return 'bg-gray-100 text-gray-800';
      case RoleCategory.CUSTOM: return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'text-green-600';
      case 'MEDIUM': return 'text-yellow-600';
      case 'HIGH': return 'text-orange-600';
      case 'CRITICAL': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getPermissionCount = (permissions: UserPermissions) => {
    return Object.values(permissions).filter(Boolean).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Role Management</h2>
          <p className="text-gray-600">Manage roles and permissions for your organization</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Create Role
        </button>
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
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search roles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as RoleCategory | 'ALL')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Categories</option>
              {Object.values(RoleCategory).map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select
              value={filterActive.toString()}
              onChange={(e) => setFilterActive(e.target.value === 'ALL' ? 'ALL' : e.target.value === 'true')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Role Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Roles</p>
              <p className="text-2xl font-bold text-gray-900">{roles.length}</p>
            </div>
            <Shield className="text-blue-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Roles</p>
              <p className="text-2xl font-bold text-green-600">{roles.filter(r => r.isActive).length}</p>
            </div>
            <CheckCircle className="text-green-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Custom Roles</p>
              <p className="text-2xl font-bold text-purple-600">{roles.filter(r => r.isCustomRole).length}</p>
            </div>
            <Settings className="text-purple-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-orange-600">{roles.reduce((sum, r) => sum + r.userCount, 0)}</p>
            </div>
            <Users className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Role List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Roles ({filteredRoles.length})
          </h3>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredRoles.map((role) => (
            <div key={role.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleRoleExpansion(role.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    {expandedRoles.has(role.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-gray-900">{role.displayName}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(role.category)}`}>
                        {role.category}
                      </span>
                      {role.isSystemRole && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                          System
                        </span>
                      )}
                      {!role.isActive && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Users size={14} />
                        {role.userCount} users
                      </span>
                      <span className="flex items-center gap-1">
                        <Key size={14} />
                        {getPermissionCount(role.permissions)} permissions
                      </span>
                      <span className="flex items-center gap-1">
                        <Shield size={14} />
                        {role.restrictions?.length || 0} restrictions
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedRole(role);
                      setShowDetailsModal(true);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                    title="View Details"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRole(role);
                      setShowEditModal(true);
                    }}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                    title="Edit Role"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRole(role);
                      setShowCloneModal(true);
                    }}
                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded"
                    title="Clone Role"
                  >
                    <Copy size={16} />
                  </button>
                  {!role.isSystemRole && (
                    <button
                      onClick={() => {
                        setSelectedRole(role);
                        setShowDeleteModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      title="Delete Role"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded Role Details */}
              {expandedRoles.has(role.id) && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Key Permissions</h5>
                      <div className="space-y-1">
                        {Object.entries(role.permissions).slice(0, 5).map(([key, value]) => (
                          <div key={key} className="flex items-center gap-2">
                            {value ? <CheckCircle className="text-green-600" size={14} /> : <XCircle className="text-red-600" size={14} />}
                            <span className="text-sm text-gray-600">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Module Access</h5>
                      <div className="space-y-1">
                        {Object.entries(role.moduleAccess).map(([key, access]) => (
                          <div key={key} className="flex items-center gap-2">
                            {access.enabled ? <CheckCircle className="text-green-600" size={14} /> : <XCircle className="text-red-600" size={14} />}
                            <span className="text-sm text-gray-600">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Restrictions</h5>
                      {role.restrictions && role.restrictions.length > 0 ? (
                        <div className="space-y-1">
                          {role.restrictions.map((restriction, index) => (
                            <div key={index} className="flex items-center gap-2">
                              {restriction.type === 'TIME_BASED' && <Clock className="text-orange-600" size={14} />}
                              {restriction.type === 'LOCATION_BASED' && <MapPin className="text-blue-600" size={14} />}
                              {restriction.type === 'IP_BASED' && <Wifi className="text-purple-600" size={14} />}
                              <span className="text-sm text-gray-600">{restriction.description}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No restrictions</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Create Role Modal */}
      {showCreateModal && (
        <CreateRoleModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateRole}
        />
      )}

      {/* Edit Role Modal */}
      {showEditModal && selectedRole && (
        <EditRoleModal
          role={selectedRole}
          onClose={() => {
            setShowEditModal(false);
            setSelectedRole(null);
          }}
          onSubmit={handleUpdateRole}
        />
      )}

      {/* Clone Role Modal */}
      {showCloneModal && selectedRole && (
        <CloneRoleModal
          role={selectedRole}
          onClose={() => {
            setShowCloneModal(false);
            setSelectedRole(null);
          }}
          onSubmit={handleCloneRole}
        />
      )}

      {/* Delete Role Modal */}
      {showDeleteModal && selectedRole && (
        <DeleteRoleModal
          role={selectedRole}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedRole(null);
          }}
          onConfirm={handleDeleteRole}
        />
      )}

      {/* Role Details Modal */}
      {showDetailsModal && selectedRole && (
        <RoleDetailsModal
          role={selectedRole}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedRole(null);
          }}
        />
      )}
    </div>
  );
};

// Create Role Modal Component
const CreateRoleModal: React.FC<{
  onClose: () => void;
  onSubmit: (data: CreateRoleForm) => void;
}> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState<CreateRoleForm>({
    name: '',
    displayName: '',
    description: '',
    category: RoleCategory.CUSTOM,
    permissions: {} as UserPermissions,
    moduleAccess: {} as ModuleAccessConfig,
    dataFilters: {} as DataFilterConfig,
    restrictions: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Role</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as RoleCategory })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Object.values(RoleCategory).map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Create Role
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Edit Role Modal Component
const EditRoleModal: React.FC<{
  role: AdminRole;
  onClose: () => void;
  onSubmit: (data: UpdateRoleForm) => void;
}> = ({ role, onClose, onSubmit }) => {
  const [formData, setFormData] = useState<UpdateRoleForm>({
    id: role.id,
    displayName: role.displayName,
    description: role.description,
    category: role.category,
    permissions: role.permissions,
    moduleAccess: role.moduleAccess,
    dataFilters: role.dataFilters,
    restrictions: role.restrictions
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Role: {role.name}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as RoleCategory })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={role.isSystemRole}
              >
                {Object.values(RoleCategory).map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Update Role
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Clone Role Modal Component
const CloneRoleModal: React.FC<{
  role: AdminRole;
  onClose: () => void;
  onSubmit: (roleId: string, newName: string) => void;
}> = ({ role, onClose, onSubmit }) => {
  const [newName, setNewName] = useState(`${role.name}_copy`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(role.id, newName);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Clone Role</h3>
          <p className="text-gray-600 mb-4">
            Create a copy of "{role.displayName}" with a new name.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Role Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
              >
                Clone Role
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Delete Role Modal Component
const DeleteRoleModal: React.FC<{
  role: AdminRole;
  onClose: () => void;
  onConfirm: (roleId: string) => void;
}> = ({ role, onClose, onConfirm }) => {
  const handleConfirm = () => {
    onConfirm(role.id);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Role</h3>
          <p className="text-gray-600 mb-4">
            Are you sure you want to delete "{role.displayName}"? This action cannot be undone.
          </p>
          {role.userCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p className="text-red-800 text-sm">
                This role is assigned to {role.userCount} user(s). You must reassign these users before deleting the role.
              </p>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={role.userCount > 0}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Delete Role
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Role Details Modal Component
const RoleDetailsModal: React.FC<{
  role: AdminRole;
  onClose: () => void;
}> = ({ role, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'permissions' | 'modules' | 'restrictions'>('overview');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Role Details: {role.displayName}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`px-4 py-2 font-medium text-sm ${
                activeTab === 'permissions'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Permissions
            </button>
            <button
              onClick={() => setActiveTab('modules')}
              className={`px-4 py-2 font-medium text-sm ${
                activeTab === 'modules'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Module Access
            </button>
            <button
              onClick={() => setActiveTab('restrictions')}
              className={`px-4 py-2 font-medium text-sm ${
                activeTab === 'restrictions'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Restrictions
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Basic Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Name:</span>
                      <span className="ml-2 text-sm text-gray-900">{role.name}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Display Name:</span>
                      <span className="ml-2 text-sm text-gray-900">{role.displayName}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Category:</span>
                      <span className="ml-2 text-sm text-gray-900">{role.category}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Type:</span>
                      <span className="ml-2 text-sm text-gray-900">
                        {role.isSystemRole ? 'System Role' : 'Custom Role'}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Statistics</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Users:</span>
                      <span className="ml-2 text-sm text-gray-900">{role.userCount}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Permissions:</span>
                      <span className="ml-2 text-sm text-gray-900">{getPermissionCount(role.permissions)}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Status:</span>
                      <span className={`ml-2 text-sm ${role.isActive ? 'text-green-600' : 'text-red-600'}`}>
                        {role.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                <p className="text-sm text-gray-600">{role.description}</p>
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Permissions</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(role.permissions).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2">
                    {value ? <CheckCircle className="text-green-600" size={16} /> : <XCircle className="text-red-600" size={16} />}
                    <span className="text-sm text-gray-900">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'modules' && (
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Module Access</h4>
              <div className="space-y-3">
                {Object.entries(role.moduleAccess).map(([key, access]) => (
                  <div key={key} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium text-gray-900">{key.replace(/([A-Z])/g, ' $1').trim()}</h5>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        access.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {access.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    {access.enabled && (
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {Object.entries(access.permissions).map(([permKey, permValue]) => (
                          <div key={permKey} className="flex items-center gap-1">
                            {permValue ? <CheckCircle className="text-green-600" size={12} /> : <XCircle className="text-red-600" size={12} />}
                            <span className="text-xs text-gray-600">{permKey}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'restrictions' && (
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Access Restrictions</h4>
              {role.restrictions && role.restrictions.length > 0 ? (
                <div className="space-y-3">
                  {role.restrictions.map((restriction, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        {restriction.type === 'TIME_BASED' && <Clock className="text-orange-600" size={16} />}
                        {restriction.type === 'LOCATION_BASED' && <MapPin className="text-blue-600" size={16} />}
                        {restriction.type === 'IP_BASED' && <Wifi className="text-purple-600" size={16} />}
                        <span className="font-medium text-gray-900">{restriction.type.replace('_', ' ')}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{restriction.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No restrictions configured</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoleManagement; 