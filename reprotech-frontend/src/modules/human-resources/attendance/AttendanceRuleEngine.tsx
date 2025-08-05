import React, { useState, useEffect } from 'react';
import {
  Settings,
  Clock,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  CheckCircle,
  Target,
  Zap,
  Filter,
  Calendar,
  DollarSign,
  User,
  Building,
  Play,
  Pause,
  RotateCcw,
  Info,
  Lightbulb,
  Shield,
  Bell
} from 'lucide-react';
import {
  AttendanceRule,
  RuleCondition,
  RuleAction,
  PenaltyType,
  AttendancePolicy
} from '../types/attendanceTypes';
import { attendanceService } from '../services/attendanceService';

interface AttendanceRuleEngineProps {
  onRuleUpdated?: (rule: AttendanceRule) => void;
}

const AttendanceRuleEngine: React.FC<AttendanceRuleEngineProps> = ({ onRuleUpdated }) => {
  const [activeTab, setActiveTab] = useState<'rules' | 'policies' | 'automation'>('rules');
  const [rules, setRules] = useState<AttendanceRule[]>([]);
  const [policies, setPolicies] = useState<AttendancePolicy[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [editingRule, setEditingRule] = useState<AttendanceRule | null>(null);
  const [showPolicyForm, setShowPolicyForm] = useState(false);

  // Rule form state
  const [ruleForm, setRuleForm] = useState<Partial<AttendanceRule>>({
    name: '',
    description: '',
    ruleType: 'Late',
    isActive: true,
    priority: 1,
    conditions: [],
    actions: [],
    applicableDepartments: [],
    applicablePositions: [],
    effectiveFrom: new Date().toISOString().split('T')[0]
  });

  // Policy form state
  const [policyForm, setPolicyForm] = useState<Partial<AttendancePolicy>>({
    name: '',
    description: '',
    version: '1.0',
    isActive: true,
    effectiveFrom: new Date().toISOString().split('T')[0],
    policies: {
      workingHoursPerDay: 8,
      workingDaysPerWeek: 5,
      lunchBreakMinutes: 60,
      shortBreakMinutes: 15,
      maxShortBreaksPerDay: 2,
      gracePeriodMinutes: 15,
      minimumWorkingHours: 7,
      overtimeThreshold: 8,
      flexTimeAllowed: false,
      flexTimeWindow: 30,
      weekendWorkAllowed: false,
      holidayWorkAllowed: false,
      remoteWorkAllowed: false,
      attendanceRequired: true
    },
    penalties: {
      lateArrival: {
        firstOffense: 'Warning',
        secondOffense: 'Warning',
        thirdOffense: 'Deduction',
        subsequentOffenses: 'Fine'
      },
      earlyLeave: {
        deductionType: 'Hours',
        deductionAmount: 1
      },
      absence: {
        excusedLimit: 2,
        unexcusedPenalty: 'LeaveCut',
        consecutiveAbsenceLimit: 3
      }
    },
    approvals: [],
    createdBy: 'HR-001'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Mock data for rules and policies
      setRules([
        {
          id: 'rule-001',
          name: 'Late Arrival Penalty',
          description: 'Apply progressive penalties for late arrivals',
          ruleType: 'Late',
          isActive: true,
          priority: 1,
          conditions: [
            {
              field: 'lateMinutes',
              operator: 'greater_than',
              value: 15
            },
            {
              field: 'month',
              operator: 'equals',
              value: new Date().getMonth() + 1,
              logicalOperator: 'AND'
            }
          ],
          actions: [
            {
              actionType: 'Warning',
              notificationTemplate: 'late_arrival_warning'
            },
            {
              actionType: 'Deduction',
              amount: 5,
              unit: 'percentage'
            }
          ],
          applicableDepartments: ['All'],
          applicablePositions: ['All'],
          effectiveFrom: '2024-01-01',
          createdBy: 'HR-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'rule-002',
          name: 'Consecutive Absence Alert',
          description: 'Escalate consecutive absences to management',
          ruleType: 'Absent',
          isActive: true,
          priority: 2,
          conditions: [
            {
              field: 'consecutiveAbsentDays',
              operator: 'greater_than',
              value: 2
            }
          ],
          actions: [
            {
              actionType: 'Escalation',
              escalateToRole: 'Manager',
              escalateAfterDays: 1
            },
            {
              actionType: 'Notification',
              notificationTemplate: 'consecutive_absence_alert'
            }
          ],
          applicableDepartments: ['All'],
          applicablePositions: ['All'],
          effectiveFrom: '2024-01-01',
          createdBy: 'HR-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);

      // Mock policy data
      setPolicies([
        {
          id: 'policy-001',
          name: 'Standard Attendance Policy',
          description: 'Default attendance policy for all employees',
          version: '2.1',
          isActive: true,
          effectiveFrom: '2024-01-01',
          policies: policyForm.policies!,
          penalties: policyForm.penalties!,
          approvals: [
            {
              role: 'HR Director',
              approvedBy: 'HR-001',
              approvedAt: new Date().toISOString()
            }
          ],
          createdBy: 'HR-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRule = async () => {
    try {
      const ruleData = {
        ...ruleForm,
        createdBy: 'HR-001'
      } as Omit<AttendanceRule, 'id' | 'createdAt' | 'updatedAt'>;

      if (editingRule) {
        // Update existing rule
        await attendanceService.updateShiftRule(editingRule.id, ruleForm);
      } else {
        // Create new rule
        // await attendanceService.createAttendanceRule(ruleData);
      }

      await loadData();
      setShowRuleForm(false);
      setEditingRule(null);
      resetRuleForm();

      if (onRuleUpdated && editingRule) {
        onRuleUpdated({ ...editingRule, ...ruleForm } as AttendanceRule);
      }
    } catch (error) {
      console.error('Error saving rule:', error);
    }
  };

  const handleDeleteRule = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this rule?')) {
      // await attendanceService.deleteAttendanceRule(id);
      setRules(rules.filter(r => r.id !== id));
    }
  };

  const resetRuleForm = () => {
    setRuleForm({
      name: '',
      description: '',
      ruleType: 'Late',
      isActive: true,
      priority: 1,
      conditions: [],
      actions: [],
      applicableDepartments: [],
      applicablePositions: [],
      effectiveFrom: new Date().toISOString().split('T')[0]
    });
  };

  const addCondition = () => {
    setRuleForm({
      ...ruleForm,
      conditions: [
        ...(ruleForm.conditions || []),
        {
          field: 'lateMinutes',
          operator: 'greater_than',
          value: 0
        }
      ]
    });
  };

  const updateCondition = (index: number, condition: Partial<RuleCondition>) => {
    const newConditions = [...(ruleForm.conditions || [])];
    newConditions[index] = { ...newConditions[index], ...condition };
    setRuleForm({ ...ruleForm, conditions: newConditions });
  };

  const removeCondition = (index: number) => {
    const newConditions = [...(ruleForm.conditions || [])];
    newConditions.splice(index, 1);
    setRuleForm({ ...ruleForm, conditions: newConditions });
  };

  const addAction = () => {
    setRuleForm({
      ...ruleForm,
      actions: [
        ...(ruleForm.actions || []),
        {
          actionType: 'Warning'
        }
      ]
    });
  };

  const updateAction = (index: number, action: Partial<RuleAction>) => {
    const newActions = [...(ruleForm.actions || [])];
    newActions[index] = { ...newActions[index], ...action };
    setRuleForm({ ...ruleForm, actions: newActions });
  };

  const removeAction = (index: number) => {
    const newActions = [...(ruleForm.actions || [])];
    newActions.splice(index, 1);
    setRuleForm({ ...ruleForm, actions: newActions });
  };

  const editRule = (rule: AttendanceRule) => {
    setEditingRule(rule);
    setRuleForm(rule);
    setShowRuleForm(true);
  };

  const getRuleTypeColor = (type: string) => {
    const colors = {
      Late: 'bg-yellow-100 text-yellow-800',
      Absent: 'bg-red-100 text-red-800',
      Overtime: 'bg-purple-100 text-purple-800',
      Break: 'bg-blue-100 text-blue-800',
      Leave: 'bg-green-100 text-green-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const renderRulesTab = () => (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Attendance Rules</h3>
          <p className="text-gray-600">Configure automated rules for attendance evaluation</p>
        </div>
        
        <button
          onClick={() => setShowRuleForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Rule</span>
        </button>
      </div>

      {/* Rules List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rules.map((rule) => (
          <div key={rule.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h4 className="font-semibold text-gray-900">{rule.name}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRuleTypeColor(rule.ruleType)}`}>
                    {rule.ruleType}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    rule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {rule.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
              </div>
              
              <div className="flex items-center space-x-1 ml-4">
                <button
                  onClick={() => editRule(rule)}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteRule(rule.id)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Rule Details */}
            <div className="space-y-3">
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-2">Conditions</h5>
                <div className="space-y-1">
                  {rule.conditions.map((condition, index) => (
                    <div key={index} className="text-xs bg-gray-50 p-2 rounded flex items-center space-x-2">
                      <Filter className="w-3 h-3 text-gray-400" />
                      <span>
                        {condition.field} {condition.operator.replace('_', ' ')} {condition.value}
                      </span>
                      {condition.logicalOperator && index < rule.conditions.length - 1 && (
                        <span className="text-blue-600 font-medium">{condition.logicalOperator}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-2">Actions</h5>
                <div className="space-y-1">
                  {rule.actions.map((action, index) => (
                    <div key={index} className="text-xs bg-blue-50 p-2 rounded flex items-center space-x-2">
                      <Zap className="w-3 h-3 text-blue-400" />
                      <span>
                        {action.actionType}
                        {action.amount && ` (${action.amount}${action.unit ? ` ${action.unit}` : ''})`}
                        {action.escalateToRole && ` to ${action.escalateToRole}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <div className="text-xs text-gray-500">
                  Priority: {rule.priority} | Since: {rule.effectiveFrom}
                </div>
                <div className="text-xs text-gray-500">
                  {rule.applicableDepartments.includes('All') ? 'All Depts' : `${rule.applicableDepartments.length} Depts`}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {rules.length === 0 && (
        <div className="text-center py-12">
          <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No attendance rules configured</p>
          <p className="text-sm text-gray-400">Create your first rule to automate attendance evaluation</p>
        </div>
      )}
    </div>
  );

  const renderPoliciesTab = () => (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Attendance Policies</h3>
          <p className="text-gray-600">Configure organizational attendance policies and penalties</p>
        </div>
        
        <button
          onClick={() => setShowPolicyForm(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
        >
          <Shield className="w-4 h-4" />
          <span>Create Policy</span>
        </button>
      </div>

      {/* Current Policies */}
      <div className="space-y-6">
        {policies.map((policy) => (
          <div key={policy.id} className="bg-white border border-gray-200 rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{policy.name}</h4>
                  <p className="text-gray-600">{policy.description}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-500">v{policy.version}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    policy.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {policy.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Working Hours */}
                <div className="space-y-4">
                  <h5 className="font-medium text-gray-900 flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-blue-600" />
                    Working Hours
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hours per day:</span>
                      <span className="font-medium">{policy.policies.workingHoursPerDay}h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Days per week:</span>
                      <span className="font-medium">{policy.policies.workingDaysPerWeek}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Lunch break:</span>
                      <span className="font-medium">{policy.policies.lunchBreakMinutes}min</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Grace period:</span>
                      <span className="font-medium">{policy.policies.gracePeriodMinutes}min</span>
                    </div>
                  </div>
                </div>

                {/* Penalties */}
                <div className="space-y-4">
                  <h5 className="font-medium text-gray-900 flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-2 text-red-600" />
                    Penalties
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600 block">Late arrival:</span>
                      <div className="ml-4 space-y-1 text-xs">
                        <div>1st: {policy.penalties.lateArrival.firstOffense}</div>
                        <div>2nd: {policy.penalties.lateArrival.secondOffense}</div>
                        <div>3rd+: {policy.penalties.lateArrival.thirdOffense}</div>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Absence limit:</span>
                      <span className="font-medium">{policy.penalties.absence.excusedLimit}/month</span>
                    </div>
                  </div>
                </div>

                {/* Flexibility */}
                <div className="space-y-4">
                  <h5 className="font-medium text-gray-900 flex items-center">
                    <Target className="w-4 h-4 mr-2 text-green-600" />
                    Flexibility
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Flex time:</span>
                      <span className={`font-medium ${policy.policies.flexTimeAllowed ? 'text-green-600' : 'text-red-600'}`}>
                        {policy.policies.flexTimeAllowed ? 'Allowed' : 'Not allowed'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Remote work:</span>
                      <span className={`font-medium ${policy.policies.remoteWorkAllowed ? 'text-green-600' : 'text-red-600'}`}>
                        {policy.policies.remoteWorkAllowed ? 'Allowed' : 'Not allowed'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Weekend work:</span>
                      <span className={`font-medium ${policy.policies.weekendWorkAllowed ? 'text-green-600' : 'text-red-600'}`}>
                        {policy.policies.weekendWorkAllowed ? 'Allowed' : 'Not allowed'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Approvals */}
              {policy.approvals.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <h5 className="font-medium text-gray-900 mb-3">Approvals</h5>
                  <div className="flex items-center space-x-4">
                    {policy.approvals.map((approval, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-gray-600">{approval.role}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">
                          {new Date(approval.approvedAt).toLocaleDateString()}
                        </span>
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
  );

  const renderAutomationTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Automation Rules</h3>
        <p className="text-gray-600">Configure automated triggers and smart attendance evaluation</p>
      </div>

      {/* Quick Setup Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">Active</span>
          </div>
          <h4 className="font-semibold text-gray-900 mb-2">Late Arrival Alerts</h4>
          <p className="text-sm text-gray-600 mb-4">
            Automatically notify employees and managers when late arrivals exceed threshold
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">15min threshold</span>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Configure
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-600 rounded-lg">
              <Target className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs bg-green-600 text-white px-2 py-1 rounded-full">Active</span>
          </div>
          <h4 className="font-semibold text-gray-900 mb-2">Perfect Attendance</h4>
          <p className="text-sm text-gray-600 mb-4">
            Recognize and reward employees with perfect monthly attendance
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Monthly cycle</span>
            <button className="text-green-600 hover:text-green-800 text-sm font-medium">
              Configure
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs bg-gray-400 text-white px-2 py-1 rounded-full">Inactive</span>
          </div>
          <h4 className="font-semibold text-gray-900 mb-2">Overtime Management</h4>
          <p className="text-sm text-gray-600 mb-4">
            Auto-approve overtime or escalate to managers based on rules
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">8hr threshold</span>
            <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
              Configure
            </button>
          </div>
        </div>
      </div>

      {/* Smart Recommendations */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-6">
        <div className="flex items-start space-x-4">
          <div className="p-2 bg-indigo-600 rounded-lg flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Smart Recommendations</h4>
            <p className="text-gray-600 mb-4">
              Based on your attendance patterns, here are some automation suggestions:
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm font-medium">Enable flexible start times for Research dept</span>
                </div>
                <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                  Apply
                </button>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">Set up weekend allowance for Security team</span>
                </div>
                <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Attendance Rule Engine</h2>
            <p className="text-gray-600">Configure policies, rules, and automation for attendance management</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('rules')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'rules'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Settings className="w-4 h-4 inline mr-2" />
              Rules
            </button>
            <button
              onClick={() => setActiveTab('policies')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'policies'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Shield className="w-4 h-4 inline mr-2" />
              Policies
            </button>
            <button
              onClick={() => setActiveTab('automation')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'automation'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Zap className="w-4 h-4 inline mr-2" />
              Automation
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'rules' && renderRulesTab()}
        {activeTab === 'policies' && renderPoliciesTab()}
        {activeTab === 'automation' && renderAutomationTab()}
      </div>

      {/* Rule Form Modal */}
      {showRuleForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingRule ? 'Edit Attendance Rule' : 'Create New Attendance Rule'}
              </h3>
              <button
                onClick={() => {
                  setShowRuleForm(false);
                  setEditingRule(null);
                  resetRuleForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rule Name *
                  </label>
                  <input
                    type="text"
                    value={ruleForm.name || ''}
                    onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Late Arrival Penalty"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rule Type *
                  </label>
                  <select
                    value={ruleForm.ruleType || 'Late'}
                    onChange={(e) => setRuleForm({ ...ruleForm, ruleType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Late">Late Arrival</option>
                    <option value="Absent">Absence</option>
                    <option value="Overtime">Overtime</option>
                    <option value="Break">Break Time</option>
                    <option value="Leave">Leave Management</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={ruleForm.description || ''}
                  onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe what this rule does..."
                />
              </div>

              {/* Conditions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Conditions
                  </label>
                  <button
                    onClick={addCondition}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center space-x-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Condition</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(ruleForm.conditions || []).map((condition, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <select
                        value={condition.field}
                        onChange={(e) => updateCondition(index, { field: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="lateMinutes">Late Minutes</option>
                        <option value="absentDays">Absent Days</option>
                        <option value="consecutiveAbsentDays">Consecutive Absent Days</option>
                        <option value="month">Month</option>
                        <option value="overtimeHours">Overtime Hours</option>
                      </select>

                      <select
                        value={condition.operator}
                        onChange={(e) => updateCondition(index, { operator: e.target.value as any })}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="equals">Equals</option>
                        <option value="greater_than">Greater Than</option>
                        <option value="less_than">Less Than</option>
                        <option value="between">Between</option>
                      </select>

                      <input
                        type="number"
                        value={condition.value}
                        onChange={(e) => updateCondition(index, { value: parseFloat(e.target.value) })}
                        className="px-3 py-2 border border-gray-300 rounded-lg w-24"
                        placeholder="Value"
                      />

                      {index < (ruleForm.conditions?.length || 0) - 1 && (
                        <select
                          value={condition.logicalOperator || 'AND'}
                          onChange={(e) => updateCondition(index, { logicalOperator: e.target.value as any })}
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        >
                          <option value="AND">AND</option>
                          <option value="OR">OR</option>
                        </select>
                      )}

                      <button
                        onClick={() => removeCondition(index)}
                        className="p-2 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Actions
                  </label>
                  <button
                    onClick={addAction}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center space-x-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Action</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(ruleForm.actions || []).map((action, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                      <select
                        value={action.actionType}
                        onChange={(e) => updateAction(index, { actionType: e.target.value as any })}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="Warning">Warning</option>
                        <option value="Deduction">Deduction</option>
                        <option value="Notification">Notification</option>
                        <option value="Escalation">Escalation</option>
                        <option value="Block">Block Action</option>
                      </select>

                      {(action.actionType === 'Deduction' || action.actionType === 'Warning') && (
                        <>
                          <input
                            type="number"
                            value={action.amount || ''}
                            onChange={(e) => updateAction(index, { amount: parseFloat(e.target.value) })}
                            className="px-3 py-2 border border-gray-300 rounded-lg w-24"
                            placeholder="Amount"
                          />
                          <select
                            value={action.unit || 'percentage'}
                            onChange={(e) => updateAction(index, { unit: e.target.value as any })}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                          >
                            <option value="percentage">Percentage</option>
                            <option value="fixed">Fixed Amount</option>
                            <option value="days">Days</option>
                            <option value="hours">Hours</option>
                          </select>
                        </>
                      )}

                      {action.actionType === 'Escalation' && (
                        <input
                          type="text"
                          value={action.escalateToRole || ''}
                          onChange={(e) => updateAction(index, { escalateToRole: e.target.value })}
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                          placeholder="Role to escalate to"
                        />
                      )}

                      <button
                        onClick={() => removeAction(index)}
                        className="p-2 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Settings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <input
                    type="number"
                    value={ruleForm.priority || 1}
                    onChange={(e) => setRuleForm({ ...ruleForm, priority: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                    max="10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Effective From
                  </label>
                  <input
                    type="date"
                    value={ruleForm.effectiveFrom || ''}
                    onChange={(e) => setRuleForm({ ...ruleForm, effectiveFrom: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={ruleForm.isActive || false}
                      onChange={(e) => setRuleForm({ ...ruleForm, isActive: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowRuleForm(false);
                  setEditingRule(null);
                  resetRuleForm();
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRule}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{editingRule ? 'Update' : 'Create'} Rule</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceRuleEngine; 