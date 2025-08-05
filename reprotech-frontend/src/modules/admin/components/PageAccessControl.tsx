import React, { useState, useEffect } from 'react';
import { 
  Eye, 
  EyeOff, 
  Edit, 
  Save, 
  X, 
  Filter, 
  Search, 
  Plus, 
  Trash2, 
  Settings, 
  Lock, 
  Unlock, 
  Users, 
  Shield, 
  Database, 
  AlertTriangle, 
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Info,
  Copy
} from 'lucide-react';
import { 
  AdminRole, 
  PageConfiguration, 
  PageAccess, 
  PageDataFilter, 
  CustomDataFilter, 
  FilterOperator, 
  DataFilterConfig,
  RoleCategory 
} from '../types/adminTypes';
import { roleManagementService } from '../services/userManagementService';

interface PageAccessControlProps {
  className?: string;
}

const PageAccessControl: React.FC<PageAccessControlProps> = ({ className = '' }) => {
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [pageConfigs, setPageConfigs] = useState<PageConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<AdminRole | null>(null);
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [showDataFilters, setShowDataFilters] = useState(false);
  const [showCreateFilter, setShowCreateFilter] = useState(false);
  const [changes, setChanges] = useState<Map<string, any>>(new Map());

  // Mock module and page data
  const moduleStructure = {
    'Command Center': {
      icon: '🏢',
      pages: [
        { id: 'dashboard', name: 'Dashboard', description: 'Main system overview', requiredPerms: ['canView'] },
        { id: 'analytics', name: 'Analytics', description: 'System analytics and reports', requiredPerms: ['canView', 'canGenerateReports'] },
        { id: 'notifications', name: 'Notifications', description: 'System notifications', requiredPerms: ['canView'] },
        { id: 'settings', name: 'Settings', description: 'System configuration', requiredPerms: ['canView', 'canManageSystem'] }
      ]
    },
    'Animal Lifecycle': {
      icon: '🐄',
      pages: [
        { id: 'animals', name: 'Animal Database', description: 'Complete animal information', requiredPerms: ['canView', 'canAccessPatientData'] },
        { id: 'breeding', name: 'Breeding Records', description: 'Breeding management', requiredPerms: ['canView', 'canManageBreeding'] },
        { id: 'health', name: 'Health Records', description: 'Medical records and history', requiredPerms: ['canView', 'canViewMedicalRecords'] },
        { id: 'vaccinations', name: 'Vaccinations', description: 'Vaccination schedules and records', requiredPerms: ['canView', 'canAccessPatientData'] }
      ]
    },
    'Reproduction Workflow': {
      icon: '🧬',
      pages: [
        { id: 'flushing', name: 'Embryo Flushing', description: 'Embryo collection procedures', requiredPerms: ['canView', 'canPerformProcedures'] },
        { id: 'transfer', name: 'Embryo Transfer', description: 'Embryo transfer procedures', requiredPerms: ['canView', 'canPerformProcedures'] },
        { id: 'ultrasound', name: 'Ultrasound', description: 'Ultrasound examinations', requiredPerms: ['canView', 'canPerformProcedures'] },
        { id: 'synchronization', name: 'Synchronization', description: 'Estrus synchronization', requiredPerms: ['canView', 'canPerformProcedures'] }
      ]
    },
    'Laboratory Operations': {
      icon: '🔬',
      pages: [
        { id: 'samples', name: 'Sample Management', description: 'Laboratory sample tracking', requiredPerms: ['canView', 'canAccessLab'] },
        { id: 'tests', name: 'Lab Tests', description: 'Laboratory testing procedures', requiredPerms: ['canView', 'canOrderTests'] },
        { id: 'results', name: 'Test Results', description: 'Laboratory test results', requiredPerms: ['canView', 'canViewTestResults'] },
        { id: 'quality', name: 'Quality Control', description: 'Laboratory quality control', requiredPerms: ['canView', 'canManageQualityControl'] }
      ]
    },
    'Genetic Intelligence': {
      icon: '🧭',
      pages: [
        { id: 'genomics', name: 'Genomic Analysis', description: 'Genetic analysis tools', requiredPerms: ['canView', 'canAccessGenomics'] },
        { id: 'parentage', name: 'Parentage Analysis', description: 'Parent verification', requiredPerms: ['canView', 'canAccessGenomics'] },
        { id: 'selection', name: 'Genetic Selection', description: 'Breeding value estimation', requiredPerms: ['canView', 'canAccessGenomics'] },
        { id: 'diversity', name: 'Genetic Diversity', description: 'Population genetics analysis', requiredPerms: ['canView', 'canAccessResearch'] }
      ]
    },
    'Business Operations': {
      icon: '💼',
      pages: [
        { id: 'customers', name: 'Customer Management', description: 'Customer relationship management', requiredPerms: ['canView'] },
        { id: 'billing', name: 'Billing & Invoicing', description: 'Financial management', requiredPerms: ['canView', 'canViewFinancials'] },
        { id: 'contracts', name: 'Contracts', description: 'Contract management', requiredPerms: ['canView'] },
        { id: 'reports', name: 'Business Reports', description: 'Business intelligence reports', requiredPerms: ['canView', 'canGenerateReports'] }
      ]
    },
    'Supply Chain': {
      icon: '📦',
      pages: [
        { id: 'inventory', name: 'Inventory Management', description: 'Stock and inventory control', requiredPerms: ['canView', 'canAccessInventory'] },
        { id: 'procurement', name: 'Procurement', description: 'Purchase and supplier management', requiredPerms: ['canView', 'canAccessInventory'] },
        { id: 'biobank', name: 'Biobank', description: 'Biological sample storage', requiredPerms: ['canView', 'canAccessBiobank'] },
        { id: 'logistics', name: 'Logistics', description: 'Shipping and logistics', requiredPerms: ['canView'] }
      ]
    },
    'Research & Development': {
      icon: '🔬',
      pages: [
        { id: 'research', name: 'Research Projects', description: 'Research project management', requiredPerms: ['canView', 'canAccessResearch'] },
        { id: 'trials', name: 'Clinical Trials', description: 'Research trials and studies', requiredPerms: ['canView', 'canAccessResearch'] },
        { id: 'publications', name: 'Publications', description: 'Research publications', requiredPerms: ['canView', 'canAccessResearch'] },
        { id: 'collaboration', name: 'Collaborations', description: 'External collaborations', requiredPerms: ['canView', 'canAccessResearch'] }
      ]
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const rolesData = await roleManagementService.getRoles();
      setRoles(rolesData);
      generatePageConfigs(rolesData);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generatePageConfigs = (rolesData: AdminRole[]) => {
    const configs: PageConfiguration[] = [];
    
    Object.entries(moduleStructure).forEach(([moduleName, moduleData]) => {
      moduleData.pages.forEach(page => {
        const config: PageConfiguration = {
          pageId: page.id,
          moduleName,
          pageName: page.name,
          route: `/${moduleName.toLowerCase().replace(/\s+/g, '-')}/${page.id}`,
          requiredPermissions: page.requiredPerms,
          dataFilters: [],
          isEnabled: true,
          customizations: rolesData.map(role => ({
            roleId: role.id,
            hiddenFields: [],
            readOnlyFields: [],
            customActions: []
          }))
        };
        configs.push(config);
      });
    });
    
    setPageConfigs(configs);
  };

  const toggleModuleExpansion = (moduleName: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleName)) {
      newExpanded.delete(moduleName);
    } else {
      newExpanded.add(moduleName);
    }
    setExpandedModules(newExpanded);
  };

  const getPageAccess = (roleId: string, pageId: string): boolean => {
    const role = roles.find(r => r.id === roleId);
    if (!role) return false;

    const page = Object.values(moduleStructure).flatMap(m => m.pages).find(p => p.id === pageId);
    if (!page) return false;

    // Check if role has required permissions
    return page.requiredPerms.every(perm => {
      const permKey = perm as keyof typeof role.permissions;
      return role.permissions[permKey];
    });
  };

  const updatePageAccess = (roleId: string, pageId: string, enabled: boolean) => {
    const changeKey = `${roleId}-${pageId}`;
    const newChanges = new Map(changes);
    newChanges.set(changeKey, { roleId, pageId, enabled });
    setChanges(newChanges);
  };

  const createDataFilter = (roleId: string, pageId: string, filter: CustomDataFilter) => {
    // Implementation for creating custom data filters
    console.log('Creating data filter:', { roleId, pageId, filter });
  };

  const saveChanges = async () => {
    try {
      setSaving(true);
      // Implementation for saving page access changes
      console.log('Saving changes:', Array.from(changes.values()));
      setChanges(new Map());
    } catch (err) {
      setError('Failed to save changes');
      console.error('Error saving changes:', err);
    } finally {
      setSaving(false);
    }
  };

  const filteredModules = Object.entries(moduleStructure).filter(([moduleName]) => {
    if (selectedModule !== 'ALL' && moduleName !== selectedModule) return false;
    if (!searchTerm) return true;
    
    const moduleMatch = moduleName.toLowerCase().includes(searchTerm.toLowerCase());
    const pageMatch = moduleStructure[moduleName].pages.some(page => 
      page.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      page.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return moduleMatch || pageMatch;
  });

  const getModuleIcon = (moduleName: string) => {
    return moduleStructure[moduleName]?.icon || '📄';
  };

  const getRoleColor = (category: RoleCategory) => {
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
          <h2 className="text-2xl font-bold text-gray-900">Page Access Control</h2>
          <p className="text-gray-600">Control which pages inside modules users can access and configure data filtering</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDataFilters(!showDataFilters)}
            className="btn btn-outline flex items-center gap-2"
          >
            <Filter size={16} />
            Data Filters
          </button>
          {changes.size > 0 && (
            <button
              onClick={saveChanges}
              disabled={saving}
              className="btn btn-primary flex items-center gap-2"
            >
              <Save size={16} />
              {saving ? 'Saving...' : `Save Changes (${changes.size})`}
            </button>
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
                placeholder="Search modules and pages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Modules</option>
              {Object.keys(moduleStructure).map(moduleName => (
                <option key={moduleName} value={moduleName}>{moduleName}</option>
              ))}
            </select>
            <select
              value={selectedRole?.id || ''}
              onChange={(e) => {
                const role = roles.find(r => r.id === e.target.value);
                setSelectedRole(role || null);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Roles</option>
              {roles.map(role => (
                <option key={role.id} value={role.id}>{role.displayName}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pages</p>
              <p className="text-2xl font-bold text-gray-900">{pageConfigs.length}</p>
            </div>
            <Database className="text-blue-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Modules</p>
              <p className="text-2xl font-bold text-green-600">{Object.keys(moduleStructure).length}</p>
            </div>
            <Settings className="text-green-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Configured Roles</p>
              <p className="text-2xl font-bold text-purple-600">{roles.length}</p>
            </div>
            <Users className="text-purple-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Changes</p>
              <p className="text-2xl font-bold text-orange-600">{changes.size}</p>
            </div>
            <AlertTriangle className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Access Control Matrix */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Page Access Control Matrix</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                  Module / Page
                </th>
                {(selectedRole ? [selectedRole] : roles).map(role => (
                  <th key={role.id} className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200 min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <span className="truncate max-w-[100px]" title={role.displayName}>
                        {role.displayName}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoleColor(role.category)}`}>
                        {role.category}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredModules.map(([moduleName, moduleData]) => (
                <React.Fragment key={moduleName}>
                  {/* Module Header */}
                  <tr className="bg-gray-50">
                    <td className="sticky left-0 z-10 bg-gray-50 px-4 py-3 border-r border-gray-200">
                      <button
                        onClick={() => toggleModuleExpansion(moduleName)}
                        className="flex items-center gap-2 w-full text-left"
                      >
                        {expandedModules.has(moduleName) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        <span className="text-lg">{getModuleIcon(moduleName)}</span>
                        <span className="font-semibold text-gray-900">{moduleName}</span>
                      </button>
                    </td>
                    {(selectedRole ? [selectedRole] : roles).map(role => (
                      <td key={role.id} className="px-3 py-3 text-center border-r border-gray-200">
                        <span className="text-xs text-gray-500">
                          {moduleData.pages.filter(page => getPageAccess(role.id, page.id)).length}/{moduleData.pages.length}
                        </span>
                      </td>
                    ))}
                  </tr>
                  
                  {/* Module Pages */}
                  {expandedModules.has(moduleName) && moduleData.pages.map(page => (
                    <tr key={page.id} className="hover:bg-gray-50">
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 border-r border-gray-200 hover:bg-gray-50">
                        <div className="pl-6">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{page.name}</span>
                            <button
                              onClick={() => {/* Show page details */}}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <Info size={12} />
                            </button>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">{page.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {page.requiredPerms.map(perm => (
                              <span key={perm} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                {perm.replace('can', '')}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>
                      {(selectedRole ? [selectedRole] : roles).map(role => (
                        <td key={role.id} className="px-3 py-3 text-center border-r border-gray-200">
                          <div className="flex items-center justify-center gap-2">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={getPageAccess(role.id, page.id)}
                                onChange={(e) => updatePageAccess(role.id, page.id, e.target.checked)}
                                className="sr-only"
                              />
                              <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                                getPageAccess(role.id, page.id)
                                  ? 'bg-green-500 border-green-500'
                                  : 'bg-white border-gray-300'
                              }`}>
                                {getPageAccess(role.id, page.id) && (
                                  <CheckCircle className="text-white" size={12} />
                                )}
                              </div>
                            </label>
                            <button
                              onClick={() => {/* Configure data filters */}}
                              className="text-gray-400 hover:text-blue-600"
                              title="Configure Data Filters"
                            >
                              <Filter size={12} />
                            </button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Filters Panel */}
      {showDataFilters && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Data Access Filters</h3>
              <button
                onClick={() => setShowCreateFilter(true)}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus size={16} />
                Create Filter
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Animal Data Filters */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Database size={16} />
                  Animal Data Filters
                </h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Only own customers' animals</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Specific animal types only</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Location-based filtering</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Project-based access</span>
                  </label>
                </div>
              </div>

              {/* Customer Data Filters */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Users size={16} />
                  Customer Data Filters
                </h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Only assigned customers</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Customer categories filter</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Geographic region filter</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Business tier access</span>
                  </label>
                </div>
              </div>

              {/* Time & Date Filters */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Settings size={16} />
                  Time & Date Filters
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max History Days
                    </label>
                    <input
                      type="number"
                      defaultValue="365"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Future Access Days
                    </label>
                    <input
                      type="number"
                      defaultValue="30"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">Current year only</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Filter Modal */}
      {showCreateFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Create Custom Data Filter</h3>
                <button
                  onClick={() => setShowCreateFilter(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., VIP Customers Only"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Database Field
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="">Select field...</option>
                    <option value="customer_category">Customer Category</option>
                    <option value="animal_type">Animal Type</option>
                    <option value="location">Location</option>
                    <option value="project_id">Project ID</option>
                    <option value="owner_id">Owner ID</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter Operator
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="EQUALS">Equals</option>
                    <option value="NOT_EQUALS">Not Equals</option>
                    <option value="CONTAINS">Contains</option>
                    <option value="IN_LIST">In List</option>
                    <option value="NOT_IN_LIST">Not In List</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter Value
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., VIP, Premium, Gold"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Describe what this filter does..."
                  />
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateFilter(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Filter
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageAccessControl; 