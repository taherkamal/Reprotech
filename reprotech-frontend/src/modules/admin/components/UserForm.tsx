import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Shield,
  Key,
  Settings,
  Save,
  UserPlus,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
  Building,
  Clock,
  Globe
} from 'lucide-react';
import { AdminUser, CreateUserForm, ModuleAccessConfig, UserStatus } from '../types/adminTypes';
import { UserRole } from '@/auth/types';
import { userManagementService } from '../services/userManagementService';
import { ModuleAccessEditor } from './ModuleAccessEditor';

interface UserFormProps {
  user?: AdminUser | null;
  onClose: () => void;
  onSave: () => void;
}

export const UserForm: React.FC<UserFormProps> = ({ user, onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'security' | 'permissions' | 'modules'>('basic');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState<CreateUserForm>({
    email: '',
    firstName: '',
    lastName: '',
    role: UserRole.CUSTOMER,
    department: '',
    position: '',
    phoneNumber: '',
    employeeId: '',
    licenseNumber: '',
    specialization: [],
    location: '',
    sendWelcomeEmail: true,
    mustChangePassword: true,
    moduleAccess: {
      commandCenter: {
        enabled: true,
        permissions: { view: true, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      animalLifecycle: {
        enabled: true,
        permissions: { view: true, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      reproductionWorkflow: {
        enabled: false,
        permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      laboratoryOperations: {
        enabled: false,
        permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      geneticIntelligence: {
        enabled: false,
        permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      businessOperations: {
        enabled: false,
        permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      supplyChain: {
        enabled: false,
        permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      },
      researchDevelopment: {
        enabled: false,
        permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
        pages: []
      }
    }
  });

  const [userStatus, setUserStatus] = useState<UserStatus>(UserStatus.ACTIVE);

  // Initialize form data when editing
  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department || '',
        position: user.position || '',
        phoneNumber: user.phoneNumber || '',
        employeeId: user.employeeId || '',
        licenseNumber: user.licenseNumber || '',
        specialization: user.specialization || [],
        location: user.location || '',
        sendWelcomeEmail: false,
        mustChangePassword: user.mustChangePassword,
        moduleAccess: user.moduleAccess
      });
      setUserStatus(user.status);
    }
  }, [user]);

  const handleInputChange = (field: keyof CreateUserForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSpecializationChange = (specialization: string, checked: boolean) => {
    const currentSpecs = formData.specialization || [];
    if (checked) {
      handleInputChange('specialization', [...currentSpecs, specialization]);
    } else {
      handleInputChange('specialization', currentSpecs.filter(s => s !== specialization));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.role) newErrors.role = 'Role is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (user) {
        // Update existing user
        await userManagementService.updateUser(user.id, {
          ...formData,
          id: user.id,
          status: userStatus
        });
      } else {
        // Create new user
        await userManagementService.createUser(formData);
      }
      onSave();
    } catch (error) {
      console.error('Error saving user:', error);
      setErrors({ submit: 'Failed to save user. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const departments = [
    'Administration',
    'Veterinary',
    'Laboratory',
    'Research',
    'Customer Service',
    'Finance',
    'IT Support'
  ];

  const locations = [
    'Main Office',
    'Lab A',
    'Lab B',
    'Field Unit 1',
    'Field Unit 2',
    'Remote'
  ];

  const specializations = [
    'Reproduction',
    'Genetics',
    'Surgery',
    'Diagnostics',
    'Research',
    'Pathology',
    'Pharmacology',
    'Microbiology'
  ];

  const tabs = [
    { id: 'basic', label: 'Basic Information', icon: User },
    { id: 'security', label: 'Security Settings', icon: Shield },
    { id: 'permissions', label: 'Role & Permissions', icon: Key },
    { id: 'modules', label: 'Module Access', icon: Settings }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
              {user ? <User className="h-6 w-6 text-white" /> : <UserPlus className="h-6 w-6 text-white" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user ? 'Edit User' : 'Create New User'}
              </h2>
              <p className="text-gray-600">
                {user ? `Modify ${user.name}'s account` : 'Add a new user to the system'}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`
                    flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200
                    ${isActive 
                      ? 'border-blue-500 text-blue-600 bg-blue-50' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Form Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {/* Basic Information Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Personal Information</span>
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.firstName ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter first name"
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.lastName ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter last name"
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.email ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter email address"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                {/* Professional Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                    <Building className="h-5 w-5" />
                    <span>Professional Information</span>
                  </h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employee ID
                    </label>
                    <input
                      type="text"
                      value={formData.employeeId}
                      onChange={(e) => handleInputChange('employeeId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter employee ID"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Department
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) => handleInputChange('department', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select department</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Position
                    </label>
                    <input
                      type="text"
                      value={formData.position}
                      onChange={(e) => handleInputChange('position', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter job position"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <select
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select location</option>
                      {locations.map(loc => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      License Number
                    </label>
                    <input
                      type="text"
                      value={formData.licenseNumber}
                      onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter professional license number"
                    />
                  </div>
                </div>
              </div>

              {/* Specializations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Specializations
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {specializations.map(spec => (
                    <label key={spec} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.specialization?.includes(spec) || false}
                        onChange={(e) => handleSpecializationChange(spec, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{spec}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Security Settings Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Security & Access Settings</span>
              </h3>

              {user && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account Status
                  </label>
                  <select
                    value={userStatus}
                    onChange={(e) => setUserStatus(e.target.value as UserStatus)}
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={UserStatus.ACTIVE}>Active</option>
                    <option value={UserStatus.INACTIVE}>Inactive</option>
                    <option value={UserStatus.SUSPENDED}>Suspended</option>
                    <option value={UserStatus.LOCKED}>Locked</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formData.mustChangePassword}
                      onChange={(e) => handleInputChange('mustChangePassword', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Must change password on first login
                    </span>
                  </label>
                </div>

                {!user && (
                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.sendWelcomeEmail}
                        onChange={(e) => handleInputChange('sendWelcomeEmail', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Send welcome email with login instructions
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Role & Permissions Tab */}
          {activeTab === 'permissions' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Key className="h-5 w-5" />
                <span>Role & Permission Level</span>
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  User Role *
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.values(UserRole).map(role => (
                    <label
                      key={role}
                      className={`
                        relative flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200
                        ${formData.role === role ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                      `}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role}
                        checked={formData.role === role}
                        onChange={(e) => handleInputChange('role', e.target.value)}
                        className="sr-only"
                      />
                      <div className={`
                        w-4 h-4 rounded-full border-2 flex items-center justify-center
                        ${formData.role === role ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}
                      `}>
                        {formData.role === role && (
                          <div className="w-2 h-2 rounded-full bg-white"></div>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </div>
                        <div className="text-sm text-gray-500">
                          {role === UserRole.ADMIN && 'Full system access and user management'}
                          {role === UserRole.VETERINARIAN && 'Clinical procedures and patient management'}
                          {role === UserRole.LAB_TECHNICIAN && 'Laboratory operations and testing'}
                          {role === UserRole.CUSTOMER && 'Limited access to own data and reports'}
                          {role === UserRole.VIEWER && 'Read-only access to assigned modules'}
                        </div>
                      </div>
                      {formData.role === role && (
                        <CheckCircle className="absolute top-2 right-2 h-5 w-5 text-blue-500" />
                      )}
                    </label>
                  ))}
                </div>
                {errors.role && (
                  <p className="mt-1 text-sm text-red-600">{errors.role}</p>
                )}
              </div>
            </div>
          )}

          {/* Module Access Tab */}
          {activeTab === 'modules' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Module Access Configuration</span>
              </h3>
              
              <ModuleAccessEditor
                moduleAccess={formData.moduleAccess}
                onChange={(access) => handleInputChange('moduleAccess', access)}
                userRole={formData.role}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {errors.submit && (
              <div className="flex items-center space-x-2 text-red-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">{errors.submit}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Save className="h-4 w-4" />
                  <span>{user ? 'Update User' : 'Create User'}</span>
                </div>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}; 