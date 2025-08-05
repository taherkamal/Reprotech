import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Save, 
  Plus, 
  Trash2, 
  Edit, 
  Users, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Building,
  Clock,
  DollarSign,
  FileText,
  User,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  HierarchyConfig, 
  ApprovalPath, 
  ApprovalType, 
  HierarchyLevel,
  OnboardingTemplate
} from '../types/hrOrgTypes';
import onboardingService from '../services/onboardingService';

interface OrgSettingsProps {
  onSave?: (settings: OrgSettingsData) => void;
  className?: string;
}

interface OrgSettingsData {
  hierarchyConfig: HierarchyConfig[];
  approvalPaths: ApprovalPath[];
  onboardingTemplates: OnboardingTemplate[];
}

const OrgSettings: React.FC<OrgSettingsProps> = ({
  onSave,
  className = ''
}) => {
  const [settings, setSettings] = useState<OrgSettingsData>({
    hierarchyConfig: [],
    approvalPaths: [],
    onboardingTemplates: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'approvals' | 'onboarding'>('hierarchy');
  const [editingHierarchy, setEditingHierarchy] = useState<HierarchyConfig | null>(null);
  const [editingApproval, setEditingApproval] = useState<ApprovalPath | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const [hierarchyResponse, templatesResponse] = await Promise.all([
        onboardingService.getHierarchyConfig(),
        onboardingService.getOnboardingTemplates()
      ]);

      const newSettings: OrgSettingsData = {
        hierarchyConfig: hierarchyResponse.success ? hierarchyResponse.data || [] : [],
        approvalPaths: getMockApprovalPaths(),
        onboardingTemplates: templatesResponse.success ? templatesResponse.data || [] : []
      };

      setSettings(newSettings);
    } catch (err) {
      setError('Failed to load organization settings');
    } finally {
      setLoading(false);
    }
  };

  const getMockApprovalPaths = (): ApprovalPath[] => [
    {
      type: 'leave',
      department: 'All Departments',
      requiredApprovers: [
        { order: 1, approverLevel: 'Manager', required: true, timeoutDays: 3 },
        { order: 2, approverLevel: 'Director', required: false, timeoutDays: 2 }
      ],
      escalationRules: [
        {
          condition: 'timeout',
          escalateTo: 'Director',
          notificationEmails: ['hr@reprotech.com']
        }
      ]
    },
    {
      type: 'payroll',
      department: 'All Departments',
      requiredApprovers: [
        { order: 1, approverLevel: 'Manager', required: true, timeoutDays: 2 },
        { order: 2, approverLevel: 'Director', required: true, timeoutDays: 1 },
        { order: 3, approverLevel: 'Executive', required: true, timeoutDays: 1 }
      ],
      escalationRules: [
        {
          condition: 'timeout',
          escalateTo: 'Executive',
          notificationEmails: ['finance@reprotech.com', 'ceo@reprotech.com']
        }
      ]
    },
    {
      type: 'hiring',
      department: 'Research & Development',
      requiredApprovers: [
        { order: 1, approverLevel: 'Manager', required: true, timeoutDays: 5 },
        { order: 2, approverLevel: 'Director', required: true, timeoutDays: 3 },
        { order: 3, approverLevel: 'Executive', required: true, timeoutDays: 2 }
      ],
      escalationRules: [
        {
          condition: 'timeout',
          escalateTo: 'CEO',
          notificationEmails: ['hr@reprotech.com']
        }
      ]
    }
  ];

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      
      // In a real implementation, save to backend
      console.log('Saving settings:', settings);
      
      if (onSave) {
        onSave(settings);
      }
      
      // Show success message
      alert('Organization settings saved successfully!');
    } catch (err) {
      setError('Failed to save organization settings');
    } finally {
      setSaving(false);
    }
  };

  const handleHierarchyEdit = (hierarchy: HierarchyConfig) => {
    setEditingHierarchy({ ...hierarchy });
  };

  const handleHierarchySave = () => {
    if (!editingHierarchy) return;
    
    const updated = settings.hierarchyConfig.map(h => 
      h.level === editingHierarchy.level ? editingHierarchy : h
    );
    
    setSettings(prev => ({
      ...prev,
      hierarchyConfig: updated
    }));
    
    setEditingHierarchy(null);
  };

  const handleMoveHierarchy = (level: HierarchyLevel, direction: 'up' | 'down') => {
    const config = [...settings.hierarchyConfig];
    const index = config.findIndex(h => h.level === level);
    
    if (index === -1) return;
    
    if (direction === 'up' && index > 0) {
      [config[index], config[index - 1]] = [config[index - 1], config[index]];
      config[index].order = index + 1;
      config[index - 1].order = index;
    } else if (direction === 'down' && index < config.length - 1) {
      [config[index], config[index + 1]] = [config[index + 1], config[index]];
      config[index].order = index + 1;
      config[index + 1].order = index + 2;
    }
    
    setSettings(prev => ({
      ...prev,
      hierarchyConfig: config
    }));
  };

  const getApprovalTypeIcon = (type: ApprovalType) => {
    switch (type) {
      case 'leave': return <Clock className="w-4 h-4" />;
      case 'payroll': return <DollarSign className="w-4 h-4" />;
      case 'hiring': return <User className="w-4 h-4" />;
      case 'performance': return <FileText className="w-4 h-4" />;
      case 'expense': return <DollarSign className="w-4 h-4" />;
      case 'promotion': return <ArrowUp className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const getApprovalTypeColor = (type: ApprovalType) => {
    switch (type) {
      case 'leave': return 'blue';
      case 'payroll': return 'green';
      case 'hiring': return 'purple';
      case 'performance': return 'yellow';
      case 'expense': return 'red';
      case 'promotion': return 'indigo';
      default: return 'gray';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Settings className="w-6 h-6 text-gray-600 mr-3" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Organization Settings</h2>
              <p className="text-gray-600 mt-1">Configure hierarchy, approvals, and onboarding processes</p>
            </div>
          </div>

          <Button onClick={handleSaveSettings} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mt-6 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('hierarchy')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'hierarchy'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Hierarchy Levels
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'approvals'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Shield className="w-4 h-4 inline mr-2" />
            Approval Paths
          </button>
          <button
            onClick={() => setActiveTab('onboarding')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'onboarding'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Building className="w-4 h-4 inline mr-2" />
            Onboarding Rules
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'hierarchy' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Hierarchy Configuration</h3>
              <p className="text-sm text-gray-600">
                Define organizational levels and their capabilities
              </p>
            </div>

            <div className="space-y-4">
              {settings.hierarchyConfig
                .sort((a, b) => a.order - b.order)
                .map((hierarchy, index) => (
                <div
                  key={hierarchy.level}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold text-gray-700">
                          {index + 1}
                        </span>
                        <div className="flex flex-col space-y-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMoveHierarchy(hierarchy.level, 'up')}
                            disabled={index === 0}
                          >
                            <ArrowUp className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMoveHierarchy(hierarchy.level, 'down')}
                            disabled={index === settings.hierarchyConfig.length - 1}
                          >
                            <ArrowDown className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900">{hierarchy.title}</h4>
                        <p className="text-sm text-gray-600">{hierarchy.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-600">Max Reports</div>
                        <div className="font-medium">{hierarchy.maxDirectReports}</div>
                      </div>

                      <div className="flex space-x-1">
                        {hierarchy.approvalLimits.leave && (
                          <Badge color="blue" className="text-xs">Leave</Badge>
                        )}
                        {hierarchy.approvalLimits.payroll && (
                          <Badge color="green" className="text-xs">Payroll</Badge>
                        )}
                        {hierarchy.approvalLimits.hiring && (
                          <Badge color="purple" className="text-xs">Hiring</Badge>
                        )}
                        {hierarchy.approvalLimits.performance && (
                          <Badge color="yellow" className="text-xs">Performance</Badge>
                        )}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleHierarchyEdit(hierarchy)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Edit Modal */}
            {editingHierarchy && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h3 className="text-lg font-semibold mb-4">
                    Edit {editingHierarchy.title}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={editingHierarchy.description}
                        onChange={(e) => setEditingHierarchy(prev => prev ? {
                          ...prev,
                          description: e.target.value
                        } : null)}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Direct Reports
                      </label>
                      <input
                        type="number"
                        value={editingHierarchy.maxDirectReports}
                        onChange={(e) => setEditingHierarchy(prev => prev ? {
                          ...prev,
                          maxDirectReports: parseInt(e.target.value) || 0
                        } : null)}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                        min="0"
                        max="50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Approval Permissions
                      </label>
                      <div className="space-y-2">
                        {Object.entries(editingHierarchy.approvalLimits).map(([key, value]) => (
                          <label key={key} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={value}
                              onChange={(e) => setEditingHierarchy(prev => prev ? {
                                ...prev,
                                approvalLimits: {
                                  ...prev.approvalLimits,
                                  [key]: e.target.checked
                                }
                              } : null)}
                              className="rounded text-blue-600 focus:ring-blue-500 mr-2"
                            />
                            <span className="text-sm capitalize">
                              {key.replace('_', ' ')}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 mt-6">
                    <Button
                      variant="outline"
                      onClick={() => setEditingHierarchy(null)}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleHierarchySave}>
                      Save Changes
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'approvals' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Approval Workflows</h3>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Approval Path
              </Button>
            </div>

            <div className="space-y-4">
              {settings.approvalPaths.map((path, index) => (
                <div
                  key={`${path.type}-${path.department}-${index}`}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg bg-${getApprovalTypeColor(path.type)}-100`}>
                        {getApprovalTypeIcon(path.type)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 capitalize">
                          {path.type.replace('_', ' ')} Approval
                        </h4>
                        <p className="text-sm text-gray-600">{path.department}</p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">
                        Approval Steps
                      </h5>
                      <div className="space-y-2">
                        {path.requiredApprovers.map((approver, stepIndex) => (
                          <div
                            key={stepIndex}
                            className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                                {approver.order}
                              </div>
                              <span className="text-sm font-medium">
                                {approver.approverLevel}
                              </span>
                              {approver.required && (
                                <Badge color="red" className="text-xs">Required</Badge>
                              )}
                            </div>
                            <div className="text-sm text-gray-600">
                              {approver.timeoutDays} days timeout
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {path.escalationRules.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">
                          Escalation Rules
                        </h5>
                        <div className="space-y-1">
                          {path.escalationRules.map((rule, ruleIndex) => (
                            <div
                              key={ruleIndex}
                              className="text-sm text-gray-600 bg-yellow-50 rounded p-2"
                            >
                              <AlertTriangle className="w-4 h-4 inline mr-1 text-yellow-600" />
                              On {rule.condition}, escalate to {rule.escalateTo}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'onboarding' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Onboarding Templates
              </h3>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {settings.onboardingTemplates.map((template) => (
                <div
                  key={template.id}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">{template.name}</h4>
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center justify-between">
                      <span>Department:</span>
                      <Badge>{template.department}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Tasks:</span>
                      <span>{template.tasks.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Duration:</span>
                      <span>{template.estimatedDuration} days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Status:</span>
                      <Badge color={template.isActive ? 'green' : 'gray'}>
                        {template.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-3 line-clamp-2">
                    {template.description}
                  </p>
                </div>
              ))}
            </div>

            {settings.onboardingTemplates.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Building className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No onboarding templates configured</p>
                <p className="text-sm">Create templates to standardize the onboarding process</p>
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
};

export default OrgSettings; 