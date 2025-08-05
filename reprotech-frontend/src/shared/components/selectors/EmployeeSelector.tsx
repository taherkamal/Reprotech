import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X, User, Building, Award, Clock, MapPin, Phone, Mail } from 'lucide-react';

interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  department: string;
  specialization?: string;
  location: string;
  phone?: string;
  email?: string;
  status: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  hireDate: string;
  certifications?: string[];
  experience?: number; // years
  branchId?: string;
  branchName?: string;
  shift?: 'Morning' | 'Evening' | 'Night' | 'Flexible';
  level?: 'Junior' | 'Senior' | 'Lead' | 'Manager' | 'Director';
}

interface EmployeeSelectorProps {
  onSelect: (employee: Employee | null) => void;
  defaultValue?: Employee;
  label?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  departmentFilter?: string;
  roleFilter?: string;
  branchFilter?: string;
  statusFilter?: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  showOnlyActive?: boolean;
  specializationFilter?: string;
  levelFilter?: 'Junior' | 'Senior' | 'Lead' | 'Manager' | 'Director';
  multiple?: boolean;
  maxSelections?: number;
}

const EmployeeSelector: React.FC<EmployeeSelectorProps> = ({
  onSelect,
  defaultValue,
  label = "Employee",
  required = false,
  placeholder = "Search employees...",
  disabled = false,
  error,
  className = "",
  departmentFilter,
  roleFilter,
  branchFilter,
  statusFilter,
  showOnlyActive = true,
  specializationFilter,
  levelFilter,
  multiple = false,
  maxSelections = 5
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(defaultValue || null);
  const [selectedEmployees, setSelectedEmployees] = useState<Employee[]>(defaultValue ? [defaultValue] : []);
  const [searchTerm, setSearchTerm] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cache, setCache] = useState<Map<string, Employee[]>>(new Map());
  
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Mock employee data for reproduction department
  const fetchEmployees = async (query: string): Promise<Employee[]> => {
    // Check cache first
    const cacheKey = `${query}-${departmentFilter}-${roleFilter}-${branchFilter}-${statusFilter}-${specializationFilter}-${levelFilter}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey)!;
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const mockEmployees: Employee[] = [
      {
        id: 'emp1',
        employeeId: 'EMP-2025-001',
        firstName: 'Dr. Sarah',
        lastName: 'Al-Ahmed',
        fullName: 'Dr. Sarah Al-Ahmed',
        title: 'Senior Reproduction Specialist',
        department: 'Reproduction',
        specialization: 'Embryo Transfer',
        location: 'Main Lab',
        phone: '+966501234567',
        email: 'sarah.ahmed@reprotech.sa',
        status: 'Active',
        hireDate: '2020-03-15',
        certifications: ['IVF Certified', 'IETS Member', 'AETA Certified'],
        experience: 8,
        branchId: 'br1',
        branchName: 'Main Branch',
        shift: 'Morning',
        level: 'Senior'
      },
      {
        id: 'emp2',
        employeeId: 'EMP-2025-002',
        firstName: 'Dr. Ahmed',
        lastName: 'Al-Rashid',
        fullName: 'Dr. Ahmed Al-Rashid',
        title: 'Reproduction Technician',
        department: 'Reproduction',
        specialization: 'Ovum Pick-up (OPU)',
        location: 'Surgery Suite 1',
        phone: '+966501234568',
        email: 'ahmed.rashid@reprotech.sa',
        status: 'Active',
        hireDate: '2021-01-10',
        certifications: ['OPU Certified', 'Ultrasound Tech'],
        experience: 5,
        branchId: 'br1',
        branchName: 'Main Branch',
        shift: 'Morning',
        level: 'Senior'
      },
      {
        id: 'emp3',
        employeeId: 'EMP-2025-003',
        firstName: 'Fatima',
        lastName: 'Al-Zahra',
        fullName: 'Fatima Al-Zahra',
        title: 'Lab Technician',
        department: 'Reproduction',
        specialization: 'Laboratory Operations',
        location: 'IVF Lab',
        phone: '+966501234569',
        email: 'fatima.zahra@reprotech.sa',
        status: 'Active',
        hireDate: '2022-06-01',
        certifications: ['Lab Safety', 'Quality Control'],
        experience: 3,
        branchId: 'br1',
        branchName: 'Main Branch',
        shift: 'Evening',
        level: 'Junior'
      },
      {
        id: 'emp4',
        employeeId: 'EMP-2025-004',
        firstName: 'Dr. Mohammed',
        lastName: 'Al-Farisi',
        fullName: 'Dr. Mohammed Al-Farisi',
        title: 'Reproduction Manager',
        department: 'Reproduction',
        specialization: 'Assisted Reproduction',
        location: 'Research Lab',
        phone: '+966501234570',
        email: 'mohammed.farisi@reprotech.sa',
        status: 'Active',
        hireDate: '2018-09-15',
        certifications: ['IETS Certified', 'Research Specialist', 'Management'],
        experience: 12,
        branchId: 'br2',
        branchName: 'Research Branch',
        shift: 'Flexible',
        level: 'Manager'
      },
      {
        id: 'emp5',
        employeeId: 'EMP-2025-005',
        firstName: 'Aisha',
        lastName: 'Al-Mutawa',
        fullName: 'Aisha Al-Mutawa',
        title: 'Ultrasound Technician',
        department: 'Reproduction',
        specialization: 'Reproductive Ultrasound',
        location: 'Diagnostic Suite',
        phone: '+966501234571',
        email: 'aisha.mutawa@reprotech.sa',
        status: 'Active',
        hireDate: '2023-02-20',
        certifications: ['Ultrasound Certified', 'ARDMS'],
        experience: 2,
        branchId: 'br3',
        branchName: 'Northern Branch',
        shift: 'Morning',
        level: 'Junior'
      },
      {
        id: 'emp6',
        employeeId: 'EMP-2025-006',
        firstName: 'Omar',
        lastName: 'Al-Salam',
        fullName: 'Omar Al-Salam',
        title: 'AI Technician',
        department: 'Reproduction',
        specialization: 'Artificial Insemination',
        location: 'AI Center',
        phone: '+966501234572',
        email: 'omar.salam@reprotech.sa',
        status: 'Active',
        hireDate: '2021-11-05',
        certifications: ['AI Certified', 'Semen Analysis'],
        experience: 4,
        branchId: 'br1',
        branchName: 'Main Branch',
        shift: 'Evening',
        level: 'Senior'
      },
      // Inactive employee for testing
      {
        id: 'emp7',
        employeeId: 'EMP-2025-007',
        firstName: 'Noor',
        lastName: 'Al-Jadaan',
        fullName: 'Noor Al-Jadaan',
        title: 'Former Technician',
        department: 'Reproduction',
        specialization: 'Lab Assistant',
        location: 'Main Lab',
        status: 'Terminated',
        hireDate: '2022-01-15',
        experience: 1,
        branchId: 'br1',
        branchName: 'Main Branch',
        shift: 'Morning',
        level: 'Junior'
      }
    ];

    let filtered = mockEmployees;

    // Apply basic filters
    if (departmentFilter) {
      filtered = filtered.filter(emp => emp.department.toLowerCase().includes(departmentFilter.toLowerCase()));
    }
    if (roleFilter) {
      filtered = filtered.filter(emp => emp.title.toLowerCase().includes(roleFilter.toLowerCase()));
    }
    if (branchFilter) {
      filtered = filtered.filter(emp => emp.branchId === branchFilter);
    }
    if (statusFilter) {
      filtered = filtered.filter(emp => emp.status === statusFilter);
    }
    if (showOnlyActive) {
      filtered = filtered.filter(emp => emp.status === 'Active');
    }
    if (specializationFilter) {
      filtered = filtered.filter(emp => emp.specialization?.toLowerCase().includes(specializationFilter.toLowerCase()));
    }
    if (levelFilter) {
      filtered = filtered.filter(emp => emp.level === levelFilter);
    }

    // Apply search query
    if (query.length > 0) {
      filtered = filtered.filter(emp =>
        emp.employeeId.toLowerCase().includes(query.toLowerCase()) ||
        emp.fullName.toLowerCase().includes(query.toLowerCase()) ||
        emp.firstName.toLowerCase().includes(query.toLowerCase()) ||
        emp.lastName.toLowerCase().includes(query.toLowerCase()) ||
        emp.title.toLowerCase().includes(query.toLowerCase()) ||
        emp.specialization?.toLowerCase().includes(query.toLowerCase()) ||
        emp.department.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Filter out already selected employees in multiple mode
    if (multiple) {
      const selectedIds = selectedEmployees.map(emp => emp.id);
      filtered = filtered.filter(emp => !selectedIds.includes(emp.id));
    }
    
    // Sort results by experience (descending) and name
    filtered.sort((a, b) => {
      if (a.experience !== b.experience) {
        return (b.experience || 0) - (a.experience || 0);
      }
      return a.fullName.localeCompare(b.fullName);
    });

    // Cache the results
    setCache(prev => new Map(prev).set(cacheKey, filtered));
    
    return filtered;
  };

  const debouncedSearch = (query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await fetchEmployees(query);
        setEmployees(results);
      } catch (error) {
        console.error('Error fetching employees:', error);
        setEmployees([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, departmentFilter, roleFilter, branchFilter, statusFilter, showOnlyActive, specializationFilter, levelFilter, selectedEmployees]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleEmployeeSelect = (employee: Employee) => {
    if (multiple) {
      if (selectedEmployees.length < maxSelections) {
        const newSelection = [...selectedEmployees, employee];
        setSelectedEmployees(newSelection);
        onSelect(newSelection as any);
      }
    } else {
      setSelectedEmployee(employee);
      onSelect(employee);
    }
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleRemoveEmployee = (employeeId: string) => {
    if (multiple) {
      const newSelection = selectedEmployees.filter(emp => emp.id !== employeeId);
      setSelectedEmployees(newSelection);
      onSelect(newSelection as any);
    } else {
      setSelectedEmployee(null);
      onSelect(null);
    }
  };

  const handleClear = () => {
    if (multiple) {
      setSelectedEmployees([]);
      onSelect([] as any);
    } else {
      setSelectedEmployee(null);
      onSelect(null);
    }
    setSearchTerm('');
  };

  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true);
      debouncedSearch(searchTerm);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'text-green-600 bg-green-100';
      case 'On Leave': return 'text-yellow-600 bg-yellow-100';
      case 'Inactive': return 'text-gray-600 bg-gray-100';
      case 'Terminated': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Junior': return 'text-blue-600 bg-blue-100';
      case 'Senior': return 'text-purple-600 bg-purple-100';
      case 'Lead': return 'text-indigo-600 bg-indigo-100';
      case 'Manager': return 'text-orange-600 bg-orange-100';
      case 'Director': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderSelectedEmployee = (employee: Employee, canRemove: boolean = true) => (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center space-x-2">
        <User className="h-4 w-4 text-gray-400" />
        <div>
          <div className="font-medium text-gray-900 flex items-center">
            <span className="font-mono text-blue-600 text-xs mr-2">{employee.employeeId}</span>
            <span>{employee.fullName}</span>
          </div>
          <div className="text-sm text-gray-500 flex items-center space-x-2">
            <span>{employee.title}</span>
            {employee.level && (
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getLevelColor(employee.level)}`}>
                {employee.level}
              </span>
            )}
            {employee.branchName && (
              <span className="flex items-center text-xs">
                <Building className="h-3 w-3 mr-1" />
                {employee.branchName}
              </span>
            )}
          </div>
        </div>
      </div>
      {!disabled && canRemove && (
        <button
          type="button"
          onClick={() => handleRemoveEmployee(employee.id)}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
          {departmentFilter && (
            <span className="text-blue-600 text-xs ml-2">({departmentFilter} Department)</span>
          )}
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        {multiple && selectedEmployees.length > 0 ? (
          <div className="border border-gray-300 rounded-md p-2 bg-white space-y-2">
            {selectedEmployees.map((employee) => (
              <div key={employee.id} className="border border-gray-200 rounded p-2 bg-gray-50">
                {renderSelectedEmployee(employee)}
              </div>
            ))}
            {selectedEmployees.length < maxSelections && (
              <div className={`
                flex items-center border rounded-md px-3 py-2 bg-white border-dashed border-gray-300
                ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400 cursor-pointer'}
                ${isOpen ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
              `}>
                <Search className="h-4 w-4 text-gray-400 mr-2" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={handleInputFocus}
                  placeholder={`Add another employee... (${selectedEmployees.length}/${maxSelections})`}
                  disabled={disabled}
                  className="flex-1 outline-none bg-transparent"
                />
                <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
              </div>
            )}
          </div>
        ) : (
          <div className={`
            flex items-center border rounded-md px-3 py-2 bg-white
            ${error ? 'border-red-500' : 'border-gray-300'}
            ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400'}
            ${isOpen ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
          `}>
            {selectedEmployee && !multiple ? (
              renderSelectedEmployee(selectedEmployee)
            ) : (
              <div className="flex items-center w-full">
                <Search className="h-4 w-4 text-gray-400 mr-2" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={handleInputFocus}
                  placeholder={placeholder}
                  disabled={disabled}
                  className="flex-1 outline-none bg-transparent"
                />
                <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
              </div>
            )}
          </div>
        )}

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span>Searching employees...</span>
                </div>
              </div>
            ) : employees.length > 0 ? (
              <>
                {departmentFilter && (
                  <div className="px-3 py-2 bg-blue-50 border-b text-xs text-blue-700">
                    <Building className="h-3 w-3 inline mr-1" />
                    Showing {departmentFilter} department employees
                  </div>
                )}
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    onClick={() => handleEmployeeSelect(employee)}
                    className="px-3 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <User className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900 flex items-center">
                            <span className="font-mono text-blue-600 text-xs mr-2">{employee.employeeId}</span>
                            <span>{employee.fullName}</span>
                            <span className={`ml-2 px-1.5 py-0.5 rounded text-xs font-medium ${getStatusColor(employee.status)}`}>
                              {employee.status}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500 flex items-center space-x-2 mt-1">
                            <span>{employee.title}</span>
                            {employee.level && (
                              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getLevelColor(employee.level)}`}>
                                {employee.level}
                              </span>
                            )}
                            {employee.experience && (
                              <span className="flex items-center text-xs">
                                <Clock className="h-3 w-3 mr-1" />
                                {employee.experience}y exp
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 mt-1 flex items-center space-x-3">
                            {employee.specialization && (
                              <span className="flex items-center">
                                <Award className="h-3 w-3 mr-1" />
                                {employee.specialization}
                              </span>
                            )}
                            {employee.branchName && (
                              <span className="flex items-center">
                                <Building className="h-3 w-3 mr-1" />
                                {employee.branchName}
                              </span>
                            )}
                            {employee.location && (
                              <span className="flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {employee.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            ) : searchTerm.length > 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No employees found matching "{searchTerm}"
                {departmentFilter && ` in ${departmentFilter} department`}
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                Start typing to search employees
                {departmentFilter && ` in ${departmentFilter} department`}
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600 flex items-center">
          <X className="h-3 w-3 mr-1" />
          {error}
        </p>
      )}
      
      {multiple && selectedEmployees.length >= maxSelections && (
        <p className="mt-1 text-xs text-yellow-600">
          Maximum number of selections reached ({maxSelections})
        </p>
      )}
      
      {departmentFilter && (
        <p className="mt-1 text-xs text-blue-600 flex items-center">
          <Building className="h-3 w-3 mr-1" />
          Filtered to {departmentFilter} department employees only
        </p>
      )}
    </div>
  );
};

export default EmployeeSelector; 
