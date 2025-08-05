import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  Shield,
  Clock,
  Edit,
  Eye,
  Globe,
  Calendar,
  Settings
} from 'lucide-react';
import { AdminUser, UserStatus } from '../types/adminTypes';
import { UserRole } from '@/auth/types';

interface UserDetailsModalProps {
  user: AdminUser;
  onClose: () => void;
  onEdit: () => void;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({ user, onClose, onEdit }) => {
  const getStatusColor = (status: UserStatus): string => {
    switch (status) {
      case UserStatus.ACTIVE: return 'bg-green-100 text-green-800 border-green-200';
      case UserStatus.INACTIVE: return 'bg-gray-100 text-gray-800 border-gray-200';
      case UserStatus.SUSPENDED: return 'bg-red-100 text-red-800 border-red-200';
      case UserStatus.PENDING: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case UserStatus.LOCKED: return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleColor = (role: UserRole): string => {
    switch (role) {
      case UserRole.ADMIN: return 'bg-purple-100 text-purple-800 border-purple-200';
      case UserRole.VETERINARIAN: return 'bg-blue-100 text-blue-800 border-blue-200';
      case UserRole.LAB_TECHNICIAN: return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case UserRole.CUSTOMER: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString() + ' ' + new Date(dateString).toLocaleTimeString();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-4">
            <div className="relative">
              {user.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
                  <User className="h-8 w-8 text-gray-500" />
                </div>
              )}
              {user.isOnline && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 border-2 border-white rounded-full"></div>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
              <p className="text-gray-600">{user.email}</p>
              <div className="flex items-center space-x-2 mt-1">
                <Badge className={`${getRoleColor(user.role)} border text-xs`}>
                  {user.role.replace('_', ' ')}
                </Badge>
                <Badge className={`${getStatusColor(user.status)} border text-xs`}>
                  {user.status}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <Card className="border-0 shadow-sm bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Personal Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-900">{user.email}</span>
                </div>
                {user.phoneNumber && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{user.phoneNumber}</span>
                  </div>
                )}
                {user.location && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{user.location}</span>
                  </div>
                )}
                {user.timezone && (
                  <div className="flex items-center space-x-3">
                    <Globe className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{user.timezone}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Professional Information */}
            <Card className="border-0 shadow-sm bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Building className="h-5 w-5" />
                  <span>Professional Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {user.employeeId && (
                  <div>
                    <span className="text-xs text-gray-500">Employee ID</span>
                    <p className="text-sm font-medium text-gray-900">{user.employeeId}</p>
                  </div>
                )}
                {user.department && (
                  <div>
                    <span className="text-xs text-gray-500">Department</span>
                    <p className="text-sm font-medium text-gray-900">{user.department}</p>
                  </div>
                )}
                {user.position && (
                  <div>
                    <span className="text-xs text-gray-500">Position</span>
                    <p className="text-sm font-medium text-gray-900">{user.position}</p>
                  </div>
                )}
                {user.licenseNumber && (
                  <div>
                    <span className="text-xs text-gray-500">License Number</span>
                    <p className="text-sm font-medium text-gray-900">{user.licenseNumber}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Security Information */}
            <Card className="border-0 shadow-sm bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Security & Access</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Two-Factor Authentication</span>
                  <Badge variant={user.twoFactorEnabled ? "success" : "secondary"} className="text-xs">
                    {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Account Status</span>
                  <Badge className={`${getStatusColor(user.status)} border text-xs`}>
                    {user.status}
                  </Badge>
                </div>
                {user.failedLoginAttempts > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Failed Login Attempts</span>
                    <span className="text-sm font-medium text-orange-600">{user.failedLoginAttempts}</span>
                  </div>
                )}
                {user.accountLocked && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Account Locked</span>
                    <Badge variant="destructive" className="text-xs">Yes</Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Activity Information */}
            <Card className="border-0 shadow-sm bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Activity & Timestamps</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="text-xs text-gray-500">Created</span>
                  <p className="text-sm font-medium text-gray-900">{formatDate(user.createdAt)}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Last Login</span>
                  <p className="text-sm font-medium text-gray-900">{formatDate(user.lastLogin)}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Last Activity</span>
                  <p className="text-sm font-medium text-gray-900">{formatDate(user.lastActivity)}</p>
                </div>
                {user.modifiedAt && (
                  <div>
                    <span className="text-xs text-gray-500">Last Modified</span>
                    <p className="text-sm font-medium text-gray-900">{formatDate(user.modifiedAt)}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Specializations */}
          {user.specialization && user.specialization.length > 0 && (
            <Card className="border-0 shadow-sm bg-gray-50 mt-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>Specializations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {user.specialization.map(spec => (
                    <Badge key={spec} variant="secondary" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Session Information */}
          {user.sessionInfo && (
            <Card className="border-0 shadow-sm bg-gray-50 mt-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span>Current Session</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Session Status</span>
                  <Badge variant={user.sessionInfo.isActive ? "success" : "secondary"} className="text-xs">
                    {user.sessionInfo.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div>
                  <span className="text-xs text-gray-500">IP Address</span>
                  <p className="text-sm font-medium text-gray-900">{user.sessionInfo.ipAddress}</p>
                </div>
                {user.sessionInfo.location && (
                  <div>
                    <span className="text-xs text-gray-500">Location</span>
                    <p className="text-sm font-medium text-gray-900">{user.sessionInfo.location}</p>
                  </div>
                )}
                <div>
                  <span className="text-xs text-gray-500">Login Time</span>
                  <p className="text-sm font-medium text-gray-900">{formatDate(user.sessionInfo.loginTime)}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}; 