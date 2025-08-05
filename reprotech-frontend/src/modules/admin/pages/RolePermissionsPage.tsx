// Admin Role Permissions Management Page
import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  Lock, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  Search, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Plus,
  Filter,
  Save,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  UserRole, 
  GenomicModule, 
  Permission, 
  RolePermission, 
  FieldMaskingRule, 
  AccessRestriction 
} from '../../../shared/types/rbac';
import { 
  GENOMIC_ACCESS_MATRIX, 
  getPermissionsForRole, 
  hasPermission,
  SECURITY_CONFIG
} from '../../../shared/security/GenomicAccessMatrix';
import { useUserPermission, useAuditLogger } from '../../../hooks/useUserPermission';

const RolePermissionsPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('researcher');
  const [selectedModule, setSelectedModule] = useState<GenomicModule>('gwas_analysis');
  const [permissions, setPermissions] = useState<RolePermission[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showMaskingRules, setShowMaskingRules] = useState(false);
  const [showRestrictions, setShowRestrictions] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  const { checkPermission, isAdmin } = useUserPermission('system_administration');
  const { logAction } = useAuditLogger();

  useEffect(() => {
    if (isAdmin) {
      loadPermissions();
    }
  }, [selectedRole, isAdmin]);

  const loadPermissions = () => {
    const rolePermissions = GENOMIC_ACCESS_MATRIX[selectedRole];
    setPermissions(rolePermissions);
  };

  const handlePermissionToggle = (moduleId: GenomicModule, permission: Permission) => {
    setPermissions(prev => {
      const updated = prev.map(rp => {
        if (rp.module === moduleId) {
          const newPermissions = rp.permissions.includes(permission)
            ? rp.permissions.filter(p => p !== permission)
            : [...rp.permissions, permission];
          return { ...rp, permissions: newPermissions };
        }
        return rp;
      });
      setHasChanges(true);
      return updated;
    });
  };

  const handleMaskingRuleToggle = (moduleId: GenomicModule, field: string) => {
    setPermissions(prev => {
      const updated = prev.map(rp => {
        if (rp.module === moduleId) {
          const existingRule = rp.fieldMasking?.find(fm => fm.field === field);
          let newMasking = rp.fieldMasking || [];
          
          if (existingRule) {
            newMasking = newMasking.filter(fm => fm.field !== field);
          } else {
            newMasking.push({
              field,
              maskType: 'hide',
              condition: selectedRole
            });
          }
          
          return { ...rp, fieldMasking: newMasking };
        }
        return rp;
      });
      setHasChanges(true);
      return updated;
    });
  };

  const handleSaveChanges = async () => {
    try {
      // In production, this would save to API
      console.log('Saving permissions:', { role: selectedRole, permissions });
      
      await logAction(
        'UPDATE_ROLE_PERMISSIONS',
        'system_administration',
        selectedRole,
        'role',
        { permissions }
      );
      
      setHasChanges(false);
      
      // Show success message
      alert('Permissions updated successfully!');
    } catch (error) {
      console.error('Failed to save permissions:', error);
      alert('Failed to save permissions. Please try again.');
    }
  };

  const handleResetToDefault = () => {
    loadPermissions();
    setHasChanges(false);
  };

  const getPermissionIcon = (permission: Permission) => {
    switch (permission) {
      case 'view': return <Eye className="w-4 h-4" />;
      case 'edit': return <Edit className="w-4 h-4" />;
      case 'delete': return <Trash2 className="w-4 h-4" />;
      case 'export': return <Download className="w-4 h-4" />;
      case 'upload': return <Upload className="w-4 h-4" />;
      case 'analyze': return <Search className="w-4 h-4" />;
      case 'manage_users': return <Users className="w-4 h-4" />;
      default: return <Settings className="w-4 h-4" />;
    }
  };

  const getPermissionColor = (permission: Permission) => {
    switch (permission) {
      case 'view': return 'text-blue-600';
      case 'edit': return 'text-green-600';
      case 'delete': return 'text-red-600';
      case 'export': return 'text-purple-600';
      case 'upload': return 'text-orange-600';
      case 'analyze': return 'text-indigo-600';
      case 'manage_users': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'researcher': return 'bg-blue-100 text-blue-800';
      case 'technician': return 'bg-green-100 text-green-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      case 'collaborator': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredPermissions = permissions.filter(rp =>
    rp.module.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const allPermissions: Permission[] = ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users'];
  const allRoles: UserRole[] = ['admin', 'researcher', 'technician', 'viewer', 'collaborator'];

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Role Permissions Management</h1>
                <p className="text-gray-600 mt-1">Manage genomic module access and security settings</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {hasChanges && (
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  <span className="text-sm text-amber-600">Unsaved changes</span>
                </div>
              )}
              <Button
                variant="outline"
                onClick={handleResetToDefault}
                disabled={!hasChanges}
                className="flex items-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </Button>
              <Button
                onClick={handleSaveChanges}
                disabled={!hasChanges}
                className="flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Role Selector */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Role</h3>
              <div className="space-y-2">
                {allRoles.map(role => (
                  <button
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                      selectedRole === role
                        ? 'bg-blue-100 text-blue-900 border-blue-300'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(role)}`}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Encryption</span>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Enabled</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Audit Logging</span>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Enabled</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Session Timeout</span>
                  <span className="text-sm text-gray-600">30 min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Max Export Size</span>
                  <span className="text-sm text-gray-600">100 MB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search modules..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowMaskingRules(!showMaskingRules)}
                    className={showMaskingRules ? 'bg-blue-50' : ''}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Field Masking
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowRestrictions(!showRestrictions)}
                    className={showRestrictions ? 'bg-blue-50' : ''}
                  >
                    <Lock className="w-4 h-4 mr-2" />
                    Restrictions
                  </Button>
                </div>
              </div>
            </div>

            {/* Permissions Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Permissions for {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Configure module access and permissions for the selected role
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Module
                      </th>
                      {allPermissions.map(permission => (
                        <th key={permission} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <div className="flex items-center justify-center space-x-1">
                            {getPermissionIcon(permission)}
                            <span>{permission}</span>
                          </div>
                        </th>
                      ))}
                      {showMaskingRules && (
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Field Masking
                        </th>
                      )}
                      {showRestrictions && (
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Restrictions
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredPermissions.map((rp, index) => (
                      <tr key={rp.module} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {rp.module.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </td>
                        {allPermissions.map(permission => (
                          <td key={permission} className="px-6 py-4 whitespace-nowrap text-center">
                            <button
                              onClick={() => handlePermissionToggle(rp.module, permission)}
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                                rp.permissions.includes(permission)
                                  ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                  : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                              }`}
                            >
                              {rp.permissions.includes(permission) ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                <XCircle className="w-4 h-4" />
                              )}
                            </button>
                          </td>
                        ))}
                        {showMaskingRules && (
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <div className="flex flex-wrap gap-1 justify-center">
                              {SECURITY_CONFIG.RESTRICTED_FIELDS.map(field => (
                                <button
                                  key={field}
                                  onClick={() => handleMaskingRuleToggle(rp.module, field)}
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                    rp.fieldMasking?.some(fm => fm.field === field)
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                  }`}
                                >
                                  {field.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                </button>
                              ))}
                            </div>
                          </td>
                        )}
                        {showRestrictions && (
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <div className="flex flex-wrap gap-1 justify-center">
                              {rp.restrictions?.map((restriction, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
                                >
                                  {restriction.type}: {Array.isArray(restriction.value) ? restriction.value.join(', ') : restriction.value}
                                </span>
                              ))}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Shield className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Modules</p>
                    <p className="text-2xl font-semibold text-gray-900">{permissions.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Accessible Modules</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {permissions.filter(rp => rp.permissions.length > 0).length}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="w-8 h-8 text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Restricted Modules</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {permissions.filter(rp => rp.restrictions && rp.restrictions.length > 0).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolePermissionsPage; 