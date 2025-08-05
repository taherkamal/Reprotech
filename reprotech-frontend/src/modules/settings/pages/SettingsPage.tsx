import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  User, 
  Settings as SettingsIcon, 
  Lock, 
  Globe,
  Save,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Camera,
  Mail,
  UserCircle,
  Shield,
  Palette,
  Bell,
  Languages
} from 'lucide-react';
import { useAuth } from '@/auth';
import { useNotifications } from '@/components/notifications/NotificationProvider';
import { UserRole } from '@/auth/types';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { EnhancedLanguageToggle } from '@/components/ui/EnhancedLanguageToggle';

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface PreferencesData {
  language: string;
  theme: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  timezone: string;
}

const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, updateProfile } = useAuth();
  const { showSuccess, showError, showWarning } = useNotifications();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'password'>('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Profile state
  const [profileData, setProfileData] = useState<ProfileData>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    role: user?.role || 'USER' as UserRole,
    avatar: user?.avatar || ''
  });

  // Password state
  const [passwordData, setPasswordData] = useState<PasswordData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Preferences state
  const [preferencesData, setPreferencesData] = useState<PreferencesData>({
    language: i18n.language,
    theme: localStorage.getItem('theme') || 'light',
    notifications: {
      email: true,
      push: true,
      sms: false
    },
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });

  // Update profile data when user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        role: user.role || 'USER' as UserRole,
        avatar: user.avatar || ''
      });
    }
  }, [user]);

  // Validation functions
  const validateProfile = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!profileData.firstName.trim()) {
      newErrors.firstName = t('forms.validation.required');
    }
    if (!profileData.lastName.trim()) {
      newErrors.lastName = t('forms.validation.required');
    }
    if (!profileData.email.trim()) {
      newErrors.email = t('forms.validation.required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
      newErrors.email = t('forms.validation.email');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = t('forms.validation.required');
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = t('forms.validation.required');
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = t('forms.validation.minLength', { count: 6 });
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = t('auth.register.passwordMismatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle functions
  const handleProfileUpdate = async () => {
    if (!validateProfile()) return;

    setIsLoading(true);
    try {
      await updateProfile(profileData);
      showSuccess(t('settings.profile.updateSuccess'), {
        title: t('settings.profile.profileUpdated')
      });
    } catch (error) {
      showError(t('settings.profile.updateError'), {
        title: t('common.error')
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!validatePassword()) return;

    setIsLoading(true);
    try {
      // Simulate password change API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      
      showSuccess(t('settings.password.changeSuccess'), {
        title: t('settings.password.passwordChanged')
      });
    } catch (error) {
      showError(t('settings.password.changeError'), {
        title: t('common.error')
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreferencesUpdate = async () => {
    setIsLoading(true);
    try {
      // Update language
      if (preferencesData.language !== i18n.language) {
        await i18n.changeLanguage(preferencesData.language);
        localStorage.setItem('language', preferencesData.language);
      }

      // Update theme
      localStorage.setItem('theme', preferencesData.theme);
      document.documentElement.setAttribute('data-theme', preferencesData.theme);

      showSuccess(t('settings.preferences.updateSuccess'), {
        title: t('settings.preferences.preferencesUpdated')
      });
    } catch (error) {
      showError(t('settings.preferences.updateError'), {
        title: t('common.error')
      });
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    {
      id: 'profile' as const,
      label: t('settings.tabs.profile'),
      icon: User,
      color: 'blue'
    },
    {
      id: 'preferences' as const,
      label: t('settings.tabs.preferences'),
      icon: SettingsIcon,
      color: 'green'
    },
    {
      id: 'password' as const,
      label: t('settings.tabs.password'),
      icon: Lock,
      color: 'orange'
    }
  ];

  const ProfileTab = () => (
    <div className="space-y-6">
      {/* Avatar Section */}
      <div className="flex items-center space-x-6">
        <div className="relative">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            {profileData.avatar ? (
              <img 
                src={profileData.avatar} 
                alt="Avatar" 
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <UserCircle className="h-12 w-12 text-white" />
            )}
          </div>
          <button className="absolute -bottom-1 -right-1 h-6 w-6 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
            <Camera className="h-3 w-3" />
          </button>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {profileData.firstName} {profileData.lastName}
          </h3>
          <p className="text-gray-600">{profileData.email}</p>
          <Badge variant="secondary" className="mt-1">
            {t(`auth.roles.${profileData.role?.toLowerCase()}`)}
          </Badge>
        </div>
      </div>

      {/* Profile Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('settings.profile.firstName')}
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={profileData.firstName}
              onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
              className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.firstName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder={t('settings.profile.firstName')}
            />
          </div>
          {errors.firstName && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errors.firstName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('settings.profile.lastName')}
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={profileData.lastName}
              onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
              className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.lastName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder={t('settings.profile.lastName')}
            />
          </div>
          {errors.lastName && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errors.lastName}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('settings.profile.email')}
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="email"
              value={profileData.email}
              onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
              className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder={t('settings.profile.email')}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleProfileUpdate}
          disabled={isLoading}
          className="flex items-center"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {t('settings.profile.updateProfile')}
        </Button>
      </div>
    </div>
  );

  const PreferencesTab = () => (
    <div className="space-y-6">
      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Languages className="h-5 w-5 mr-2" />
            {t('settings.preferences.language')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('settings.preferences.selectLanguage')}
              </label>
              <select
                value={preferencesData.language}
                onChange={(e) => setPreferencesData(prev => ({ ...prev, language: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="ar">العربية (Arabic)</option>
              </select>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <Globe className="h-5 w-5 text-blue-600 mr-2" />
                <span className="text-sm text-blue-800">{t('settings.preferences.currentLanguage')}</span>
              </div>
              <EnhancedLanguageToggle variant="full" showTranslationFeatures={true} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Palette className="h-5 w-5 mr-2" />
            {t('settings.preferences.theme')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setPreferencesData(prev => ({ ...prev, theme: 'light' }))}
                className={`p-4 border-2 rounded-lg flex items-center justify-center transition-colors ${
                  preferencesData.theme === 'light'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-center">
                  <div className="h-8 w-8 mx-auto mb-2 bg-white rounded border-2 border-gray-300" />
                  <span className="text-sm">{t('settings.preferences.lightTheme')}</span>
                </div>
              </button>
              <button
                onClick={() => setPreferencesData(prev => ({ ...prev, theme: 'dark' }))}
                className={`p-4 border-2 rounded-lg flex items-center justify-center transition-colors ${
                  preferencesData.theme === 'dark'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-center">
                  <div className="h-8 w-8 mx-auto mb-2 bg-gray-800 rounded border-2 border-gray-600" />
                  <span className="text-sm">{t('settings.preferences.darkTheme')}</span>
                </div>
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            {t('settings.preferences.notifications')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { key: 'email', label: t('settings.preferences.emailNotifications') },
              { key: 'push', label: t('settings.preferences.pushNotifications') },
              { key: 'sms', label: t('settings.preferences.smsNotifications') }
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{label}</span>
                <button
                  onClick={() => setPreferencesData(prev => ({
                    ...prev,
                    notifications: {
                      ...prev.notifications,
                      [key]: !prev.notifications[key as keyof typeof prev.notifications]
                    }
                  }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    preferencesData.notifications[key as keyof typeof preferencesData.notifications]
                      ? 'bg-blue-600'
                      : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      preferencesData.notifications[key as keyof typeof preferencesData.notifications]
                        ? 'translate-x-6'
                        : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handlePreferencesUpdate}
          disabled={isLoading}
          className="flex items-center"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {t('settings.preferences.updatePreferences')}
        </Button>
      </div>
    </div>
  );

  const PasswordTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            {t('settings.password.changePassword')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Current Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('settings.password.currentPassword')}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                  className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.currentPassword ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('settings.password.currentPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.currentPassword && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {errors.currentPassword}
                </p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('settings.password.newPassword')}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                  className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.newPassword ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('settings.password.newPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {errors.newPassword}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('settings.password.confirmPassword')}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('settings.password.confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Password Requirements */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                {t('settings.password.requirements')}
              </h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li className="flex items-center">
                  <Check className={`h-3 w-3 mr-2 ${
                    passwordData.newPassword.length >= 6 ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  {t('settings.password.minLength')}
                </li>
                <li className="flex items-center">
                  <Check className={`h-3 w-3 mr-2 ${
                    /[A-Z]/.test(passwordData.newPassword) ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  {t('settings.password.uppercase')}
                </li>
                <li className="flex items-center">
                  <Check className={`h-3 w-3 mr-2 ${
                    /[0-9]/.test(passwordData.newPassword) ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  {t('settings.password.number')}
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handlePasswordChange}
          disabled={isLoading}
          className="flex items-center"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
          ) : (
            <Lock className="h-4 w-4 mr-2" />
          )}
          {t('settings.password.changePassword')}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto h-16 w-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
          <SettingsIcon className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">{t('settings.title')}</h1>
        <p className="text-gray-600 mt-2">{t('settings.subtitle')}</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'profile' && <ProfileTab />}
        {activeTab === 'preferences' && <PreferencesTab />}
        {activeTab === 'password' && <PasswordTab />}
      </div>
    </div>
  );
};

export default SettingsPage; 
