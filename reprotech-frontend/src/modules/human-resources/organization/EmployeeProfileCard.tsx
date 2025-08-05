import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Users, 
  Star, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Briefcase,
  Building,
  Award,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Eye,
  Edit,
  MoreHorizontal
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmployeeProfile, OnboardingPhase, HierarchyLevel } from '../types/hrOrgTypes';

interface EmployeeProfileCardProps {
  employee: EmployeeProfile;
  variant?: 'compact' | 'detailed' | 'org_chart' | 'onboarding';
  showActions?: boolean;
  onEdit?: (employeeId: string) => void;
  onViewDetails?: (employeeId: string) => void;
  onAssignMentor?: (employeeId: string) => void;
  className?: string;
}

const EmployeeProfileCard: React.FC<EmployeeProfileCardProps> = ({
  employee,
  variant = 'detailed',
  showActions = true,
  onEdit,
  onViewDetails,
  onAssignMentor,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'onboarding': return 'blue';
      case 'on_leave': return 'yellow';
      case 'inactive': return 'gray';
      case 'terminated': return 'red';
      default: return 'gray';
    }
  };

  const getPerformanceBadgeColor = (badge?: string) => {
    switch (badge) {
      case 'outstanding': return 'purple';
      case 'exceeds': return 'green';
      case 'meets': return 'blue';
      case 'below': return 'yellow';
      case 'unsatisfactory': return 'red';
      default: return 'gray';
    }
  };

  const getOnboardingPhaseColor = (phase: OnboardingPhase) => {
    switch (phase) {
      case 'pre_arrival': return 'gray';
      case 'first_day': return 'blue';
      case 'first_week': return 'indigo';
      case 'first_month': return 'purple';
      case 'probation': return 'yellow';
      case 'completed': return 'green';
      default: return 'gray';
    }
  };

  const formatPhaseLabel = (phase: OnboardingPhase) => {
    switch (phase) {
      case 'pre_arrival': return 'Pre-Arrival';
      case 'first_day': return 'First Day';
      case 'first_week': return 'First Week';
      case 'first_month': return 'First Month';
      case 'probation': return 'Probation Period';
      case 'completed': return 'Completed';
      default: return phase;
    }
  };

  const getLevelColor = (level: HierarchyLevel) => {
    switch (level) {
      case 'CEO': return 'purple';
      case 'Executive': return 'indigo';
      case 'Director': return 'blue';
      case 'Manager': return 'green';
      case 'Senior Staff': return 'teal';
      case 'Staff': return 'gray';
      case 'Junior Staff': return 'slate';
      case 'Intern': return 'orange';
      default: return 'gray';
    }
  };

  const renderCompactCard = () => (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-center space-x-3">
        <div className="relative">
          {employee.personalInfo.photoUrl ? (
            <img
              src={employee.personalInfo.photoUrl}
              alt={`${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600" />
            </div>
          )}
          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
            employee.employment.status === 'active' ? 'bg-green-400' : 
            employee.employment.status === 'onboarding' ? 'bg-blue-400' : 'bg-gray-400'
          }`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {employee.personalInfo.firstName} {employee.personalInfo.lastName}
          </h3>
          <p className="text-xs text-gray-500 truncate">{employee.employment.position}</p>
          <p className="text-xs text-gray-400 truncate">{employee.employment.department}</p>
        </div>

        {employee.onboarding?.isOnboarding && (
          <div className="text-right">
            <div className="text-xs font-medium text-blue-600">
              {employee.onboarding.progress}%
            </div>
            <div className="w-12 bg-gray-200 rounded-full h-1.5">
              <div 
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                style={{ width: `${employee.onboarding.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderOrgChartCard = () => (
    <div className={`bg-white rounded-lg border-2 border-gray-200 p-3 shadow-sm hover:shadow-md transition-all ${className}`}>
      <div className="text-center">
        <div className="relative mx-auto mb-2">
          {employee.personalInfo.photoUrl ? (
            <img
              src={employee.personalInfo.photoUrl}
              alt={`${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`}
              className="w-12 h-12 rounded-full object-cover mx-auto"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
              <User className="w-6 h-6 text-blue-600" />
            </div>
          )}
          <Badge 
            color={getLevelColor(employee.organizational.level)}
            className="absolute -bottom-1 -right-1 text-xs px-1"
          >
            {employee.organizational.level}
          </Badge>
        </div>
        
        <h3 className="text-sm font-semibold text-gray-900 mb-1">
          {employee.personalInfo.firstName} {employee.personalInfo.lastName}
        </h3>
        <p className="text-xs text-gray-600 mb-1">{employee.employment.position}</p>
        <p className="text-xs text-gray-500">{employee.employment.department}</p>
        
        {employee.organizational.directReports.length > 0 && (
          <div className="flex items-center justify-center mt-2 text-xs text-gray-500">
            <Users className="w-3 h-3 mr-1" />
            {employee.organizational.directReports.length} reports
          </div>
        )}
      </div>
    </div>
  );

  const renderOnboardingCard = () => (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="relative">
          {employee.personalInfo.photoUrl ? (
            <img
              src={employee.personalInfo.photoUrl}
              alt={`${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
          )}
          <Badge 
            color={getStatusColor(employee.employment.status)}
            className="absolute -bottom-1 -right-1 text-xs"
          >
            {employee.employment.status}
          </Badge>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {employee.personalInfo.firstName} {employee.personalInfo.lastName}
            </h3>
            {employee.onboarding?.isOnboarding && (
              <Badge color={getOnboardingPhaseColor(employee.onboarding.currentPhase)}>
                {formatPhaseLabel(employee.onboarding.currentPhase)}
              </Badge>
            )}
          </div>
          
          <div className="space-y-1 text-sm text-gray-600 mb-3">
            <div className="flex items-center">
              <Briefcase className="w-4 h-4 mr-2" />
              {employee.employment.position}
            </div>
            <div className="flex items-center">
              <Building className="w-4 h-4 mr-2" />
              {employee.employment.department}
            </div>
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              Started {new Date(employee.employment.startDate).toLocaleDateString()}
            </div>
          </div>

          {employee.onboarding?.isOnboarding && (
            <div className="bg-blue-50 rounded-lg p-3 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900">Onboarding Progress</span>
                <span className="text-sm font-semibold text-blue-900">
                  {employee.onboarding.progress}%
                </span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${employee.onboarding.progress}%` }}
                />
              </div>
              {employee.onboarding.mentorId && (
                <div className="flex items-center mt-2 text-sm text-blue-700">
                  <User className="w-4 h-4 mr-1" />
                  Mentor Assigned
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderDetailedCard = () => (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            {employee.personalInfo.photoUrl ? (
              <img
                src={employee.personalInfo.photoUrl}
                alt={`${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-8 h-8 text-blue-600" />
              </div>
            )}
            <Badge 
              color={getStatusColor(employee.employment.status)}
              className="absolute -bottom-1 -right-1"
            >
              {employee.employment.status}
            </Badge>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              {employee.personalInfo.firstName} {employee.personalInfo.lastName}
            </h2>
            <p className="text-gray-600 mb-1">{employee.employment.position}</p>
            <p className="text-gray-500">{employee.employment.department}</p>
            
            <div className="flex items-center space-x-3 mt-2">
              <Badge color={getLevelColor(employee.organizational.level)}>
                {employee.organizational.level}
              </Badge>
              {employee.performance.performanceBadge && (
                <Badge color={getPerformanceBadgeColor(employee.performance.performanceBadge)}>
                  <Star className="w-3 h-3 mr-1" />
                  {employee.performance.performanceBadge}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {showActions && (
          <div className="flex space-x-2">
            {onViewDetails && (
              <Button variant="outline" size="sm" onClick={() => onViewDetails(employee.id)}>
                <Eye className="w-4 h-4 mr-1" />
                View
              </Button>
            )}
            {onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit(employee.id)}>
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
            )}
            <Button variant="outline" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Contact Information */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Contact Information</h3>
          <div className="space-y-2">
            <div className="flex items-center text-sm text-gray-600">
              <Mail className="w-4 h-4 mr-2" />
              {employee.personalInfo.email}
            </div>
            {employee.personalInfo.phone && (
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-2" />
                {employee.personalInfo.phone}
              </div>
            )}
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="w-4 h-4 mr-2" />
              {employee.employment.location}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Employment Details</h3>
          <div className="space-y-2">
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="w-4 h-4 mr-2" />
              Started {new Date(employee.employment.startDate).toLocaleDateString()}
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Briefcase className="w-4 h-4 mr-2" />
              {employee.employment.employmentType.replace('_', ' ')}
            </div>
            {employee.organizational.supervisorName && (
              <div className="flex items-center text-sm text-gray-600">
                <Users className="w-4 h-4 mr-2" />
                Reports to {employee.organizational.supervisorName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Onboarding Status */}
      {employee.onboarding?.isOnboarding && (
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-blue-900">Onboarding Progress</h3>
            <Badge color={getOnboardingPhaseColor(employee.onboarding.currentPhase)}>
              {formatPhaseLabel(employee.onboarding.currentPhase)}
            </Badge>
          </div>
          
          <div className="mb-3">
            <div className="flex justify-between text-sm text-blue-700 mb-1">
              <span>Progress</span>
              <span>{employee.onboarding.progress}% Complete</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${employee.onboarding.progress}%` }}
              />
            </div>
          </div>
          
          {employee.onboarding.mentorId && onAssignMentor && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAssignMentor(employee.id)}
              className="text-blue-700 border-blue-200 hover:bg-blue-100"
            >
              <User className="w-4 h-4 mr-1" />
              View Mentor
            </Button>
          )}
        </div>
      )}

      {/* Performance & Attendance Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        {employee.performance.currentRating && (
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Performance</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Current Rating</span>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 mr-1" />
                  <span className="text-sm font-medium">{employee.performance.currentRating}/10</span>
                </div>
              </div>
              {employee.performance.lastReviewDate && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Review</span>
                  <span className="text-sm">{new Date(employee.performance.lastReviewDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Attendance (Last 30 Days)</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Attendance Rate</span>
              <div className="flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  employee.attendance.attendanceRate >= 95 ? 'bg-green-400' :
                  employee.attendance.attendanceRate >= 85 ? 'bg-yellow-400' : 'bg-red-400'
                }`} />
                <span className="text-sm font-medium">{employee.attendance.attendanceRate}%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Days Present</span>
              <span className="text-sm">{employee.attendance.daysPresent}</span>
            </div>
            {employee.attendance.daysAbsent > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Days Absent</span>
                <span className="text-sm text-red-600">{employee.attendance.daysAbsent}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Additional Information */}
      {(employee.organizational.directReports.length > 0 || employee.organizational.orgPath.length > 0) && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 mr-1" />
            ) : (
              <ChevronDown className="w-4 h-4 mr-1" />
            )}
            Additional Information
          </button>
          
          {isExpanded && (
            <div className="mt-4 space-y-4">
              {employee.organizational.orgPath.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Organizational Path</h4>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    {employee.organizational.orgPath.map((path, index) => (
                      <React.Fragment key={index}>
                        <span>{path}</span>
                        {index < employee.organizational.orgPath.length - 1 && (
                          <ChevronDown className="w-3 h-3 rotate-270" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
              
              {employee.organizational.directReports.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Direct Reports</h4>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    {employee.organizational.directReports.length} team members
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Render based on variant
  switch (variant) {
    case 'compact':
      return renderCompactCard();
    case 'org_chart':
      return renderOrgChartCard();
    case 'onboarding':
      return renderOnboardingCard();
    case 'detailed':
    default:
      return renderDetailedCard();
  }
};

export default EmployeeProfileCard; 