import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  User, 
  Settings, 
  Key, 
  Eye, 
  EyeOff, 
  Globe, 
  Lock, 
  Smartphone, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Mail,
  Bell,
  Layout,
  FileText,
  BarChart3,
  DollarSign,
  Users,
  MessageCircle,
  Download,
  Share2,
  Zap,
  Activity,
  Database,
  Monitor,
  CreditCard,
  Languages,
  MapPin,
  Phone,
  // Enhanced with predictive analytics
  Brain,
  Lightbulb,
  Target,
  TrendingUp,
  TrendingDown,
  Heart,
  Sparkles,
  Bot,
  Gauge,
  Star,
  Award,
  Rocket
} from 'lucide-react';
import { CustomerPortalAccess, PortalSecuritySettings, PortalPermissions, PortalPreferences } from '../types/crmTypes';
import { crmApiService } from '../services/crmApiService';
import { predictiveEngagementService, CustomerEngagementProfile, ProactiveRecommendation } from '../services/predictiveEngagementService';

interface CustomerPortalProps {
  customerId: string;
}

type PortalTab = 'access' | 'security' | 'permissions' | 'dashboard' | 'preferences' | 'engagement' | 'insights';

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ customerId }) => {
  const [activeTab, setActiveTab] = useState<PortalTab>('access');
  const [portalAccess, setPortalAccess] = useState<CustomerPortalAccess | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [editingWidget, setEditingWidget] = useState<string | null>(null);

  // Enhanced with predictive analytics
  const [engagementProfile, setEngagementProfile] = useState<CustomerEngagementProfile | null>(null);
  const [proactiveRecommendations, setProactiveRecommendations] = useState<ProactiveRecommendation[]>([]);
  const [engagementLoading, setEngagementLoading] = useState(false);

  const [securityForm, setSecurityForm] = useState({
    mfaEnabled: false,
    sessionTimeout: 30,
    allowedIPs: [] as string[],
    newIP: '',
    securityQuestions: [
      { question: '', answerHash: '', isActive: true },
      { question: '', answerHash: '', isActive: true },
      { question: '', answerHash: '', isActive: true }
    ]
  });

  const [permissionsForm, setPermissionsForm] = useState({
    canViewAnimals: true,
    canViewProjects: true,
    canViewFinancials: false,
    canViewDocuments: true,
    canDownloadReports: true,
    canSubmitRequests: true,
    canManageProfile: true,
    documentCategories: ['COMMUNICATIONS', 'TECHNICAL_REPORTS']
  });

  const [preferencesForm, setPreferencesForm] = useState({
    language: 'en',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    projectUpdates: 'DAILY' as const,
    financialUpdates: 'WEEKLY' as const,
    systemUpdates: 'IMMEDIATE' as const
  });

  useEffect(() => {
    fetchPortalAccess();
    fetchEngagementAnalytics();
  }, [customerId]);

  const fetchPortalAccess = async () => {
    if (!customerId) return;
    
    setLoading(true);
    try {
      const response = await crmApiService.getCustomerPortalAccess(customerId);
      if (response.success) {
        setPortalAccess(response.data);
        // Initialize forms with current data
        if (response.data.securitySettings) {
          setSecurityForm({
            mfaEnabled: response.data.securitySettings.mfaEnabled,
            sessionTimeout: response.data.securitySettings.sessionTimeout,
            allowedIPs: response.data.securitySettings.allowedIPs || [],
            newIP: '',
            securityQuestions: response.data.securitySettings.securityQuestions || []
          });
        }
        if (response.data.permissions) {
          setPermissionsForm({
            canViewAnimals: response.data.permissions.canViewAnimals,
            canViewProjects: response.data.permissions.canViewProjects,
            canViewFinancials: response.data.permissions.canViewFinancials,
            canViewDocuments: response.data.permissions.canViewDocuments,
            canDownloadReports: response.data.permissions.canDownloadReports,
            canSubmitRequests: response.data.permissions.canSubmitRequests,
            canManageProfile: response.data.permissions.canManageProfile,
            documentCategories: response.data.permissions.documentCategories
          });
        }
        if (response.data.preferences) {
          setPreferencesForm({
            language: response.data.preferences.language,
            timezone: response.data.preferences.timezone,
            dateFormat: response.data.preferences.dateFormat,
            emailNotifications: response.data.preferences.notifications.email,
            smsNotifications: response.data.preferences.notifications.sms,
            pushNotifications: response.data.preferences.notifications.push,
            projectUpdates: response.data.preferences.notifications.frequencies.projectUpdates,
            financialUpdates: response.data.preferences.notifications.frequencies.financialUpdates,
            systemUpdates: response.data.preferences.notifications.frequencies.systemUpdates
          });
        }
      }
    } catch (error) {
      console.error('Error fetching portal access:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEngagementAnalytics = async () => {
    if (!customerId) return;
    
    setEngagementLoading(true);
    try {
      const profile = await predictiveEngagementService.getCustomerEngagementProfile(customerId);
      setEngagementProfile(profile);
      
      const recommendations = await predictiveEngagementService.generateProactiveRecommendations(customerId);
      setProactiveRecommendations(recommendations);
    } catch (error) {
      console.error('Error fetching engagement analytics:', error);
    } finally {
      setEngagementLoading(false);
    }
  };

  const handleTogglePortal = async () => {
    if (!portalAccess) return;
    
    setSaving(true);
    try {
      const updates = { isEnabled: !portalAccess.isEnabled };
      const response = await crmApiService.updatePortalAccess(customerId, updates);
      if (response.success) {
        setPortalAccess(response.data);
      }
    } catch (error) {
      console.error('Error updating portal access:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateInvitation = async () => {
    try {
      const response = await crmApiService.generatePortalInvitation(customerId);
      if (response.success) {
        // Use proper notification system instead of alert
        console.log(`Portal invitation generated! URL: ${response.data.invitationUrl}`);
        setShowInviteModal(false);
      }
    } catch (error) {
      console.error('Error generating invitation:', error);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const updates = {
        securitySettings: {
          mfaEnabled: securityForm.mfaEnabled,
          sessionTimeout: securityForm.sessionTimeout,
          allowedIPs: securityForm.allowedIPs,
          securityQuestions: securityForm.securityQuestions,
          passwordLastChanged: new Date().toISOString()
        },
        permissions: {
          canViewAnimals: permissionsForm.canViewAnimals,
          canViewProjects: permissionsForm.canViewProjects,
          canViewFinancials: permissionsForm.canViewFinancials,
          canViewDocuments: permissionsForm.canViewDocuments,
          canDownloadReports: permissionsForm.canDownloadReports,
          canSubmitRequests: permissionsForm.canSubmitRequests,
          canManageProfile: permissionsForm.canManageProfile,
          documentCategories: permissionsForm.documentCategories
        },
        preferences: {
          language: preferencesForm.language,
          timezone: preferencesForm.timezone,
          dateFormat: preferencesForm.dateFormat,
          notifications: {
            email: preferencesForm.emailNotifications,
            sms: preferencesForm.smsNotifications,
            push: preferencesForm.pushNotifications,
            frequencies: {
              projectUpdates: preferencesForm.projectUpdates,
              financialUpdates: preferencesForm.financialUpdates,
              systemUpdates: preferencesForm.systemUpdates
            }
          },
          dashboardLayout: portalAccess?.preferences?.dashboardLayout || []
        }
      };

      const response = await crmApiService.updatePortalAccess(customerId, updates);
      if (response.success) {
        setPortalAccess(response.data);
        // Use proper notification system instead of alert
        // Settings saved successfully
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const tabs = [
    { id: 'access', name: 'Portal Access', icon: Shield },
    { id: 'security', name: 'Security Settings', icon: Lock },
    { id: 'permissions', name: 'Permissions', icon: Key },
    { id: 'dashboard', name: 'Dashboard Layout', icon: Layout },
    { id: 'preferences', name: 'Preferences', icon: Settings },
    { id: 'engagement', name: 'Engagement Analytics', icon: Heart },
    { id: 'insights', name: 'AI Insights', icon: Brain }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
            <span>Customer Portal Management</span>
            {engagementProfile && (
              <div className="flex items-center space-x-1 ml-2">
                <Brain className="h-4 w-4 text-purple-600" />
                <span className="text-sm text-purple-600">AI-Enhanced</span>
              </div>
            )}
          </h3>
          <p className="text-sm text-gray-600">
            Manage customer portal access, security, and preferences with AI-powered insights
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {portalAccess && (
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                portalAccess.isEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {portalAccess.isEnabled ? 'Active' : 'Inactive'}
              </span>
              <button
                onClick={handleTogglePortal}
                disabled={saving}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  portalAccess.isEnabled
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                } disabled:opacity-50`}
              >
                {portalAccess.isEnabled ? 'Disable Portal' : 'Enable Portal'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Portal Overview with Engagement Metrics */}
      <div className="bg-white rounded-lg border">
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-blue-600" />
                <span className="text-sm text-blue-600">Last Login</span>
              </div>
              <p className="text-lg font-semibold text-blue-900">
                {portalAccess?.lastLogin ? formatDate(portalAccess.lastLogin) : 'Never'}
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span className="text-sm text-green-600">Login Count</span>
              </div>
              <p className="text-lg font-semibold text-green-900">
                {portalAccess?.loginCount || 0}
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-purple-600" />
                <span className="text-sm text-purple-600">MFA Status</span>
              </div>
              <p className="text-lg font-semibold text-purple-900">
                {portalAccess?.securitySettings?.mfaEnabled ? 'Enabled' : 'Disabled'}
              </p>
            </div>

            <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-orange-600" />
                <span className="text-sm text-orange-600">Engagement</span>
              </div>
              <p className="text-lg font-semibold text-orange-900">
                {engagementProfile ? `${(engagementProfile.engagementScore.overall * 100).toFixed(1)}%` : 'Loading...'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as PortalTab)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <IconComponent className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Enhanced Tab Content */}
      <div className="bg-white rounded-lg border p-6">
        {/* Portal Access Tab */}
        {activeTab === 'access' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-medium text-gray-900">Portal Access Control</h4>
              <button
                onClick={() => setShowInviteModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <Mail className="h-4 w-4" />
                <span>Send Invitation</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Access Information</h5>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">Portal Status</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      portalAccess?.isEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {portalAccess?.isEnabled ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">Total Logins</span>
                    <span className="text-sm font-medium text-gray-900">
                      {portalAccess?.loginCount || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">Last Login</span>
                    <span className="text-sm font-medium text-gray-900">
                      {portalAccess?.lastLogin ? formatDate(portalAccess.lastLogin) : 'Never'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Quick Actions</h5>
                <div className="space-y-3">
                  <button 
                    onClick={() => setShowPasswordForm(true)}
                    className="w-full flex items-center space-x-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Key className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-700">Reset Password</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-700">Send Welcome Email</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Download className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-700">Download Access Report</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Settings Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <h4 className="text-lg font-medium text-gray-900">Security Settings</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Authentication</h5>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={securityForm.mfaEnabled}
                      onChange={(e) => setSecurityForm(prev => ({ ...prev, mfaEnabled: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Enable Multi-Factor Authentication</span>
                  </label>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Session Timeout (minutes)
                    </label>
                    <input
                      type="number"
                      value={securityForm.sessionTimeout}
                      onChange={(e) => setSecurityForm(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min="5"
                      max="480"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">IP Access Control</h5>
                <div className="space-y-3">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={securityForm.newIP}
                      onChange={(e) => setSecurityForm(prev => ({ ...prev, newIP: e.target.value }))}
                      placeholder="Enter IP address"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => {
                        if (securityForm.newIP) {
                          setSecurityForm(prev => ({
                            ...prev,
                            allowedIPs: [...prev.allowedIPs, prev.newIP],
                            newIP: ''
                          }));
                        }
                      }}
                      className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {securityForm.allowedIPs.map((ip, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{ip}</span>
                        <button
                          onClick={() => {
                            setSecurityForm(prev => ({
                              ...prev,
                              allowedIPs: prev.allowedIPs.filter((_, i) => i !== index)
                            }));
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Permissions Tab */}
        {activeTab === 'permissions' && (
          <div className="space-y-6">
            <h4 className="text-lg font-medium text-gray-900">Portal Permissions</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Module Access</h5>
                <div className="space-y-3">
                  {[
                    { key: 'canViewAnimals', label: 'View Animals', icon: Users },
                    { key: 'canViewProjects', label: 'View Projects', icon: BarChart3 },
                    { key: 'canViewFinancials', label: 'View Financials', icon: DollarSign },
                    { key: 'canViewDocuments', label: 'View Documents', icon: FileText }
                  ].map(({ key, label, icon: Icon }) => (
                    <label key={key} className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={permissionsForm[key as keyof typeof permissionsForm] as boolean}
                        onChange={(e) => setPermissionsForm(prev => ({ ...prev, [key]: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <Icon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Actions</h5>
                <div className="space-y-3">
                  {[
                    { key: 'canDownloadReports', label: 'Download Reports', icon: Download },
                    { key: 'canSubmitRequests', label: 'Submit Requests', icon: MessageCircle },
                    { key: 'canManageProfile', label: 'Manage Profile', icon: User }
                  ].map(({ key, label, icon: Icon }) => (
                    <label key={key} className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={permissionsForm[key as keyof typeof permissionsForm] as boolean}
                        onChange={(e) => setPermissionsForm(prev => ({ ...prev, [key]: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <Icon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Document Categories */}
            <div className="space-y-4">
              <h5 className="font-medium text-gray-900">Document Categories</h5>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  'COMMUNICATIONS',
                  'TECHNICAL_REPORTS',
                  'FINANCIAL_DOCUMENTS',
                  'CONTRACTS',
                  'CERTIFICATES',
                  'RESEARCH_DATA'
                ].map((category) => (
                  <label key={category} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={permissionsForm.documentCategories.includes(category)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPermissionsForm(prev => ({
                            ...prev,
                            documentCategories: [...prev.documentCategories, category]
                          }));
                        } else {
                          setPermissionsForm(prev => ({
                            ...prev,
                            documentCategories: prev.documentCategories.filter(c => c !== category)
                          }));
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">
                      {category.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Layout Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h4 className="text-lg font-medium text-gray-900">Dashboard Layout</h4>
            <div className="text-center py-12">
              <Layout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h5 className="text-lg font-medium text-gray-900 mb-2">Dashboard Customization</h5>
              <p className="text-gray-600 mb-6">Configure widget layout and preferences for customer portal dashboard</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h6 className="font-semibold text-blue-900 mb-2">📊 Analytics Widgets</h6>
                  <p className="text-blue-700 text-sm">Performance charts and metrics</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h6 className="font-semibold text-green-900 mb-2">📋 Project Status</h6>
                  <p className="text-green-700 text-sm">Current project progress and updates</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h6 className="font-semibold text-purple-900 mb-2">📁 Recent Documents</h6>
                  <p className="text-purple-700 text-sm">Latest uploaded and shared files</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <h4 className="text-lg font-medium text-gray-900">User Preferences</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Localization</h5>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                    <select
                      value={preferencesForm.language}
                      onChange={(e) => setPreferencesForm(prev => ({ ...prev, language: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                    <select
                      value={preferencesForm.timezone}
                      onChange={(e) => setPreferencesForm(prev => ({ ...prev, timezone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Format</label>
                    <select
                      value={preferencesForm.dateFormat}
                      onChange={(e) => setPreferencesForm(prev => ({ ...prev, dateFormat: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Notifications</h5>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={preferencesForm.emailNotifications}
                      onChange={(e) => setPreferencesForm(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">Email Notifications</span>
                  </label>
                  
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={preferencesForm.smsNotifications}
                      onChange={(e) => setPreferencesForm(prev => ({ ...prev, smsNotifications: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">SMS Notifications</span>
                  </label>
                  
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={preferencesForm.pushNotifications}
                      onChange={(e) => setPreferencesForm(prev => ({ ...prev, pushNotifications: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Bell className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">Push Notifications</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="font-medium text-gray-900">Notification Frequencies</h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project Updates</label>
                  <select
                    value={preferencesForm.projectUpdates}
                    onChange={(e) => setPreferencesForm(prev => ({ ...prev, projectUpdates: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Financial Updates</label>
                  <select
                    value={preferencesForm.financialUpdates}
                    onChange={(e) => setPreferencesForm(prev => ({ ...prev, financialUpdates: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">System Updates</label>
                  <select
                    value={preferencesForm.systemUpdates}
                    onChange={(e) => setPreferencesForm(prev => ({ ...prev, systemUpdates: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Engagement Analytics Tab */}
        {activeTab === 'engagement' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                <Heart className="h-5 w-5 text-red-500" />
                <span>Customer Engagement Analytics</span>
              </h4>
              <button
                onClick={fetchEngagementAnalytics}
                disabled={engagementLoading}
                className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                <Rocket className={`h-4 w-4 ${engagementLoading ? 'animate-spin' : ''}`} />
                <span>Refresh Analytics</span>
              </button>
            </div>

            {engagementLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : engagementProfile ? (
              <div className="space-y-6">
                {/* Engagement Score Overview */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="p-3 bg-blue-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        <Gauge className="h-8 w-8 text-blue-600" />
                      </div>
                      <p className="text-2xl font-bold text-blue-600">
                        {(engagementProfile.engagementScore.overall * 100).toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-600">Overall Engagement</p>
                    </div>
                    <div className="text-center">
                      <div className="p-3 bg-green-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        {engagementProfile.engagementScore.trend === 'increasing' ? (
                          <TrendingUp className="h-8 w-8 text-green-600" />
                        ) : engagementProfile.engagementScore.trend === 'decreasing' ? (
                          <TrendingDown className="h-8 w-8 text-red-600" />
                        ) : (
                          <Activity className="h-8 w-8 text-gray-600" />
                        )}
                      </div>
                      <p className="text-2xl font-bold text-gray-900 capitalize">
                        {engagementProfile.engagementScore.trend}
                      </p>
                      <p className="text-sm text-gray-600">Trend</p>
                    </div>
                    <div className="text-center">
                      <div className="p-3 bg-purple-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        <Target className="h-8 w-8 text-purple-600" />
                      </div>
                      <p className="text-2xl font-bold text-purple-600 capitalize">
                        {engagementProfile.engagementScore.category}
                      </p>
                      <p className="text-sm text-gray-600">Risk Level</p>
                    </div>
                    <div className="text-center">
                      <div className="p-3 bg-orange-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        <Star className="h-8 w-8 text-orange-600" />
                      </div>
                      <p className="text-2xl font-bold text-orange-600">
                        {(engagementProfile.engagementScore.confidence * 100).toFixed(0)}%
                      </p>
                      <p className="text-sm text-gray-600">Confidence</p>
                    </div>
                  </div>
                </div>

                {/* Engagement Factors */}
                <div className="bg-white rounded-lg border p-6">
                  <h5 className="font-medium text-gray-900 mb-4">Engagement Factors</h5>
                  <div className="space-y-3">
                    {engagementProfile.engagementScore.factors.map((factor, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-2 h-2 rounded-full ${
                            factor.trend === 'positive' ? 'bg-green-500' :
                            factor.trend === 'negative' ? 'bg-red-500' :
                            'bg-gray-500'
                          }`}></div>
                          <span className="text-sm font-medium text-gray-900">{factor.factor}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-gray-900">
                            {(factor.impact * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Behavior Patterns */}
                <div className="bg-white rounded-lg border p-6">
                  <h5 className="font-medium text-gray-900 mb-4">Behavior Patterns</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {engagementProfile.behaviorPatterns.map((pattern, index) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h6 className="text-sm font-medium text-gray-900">{pattern.pattern}</h6>
                          <span className="text-xs text-gray-500">
                            {(pattern.frequency * 100).toFixed(0)}%
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">{pattern.impact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No engagement data available</p>
              </div>
            )}
          </div>
        )}

        {/* New AI Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                <Brain className="h-5 w-5 text-purple-500" />
                <span>AI-Powered Insights & Recommendations</span>
              </h4>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <Bot className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-600">AI Analysis</span>
                </div>
              </div>
            </div>

            {proactiveRecommendations.length > 0 ? (
              <div className="space-y-4">
                {proactiveRecommendations.map((recommendation) => (
                  <div key={recommendation.id} className="bg-white rounded-lg border p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="p-2 bg-blue-100 rounded-full">
                            <Lightbulb className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">{recommendation.title}</h5>
                            <p className="text-sm text-gray-600">{recommendation.description}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4 mb-3">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            recommendation.urgency === 'critical' ? 'bg-red-100 text-red-800' :
                            recommendation.urgency === 'high' ? 'bg-orange-100 text-orange-800' :
                            recommendation.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {recommendation.urgency.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500">
                            {(recommendation.confidence * 100).toFixed(0)}% confidence
                          </span>
                          <span className="text-xs text-gray-500">
                            {recommendation.category}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <p className="text-sm font-medium text-green-800">Revenue Impact</p>
                            <p className="text-lg font-bold text-green-600">
                              {recommendation.predictedImpact.revenueChange > 0 ? '+' : ''}
                              {(recommendation.predictedImpact.revenueChange * 100).toFixed(1)}%
                            </p>
                          </div>
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm font-medium text-blue-800">Engagement Impact</p>
                            <p className="text-lg font-bold text-blue-600">
                              {recommendation.predictedImpact.engagementChange > 0 ? '+' : ''}
                              {(recommendation.predictedImpact.engagementChange * 100).toFixed(1)}%
                            </p>
                          </div>
                          <div className="text-center p-3 bg-purple-50 rounded-lg">
                            <p className="text-sm font-medium text-purple-800">Satisfaction Impact</p>
                            <p className="text-lg font-bold text-purple-600">
                              {recommendation.predictedImpact.satisfactionChange > 0 ? '+' : ''}
                              {(recommendation.predictedImpact.satisfactionChange * 100).toFixed(1)}%
                            </p>
                          </div>
                        </div>
                        
                        <div className="border-t pt-4">
                          <h6 className="text-sm font-medium text-gray-900 mb-2">Suggested Actions:</h6>
                          <div className="space-y-2">
                            {recommendation.suggestedActions.map((action, index) => (
                              <div key={index} className="flex items-center space-x-2">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <span className="text-sm text-gray-700">{action}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-4">
                        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                          <Award className="h-4 w-4" />
                          <span>Implement</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Sparkles className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No AI insights available yet</p>
                <p className="text-sm text-gray-500">Check back later for personalized recommendations</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="h-5 w-5" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>
    </div>
  );
}; 
