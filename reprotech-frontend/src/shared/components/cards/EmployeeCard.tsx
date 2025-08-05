import React, { useState, useEffect } from 'react';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Edit, 
  ExternalLink, 
  AlertCircle, 
  Badge,
  Briefcase,
  Users,
  Info,
  Clock,
  Shield,
  Award,
  GraduationCap
} from 'lucide-react';
import { entityValidationService } from '../../../services/entityValidationService';

interface Employee {
  id: string;
  employeeNumber: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  startDate?: string;
  endDate?: string;
  manager?: string;
  directReports?: number;
  salary?: number;
  currency?: string;
  workLocation?: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
  specializations?: string[];
  certifications?: string[];
  skills?: string[];
  avatar?: string;
  bio?: string;
  emergencyContact?: {
    name?: string;
    phone?: string;
    relationship?: string;
  };
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  performanceRating?: 'EXCELLENT' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_IMPROVEMENT';
  lastReview?: string;
  nextReview?: string;
  vacationDays?: number;
  sickDays?: number;
  territory?: string;
}

interface EmployeeCardProps {
  id: string;
  displayMode: 'compact' | 'full';
  showPhoto: boolean;
  editable: boolean;
  onClick?: () => void;
  onEdit?: (employee: Employee) => void;
  className?: string;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({
  id,
  displayMode,
  showPhoto,
  editable,
  onClick,
  onEdit,
  className = ''
}) => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmployee = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const validation = await entityValidationService.validateEmployeeExists(id);
        
        if (validation.exists && validation.entityData) {
          setEmployee(validation.entityData);
        } else {
          setError(validation.error || 'Employee not found');
        }
      } catch (err) {
        setError('Failed to load employee data');
        console.error('Error fetching employee:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEmployee();
    } else {
      setError('Invalid employee ID');
      setLoading(false);
    }
  }, [id]);

  const getStatusColor = (status: string) => {
    const colors = {
      'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
      'INACTIVE': 'bg-gray-100 text-gray-800 border-gray-200',
      'ON_LEAVE': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'TERMINATED': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getEmploymentTypeColor = (type: string) => {
    const colors = {
      'FULL_TIME': 'bg-blue-100 text-blue-700',
      'PART_TIME': 'bg-purple-100 text-purple-700',
      'CONTRACT': 'bg-orange-100 text-orange-700',
      'INTERN': 'bg-green-100 text-green-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getEmploymentTypeIcon = (type: string) => {
    const icons = {
      'FULL_TIME': '💼',
      'PART_TIME': '⏰',
      'CONTRACT': '📄',
      'INTERN': '🎓'
    };
    return icons[type] || '👤';
  };

  const getPerformanceColor = (rating: string) => {
    const colors = {
      'EXCELLENT': 'text-green-600',
      'GOOD': 'text-blue-600',
      'SATISFACTORY': 'text-yellow-600',
      'NEEDS_IMPROVEMENT': 'text-red-600'
    };
    return colors[rating] || 'text-gray-600';
  };

  const getDepartmentIcon = (department: string) => {
    const icons = {
      'Clinical Operations': '🏥',
      'Laboratory': '🔬',
      'Sales': '💼',
      'Human Resources': '👥',
      'Finance': '💰',
      'IT': '💻',
      'Research': '🧪',
      'Administration': '📋'
    };
    return icons[department] || '🏢';
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculateTenure = (startDate: string) => {
    const start = new Date(startDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} days`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months !== 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(diffDays / 365);
      const remainingMonths = Math.floor((diffDays % 365) / 30);
      return `${years}y ${remainingMonths}m`;
    }
  };

  const handleEdit = () => {
    if (employee && onEdit) {
      onEdit(employee);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    }
  };

  if (loading) {
    return (
      <div className={`animate-pulse bg-gray-100 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          {showPhoto && (
            <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
          )}
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-red-700 text-sm">{error || 'Employee not found'}</span>
        </div>
      </div>
    );
  }

  if (displayMode === 'compact') {
    return (
      <div 
        className={`bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow ${
          onClick ? 'cursor-pointer hover:border-blue-300' : ''
        } ${className}`}
        onClick={handleCardClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {showPhoto && (
              <div className="relative">
                {employee.avatar ? (
                  <img 
                    src={employee.avatar} 
                    alt={employee.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
                    {employee.firstName?.charAt(0) || employee.name.charAt(0)}{employee.lastName?.charAt(0) || ''}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 text-sm">
                  {getEmploymentTypeIcon(employee.employmentType)}
                </div>
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900 truncate">{employee.name}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(employee.status)}`}>
                  {employee.status}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                <span className="flex items-center space-x-1">
                  <Badge className="h-3 w-3" />
                  <span>{employee.employeeNumber}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>{getDepartmentIcon(employee.department)}</span>
                  <span>{employee.department}</span>
                </span>
                <span className={`px-2 py-1 text-xs rounded ${getEmploymentTypeColor(employee.employmentType)}`}>
                  {employee.employmentType.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {employee.performanceRating === 'EXCELLENT' && (
              <Award className="h-4 w-4 text-yellow-500 fill-current" />
            )}
            {employee.certifications && employee.certifications.length > 0 && (
              <GraduationCap className="h-4 w-4 text-blue-500" />
            )}
            {editable && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit();
                }}
                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Edit className="h-4 w-4" />
              </button>
            )}
            {onClick && (
              <ExternalLink className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full display mode
  return (
    <div 
      className={`bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden ${
        onClick ? 'cursor-pointer hover:shadow-lg' : ''
      } ${className}`}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showPhoto && (
              <div className="relative">
                {employee.avatar ? (
                  <img 
                    src={employee.avatar} 
                    alt={employee.name}
                    className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                    {employee.firstName?.charAt(0) || employee.name.charAt(0)}{employee.lastName?.charAt(0) || ''}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 text-2xl bg-white rounded-full p-1">
                  {getEmploymentTypeIcon(employee.employmentType)}
                </div>
              </div>
            )}
            
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-bold text-gray-900">{employee.name}</h2>
                <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(employee.status)}`}>
                  {employee.status}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getEmploymentTypeColor(employee.employmentType)}`}>
                  {employee.employmentType.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-2 text-gray-600">
                <span className="flex items-center space-x-1">
                  <Badge className="h-4 w-4" />
                  <span className="font-medium">{employee.employeeNumber}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Briefcase className="h-4 w-4" />
                  <span>{employee.position}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>{getDepartmentIcon(employee.department)}</span>
                  <span>{employee.department}</span>
                </span>
              </div>
            </div>
          </div>

          {editable && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center space-x-2"
            >
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Phone className="h-5 w-5 text-emerald-600" />
              <span>Contact Information</span>
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <a 
                  href={`mailto:${employee.email}`}
                  className="font-medium text-emerald-600 hover:text-emerald-800 flex items-center space-x-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Mail className="h-4 w-4" />
                  <span>{employee.email}</span>
                </a>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <a 
                  href={`tel:${employee.phone}`}
                  className="font-medium text-emerald-600 hover:text-emerald-800 flex items-center space-x-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Phone className="h-4 w-4" />
                  <span>{employee.phone}</span>
                </a>
              </div>
              {employee.workLocation && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Work Location:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{employee.workLocation}</span>
                  </span>
                </div>
              )}
              {employee.territory && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Territory:</span>
                  <span className="font-medium">{employee.territory}</span>
                </div>
              )}
              {employee.address && (
                <div>
                  <span className="text-gray-600">Address:</span>
                  <div className="mt-1 text-sm text-gray-700">
                    {employee.address.street && <div>{employee.address.street}</div>}
                    <div>
                      {employee.address.city && `${employee.address.city}, `}
                      {employee.address.state && `${employee.address.state} `}
                      {employee.address.postalCode}
                    </div>
                    {employee.address.country && <div>{employee.address.country}</div>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Employment Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Briefcase className="h-5 w-5 text-blue-600" />
              <span>Employment Information</span>
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Position:</span>
                <span className="font-medium">{employee.position}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Department:</span>
                <span className="font-medium flex items-center space-x-1">
                  <span>{getDepartmentIcon(employee.department)}</span>
                  <span>{employee.department}</span>
                </span>
              </div>
              {employee.manager && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Manager:</span>
                  <span className="font-medium">{employee.manager}</span>
                </div>
              )}
              {employee.directReports !== undefined && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Direct Reports:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{employee.directReports}</span>
                  </span>
                </div>
              )}
              {employee.startDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Start Date:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(employee.startDate).toLocaleDateString()}</span>
                  </span>
                </div>
              )}
              {employee.startDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tenure:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{calculateTenure(employee.startDate)}</span>
                  </span>
                </div>
              )}
              {employee.salary && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Salary:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(employee.salary, employee.currency)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Skills & Performance */}
        {(employee.specializations || employee.certifications || employee.skills || employee.performanceRating) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Skills & Specializations */}
              {(employee.specializations || employee.certifications || employee.skills) && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <span>Skills & Qualifications</span>
                  </h4>
                  
                  {employee.specializations && employee.specializations.length > 0 && (
                    <div>
                      <span className="text-sm font-medium text-gray-600">Specializations:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {employee.specializations.map((spec, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {employee.certifications && employee.certifications.length > 0 && (
                    <div>
                      <span className="text-sm font-medium text-gray-600">Certifications:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {employee.certifications.map((cert, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {employee.skills && employee.skills.length > 0 && (
                    <div>
                      <span className="text-sm font-medium text-gray-600">Skills:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {employee.skills.map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Performance & Reviews */}
              {(employee.performanceRating || employee.lastReview || employee.nextReview || employee.vacationDays) && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
                    <Award className="h-4 w-4 text-yellow-600" />
                    <span>Performance & Benefits</span>
                  </h4>
                  
                  {employee.performanceRating && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Performance:</span>
                      <span className={`font-medium flex items-center space-x-1 ${getPerformanceColor(employee.performanceRating)}`}>
                        <Award className="h-4 w-4" />
                        <span>{employee.performanceRating.replace('_', ' ')}</span>
                      </span>
                    </div>
                  )}
                  
                  {employee.lastReview && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Review:</span>
                      <span className="font-medium">{new Date(employee.lastReview).toLocaleDateString()}</span>
                    </div>
                  )}
                  
                  {employee.nextReview && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Next Review:</span>
                      <span className="font-medium">{new Date(employee.nextReview).toLocaleDateString()}</span>
                    </div>
                  )}
                  
                  {employee.vacationDays !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Vacation Days:</span>
                      <span className="font-medium">{employee.vacationDays} remaining</span>
                    </div>
                  )}
                  
                  {employee.sickDays !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sick Days:</span>
                      <span className="font-medium">{employee.sickDays} used</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bio & Emergency Contact */}
        {(employee.bio || employee.emergencyContact) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            {employee.bio && (
              <div className="mb-4 space-y-2">
                <h4 className="font-semibold text-gray-900">Bio</h4>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-md">{employee.bio}</p>
              </div>
            )}

            {employee.emergencyContact && (
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Emergency Contact</h4>
                <div className="bg-red-50 p-3 rounded-md space-y-1">
                  {employee.emergencyContact.name && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{employee.emergencyContact.name}</span>
                    </div>
                  )}
                  {employee.emergencyContact.phone && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{employee.emergencyContact.phone}</span>
                    </div>
                  )}
                  {employee.emergencyContact.relationship && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Relationship:</span>
                      <span className="font-medium">{employee.emergencyContact.relationship}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeCard; 