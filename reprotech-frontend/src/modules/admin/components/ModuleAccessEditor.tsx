import React from 'react';
import { Badge } from '@/components/ui/Badge';
import {
  Activity,
  Dog,
  Heart,
  FlaskConical,
  Brain,
  Building,
  Package,
  BookOpen,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  Settings,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { ModuleAccessConfig, ModuleAccess } from '../types/adminTypes';
import { UserRole } from '@/auth/types';

interface ModuleAccessEditorProps {
  moduleAccess: ModuleAccessConfig;
  onChange: (access: ModuleAccessConfig) => void;
  userRole: UserRole;
}

export const ModuleAccessEditor: React.FC<ModuleAccessEditorProps> = ({
  moduleAccess,
  onChange,
  userRole
}) => {
  const updateModuleAccess = (
    moduleId: keyof ModuleAccessConfig,
    updates: Partial<ModuleAccess>
  ) => {
    onChange({
      ...moduleAccess,
      [moduleId]: {
        ...moduleAccess[moduleId],
        ...updates
      }
    });
  };

  const updatePermission = (
    moduleId: keyof ModuleAccessConfig,
    permission: keyof ModuleAccess['permissions'],
    value: boolean
  ) => {
    updateModuleAccess(moduleId, {
      permissions: {
        ...moduleAccess[moduleId].permissions,
        [permission]: value
      }
    });
  };

  const modules = [
    {
      id: 'commandCenter' as keyof ModuleAccessConfig,
      name: 'Command Center',
      icon: Activity,
      description: 'Analytics and real-time monitoring',
      color: 'from-blue-600 to-indigo-600'
    },
    {
      id: 'animalLifecycle' as keyof ModuleAccessConfig,
      name: 'Animal Lifecycle',
      icon: Dog,
      description: 'Animal registration and health management',
      color: 'from-green-600 to-emerald-600'
    },
    {
      id: 'reproductionWorkflow' as keyof ModuleAccessConfig,
      name: 'Reproduction Workflow',
      icon: Heart,
      description: 'Breeding and reproductive procedures',
      color: 'from-pink-600 to-rose-600'
    },
    {
      id: 'laboratoryOperations' as keyof ModuleAccessConfig,
      name: 'Laboratory Operations',
      icon: FlaskConical,
      description: 'Lab management and testing',
      color: 'from-purple-600 to-violet-600'
    },
    {
      id: 'geneticIntelligence' as keyof ModuleAccessConfig,
      name: 'Genetic Intelligence',
      icon: Brain,
      description: 'AI-powered genetic analysis',
      color: 'from-indigo-600 to-blue-600'
    },
    {
      id: 'businessOperations' as keyof ModuleAccessConfig,
      name: 'Business Operations',
      icon: Building,
      description: 'Customer and financial management',
      color: 'from-emerald-600 to-green-600'
    },
    {
      id: 'supplyChain' as keyof ModuleAccessConfig,
      name: 'Supply Chain',
      icon: Package,
      description: 'Inventory and procurement',
      color: 'from-teal-600 to-cyan-600'
    },
    {
      id: 'researchDevelopment' as keyof ModuleAccessConfig,
      name: 'Research & Development',
      icon: BookOpen,
      description: 'Research project management',
      color: 'from-violet-600 to-purple-600'
    }
  ];

  const permissions = [
    { key: 'view' as keyof ModuleAccess['permissions'], label: 'View', icon: Eye },
    { key: 'edit' as keyof ModuleAccess['permissions'], label: 'Edit', icon: Edit },
    { key: 'delete' as keyof ModuleAccess['permissions'], label: 'Delete', icon: Trash2 },
    { key: 'manage' as keyof ModuleAccess['permissions'], label: 'Manage', icon: Settings },
    { key: 'export' as keyof ModuleAccess['permissions'], label: 'Export', icon: Download },
    { key: 'import' as keyof ModuleAccess['permissions'], label: 'Import', icon: Upload }
  ];

  // Get recommended settings based on user role
  const getRecommendedAccess = (moduleId: keyof ModuleAccessConfig): boolean => {
    const recommendations: Record<UserRole, Record<string, boolean>> = {
      [UserRole.ADMIN]: {
        commandCenter: true,
        animalLifecycle: true,
        reproductionWorkflow: true,
        laboratoryOperations: true,
        geneticIntelligence: true,
        businessOperations: true,
        supplyChain: true,
        researchDevelopment: true
      },
      [UserRole.VETERINARIAN]: {
        commandCenter: true,
        animalLifecycle: true,
        reproductionWorkflow: true,
        laboratoryOperations: true,
        geneticIntelligence: true,
        businessOperations: false,
        supplyChain: false,
        researchDevelopment: true
      },
      [UserRole.LAB_TECHNICIAN]: {
        commandCenter: true,
        animalLifecycle: true,
        reproductionWorkflow: false,
        laboratoryOperations: true,
        geneticIntelligence: true,
        businessOperations: false,
        supplyChain: true,
        researchDevelopment: true
      },
      [UserRole.CUSTOMER]: {
        commandCenter: true,
        animalLifecycle: true,
        reproductionWorkflow: false,
        laboratoryOperations: false,
        geneticIntelligence: false,
        businessOperations: false,
        supplyChain: false,
        researchDevelopment: false
      },
      [UserRole.VIEWER]: {
        commandCenter: true,
        animalLifecycle: true,
        reproductionWorkflow: false,
        laboratoryOperations: false,
        geneticIntelligence: false,
        businessOperations: false,
        supplyChain: false,
        researchDevelopment: false
      }
    };

    return recommendations[userRole]?.[moduleId] || false;
  };

  return (
    <div className="space-y-6">
      {/* Role-based recommendations */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">
          Recommended Access for {userRole.replace('_', ' ')}
        </h4>
        <p className="text-sm text-blue-700 mb-3">
          Based on the selected role, we recommend the following module access configuration:
        </p>
        <div className="flex flex-wrap gap-2">
          {modules.map(module => {
            const recommended = getRecommendedAccess(module.id);
            return (
              <Badge
                key={module.id}
                variant={recommended ? "success" : "secondary"}
                className="text-xs"
              >
                {module.name}
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Module Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {modules.map(module => {
          const Icon = module.icon;
          const access = moduleAccess[module.id];
          const isRecommended = getRecommendedAccess(module.id);
          
          return (
            <div
              key={module.id}
              className={`
                border-2 rounded-lg transition-all duration-200
                ${access.enabled ? 'border-blue-200 bg-blue-50/50' : 'border-gray-200 bg-gray-50/50'}
              `}
            >
              {/* Module Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${module.color}`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{module.name}</h4>
                      <p className="text-sm text-gray-600">{module.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {isRecommended && (
                      <Badge variant="success" className="text-xs">
                        Recommended
                      </Badge>
                    )}
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={access.enabled}
                        onChange={(e) => updateModuleAccess(module.id, { enabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Permissions */}
              {access.enabled && (
                <div className="p-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-3">Permissions</h5>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {permissions.map(permission => {
                      const PermIcon = permission.icon;
                      const isEnabled = access.permissions[permission.key];
                      
                      return (
                        <label
                          key={permission.key}
                          className={`
                            flex items-center space-x-2 p-2 rounded-md cursor-pointer transition-colors
                            ${isEnabled ? 'bg-blue-100 text-blue-900' : 'bg-gray-100 text-gray-700'}
                          `}
                        >
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={(e) => updatePermission(module.id, permission.key, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <PermIcon className="h-3 w-3" />
                          <span className="text-sm font-medium">{permission.label}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Quick actions:</span>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => updateModuleAccess(module.id, {
                            permissions: {
                              view: true,
                              edit: true,
                              delete: true,
                              manage: true,
                              export: true,
                              import: true
                            }
                          })}
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          Enable All
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          type="button"
                          onClick={() => updateModuleAccess(module.id, {
                            permissions: {
                              view: true,
                              edit: false,
                              delete: false,
                              manage: false,
                              export: false,
                              import: false
                            }
                          })}
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          View Only
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          type="button"
                          onClick={() => updateModuleAccess(module.id, {
                            permissions: {
                              view: false,
                              edit: false,
                              delete: false,
                              manage: false,
                              export: false,
                              import: false
                            }
                          })}
                          className="text-xs text-red-600 hover:text-red-800"
                        >
                          Disable All
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Access Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Enabled Modules:</span>
            <span className="ml-2 font-medium text-gray-900">
              {Object.values(moduleAccess).filter(m => m.enabled).length} / {modules.length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Full Access:</span>
            <span className="ml-2 font-medium text-gray-900">
              {Object.values(moduleAccess).filter(m => 
                m.enabled && m.permissions.view && m.permissions.edit && m.permissions.delete && m.permissions.manage
              ).length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">View Only:</span>
            <span className="ml-2 font-medium text-gray-900">
              {Object.values(moduleAccess).filter(m => 
                m.enabled && m.permissions.view && !m.permissions.edit && !m.permissions.delete
              ).length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">No Access:</span>
            <span className="ml-2 font-medium text-gray-900">
              {Object.values(moduleAccess).filter(m => !m.enabled).length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}; 