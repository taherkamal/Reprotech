import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Building,
  Crown,
  UserCheck,
  Edit,
  Plus,
  Minus,
  Move,
  Search,
  Filter,
  Download,
  Upload,
  Settings,
  Eye,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  Trash2,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Award,
  TrendingUp
} from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  email: string;
  phone?: string;
  avatar?: string;
  joinDate: string;
  managerId?: string;
  directReports: string[];
  level: number;
  salary?: number;
  status: 'Active' | 'Inactive' | 'On Leave';
  skills: string[];
  location: string;
}

interface Department {
  id: string;
  name: string;
  managerId: string;
  employees: string[];
  budget: number;
  description: string;
  color: string;
}

interface OrgNode {
  id: string;
  data: Employee;
  children: OrgNode[];
  isExpanded: boolean;
}

interface OrgStructureProps {
  onEmployeeClick?: (employee: Employee) => void;
  onStructureChange?: (structure: OrgNode[]) => void;
  viewMode?: 'tree' | 'cards' | 'table';
}

const OrgStructure: React.FC<OrgStructureProps> = ({
  onEmployeeClick,
  onStructureChange,
  viewMode: initialViewMode = 'tree'
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [orgStructure, setOrgStructure] = useState<OrgNode[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'tree' | 'cards' | 'table'>(initialViewMode);
  const [isDragMode, setIsDragMode] = useState(false);
  const [draggedEmployee, setDraggedEmployee] = useState<Employee | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    loadOrganizationData();
  }, []);

  useEffect(() => {
    buildOrgStructure();
  }, [employees]);

  const loadOrganizationData = async () => {
    // Mock data - in real implementation, fetch from API
    const mockEmployees: Employee[] = [
      {
        id: 'CEO-001',
        name: 'Dr. Mohammed Al-Rashid',
        position: 'Chief Executive Officer',
        department: 'Executive',
        email: 'ceo@reprotech.com',
        phone: '+966-11-123-4567',
        joinDate: '2020-01-01',
        level: 1,
        salary: 80000,
        status: 'Active',
        skills: ['Leadership', 'Strategic Planning', 'Veterinary Medicine'],
        location: 'Riyadh',
        directReports: ['COO-001', 'CTO-001', 'CFO-001', 'CMO-001']
      },
      {
        id: 'COO-001',
        name: 'Dr. Sarah Johnson',
        position: 'Chief Operating Officer',
        department: 'Operations',
        email: 'coo@reprotech.com',
        phone: '+966-11-123-4568',
        joinDate: '2020-02-15',
        managerId: 'CEO-001',
        level: 2,
        salary: 65000,
        status: 'Active',
        skills: ['Operations Management', 'Process Optimization', 'Team Leadership'],
        location: 'Riyadh',
        directReports: ['VET-001', 'LAB-001', 'OPS-001']
      },
      {
        id: 'CTO-001',
        name: 'Ahmed Hassan',
        position: 'Chief Technology Officer',
        department: 'Technology',
        email: 'cto@reprotech.com',
        joinDate: '2020-03-01',
        managerId: 'CEO-001',
        level: 2,
        salary: 70000,
        status: 'Active',
        skills: ['Software Development', 'System Architecture', 'Data Science'],
        location: 'Riyadh',
        directReports: ['DEV-001', 'DEV-002', 'QA-001']
      },
      {
        id: 'CFO-001',
        name: 'Fatima Al-Zahra',
        position: 'Chief Financial Officer',
        department: 'Finance',
        email: 'cfo@reprotech.com',
        joinDate: '2020-04-01',
        managerId: 'CEO-001',
        level: 2,
        salary: 60000,
        status: 'Active',
        skills: ['Financial Management', 'Accounting', 'Budget Planning'],
        location: 'Riyadh',
        directReports: ['ACC-001', 'FIN-001']
      },
      {
        id: 'CMO-001',
        name: 'Lisa Chen',
        position: 'Chief Marketing Officer',
        department: 'Marketing',
        email: 'cmo@reprotech.com',
        joinDate: '2020-05-01',
        managerId: 'CEO-001',
        level: 2,
        salary: 55000,
        status: 'Active',
        skills: ['Digital Marketing', 'Brand Management', 'Customer Relations'],
        location: 'Riyadh',
        directReports: ['MKT-001', 'MKT-002']
      },
      // Level 3 employees
      {
        id: 'VET-001',
        name: 'Dr. Omar Abdullah',
        position: 'Senior Veterinarian',
        department: 'Veterinary Services',
        email: 'vet1@reprotech.com',
        joinDate: '2021-01-15',
        managerId: 'COO-001',
        level: 3,
        salary: 35000,
        status: 'Active',
        skills: ['Animal Surgery', 'Reproduction Medicine', 'Clinical Diagnosis'],
        location: 'Riyadh',
        directReports: ['VET-002', 'VET-003']
      },
      {
        id: 'LAB-001',
        name: 'Maria Rodriguez',
        position: 'Laboratory Manager',
        department: 'Laboratory',
        email: 'lab1@reprotech.com',
        joinDate: '2021-02-01',
        managerId: 'COO-001',
        level: 3,
        salary: 32000,
        status: 'Active',
        skills: ['Lab Management', 'Quality Control', 'Research'],
        location: 'Riyadh',
        directReports: ['LAB-002', 'LAB-003', 'LAB-004']
      },
      {
        id: 'DEV-001',
        name: 'John Smith',
        position: 'Senior Software Developer',
        department: 'Technology',
        email: 'dev1@reprotech.com',
        joinDate: '2021-03-01',
        managerId: 'CTO-001',
        level: 3,
        salary: 45000,
        status: 'Active',
        skills: ['React', 'Node.js', 'Database Design'],
        location: 'Riyadh',
        directReports: ['DEV-003', 'DEV-004']
      },
      // Level 4 employees
      {
        id: 'VET-002',
        name: 'Dr. Aisha Mahmoud',
        position: 'Veterinarian',
        department: 'Veterinary Services',
        email: 'vet2@reprotech.com',
        joinDate: '2022-01-01',
        managerId: 'VET-001',
        level: 4,
        salary: 28000,
        status: 'Active',
        skills: ['Animal Care', 'Surgery', 'Emergency Medicine'],
        location: 'Riyadh',
        directReports: []
      },
      {
        id: 'LAB-002',
        name: 'Hassan Al-Mutairi',
        position: 'Lab Technician',
        department: 'Laboratory',
        email: 'lab2@reprotech.com',
        joinDate: '2022-02-15',
        managerId: 'LAB-001',
        level: 4,
        salary: 22000,
        status: 'Active',
        skills: ['Sample Analysis', 'Equipment Operation', 'Data Recording'],
        location: 'Riyadh',
        directReports: []
      }
    ];

    const mockDepartments: Department[] = [
      {
        id: 'EXEC',
        name: 'Executive',
        managerId: 'CEO-001',
        employees: ['CEO-001'],
        budget: 1000000,
        description: 'Executive leadership and strategic direction',
        color: '#8B5CF6'
      },
      {
        id: 'OPS',
        name: 'Operations',
        managerId: 'COO-001',
        employees: ['COO-001', 'VET-001', 'LAB-001', 'VET-002', 'LAB-002'],
        budget: 2500000,
        description: 'Core veterinary and laboratory operations',
        color: '#3B82F6'
      },
      {
        id: 'TECH',
        name: 'Technology',
        managerId: 'CTO-001',
        employees: ['CTO-001', 'DEV-001'],
        budget: 800000,
        description: 'Software development and IT infrastructure',
        color: '#10B981'
      },
      {
        id: 'FIN',
        name: 'Finance',
        managerId: 'CFO-001',
        employees: ['CFO-001'],
        budget: 500000,
        description: 'Financial management and accounting',
        color: '#F59E0B'
      },
      {
        id: 'MKT',
        name: 'Marketing',
        managerId: 'CMO-001',
        employees: ['CMO-001'],
        budget: 400000,
        description: 'Marketing and customer relations',
        color: '#EF4444'
      }
    ];

    setEmployees(mockEmployees);
    setDepartments(mockDepartments);
  };

  const buildOrgStructure = () => {
    const employeeMap = new Map(employees.map(emp => [emp.id, emp]));
    const processedIds = new Set<string>();

    const buildNode = (employee: Employee): OrgNode => {
      if (processedIds.has(employee.id)) {
        return {
          id: employee.id,
          data: employee,
          children: [],
          isExpanded: true
        };
      }

      processedIds.add(employee.id);

      const children = employee.directReports
        .map(reportId => employeeMap.get(reportId))
        .filter((emp): emp is Employee => emp !== undefined)
        .map(buildNode);

      return {
        id: employee.id,
        data: employee,
        children,
        isExpanded: true
      };
    };

    // Find root employees (those without managers)
    const rootEmployees = employees.filter(emp => !emp.managerId);
    const structure = rootEmployees.map(buildNode);

    setOrgStructure(structure);
    onStructureChange?.(structure);
  };

  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    onEmployeeClick?.(employee);
  };

  const handleDragStart = (employee: Employee) => {
    if (isDragMode) {
      setDraggedEmployee(employee);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetEmployee: Employee) => {
    if (draggedEmployee && draggedEmployee.id !== targetEmployee.id) {
      // Update org structure - in real app, this would call an API
      const updatedEmployees = employees.map(emp => {
        if (emp.id === draggedEmployee.id) {
          return { ...emp, managerId: targetEmployee.id };
        }
        if (emp.id === targetEmployee.id) {
          return { 
            ...emp, 
            directReports: [...emp.directReports, draggedEmployee.id]
          };
        }
        if (emp.directReports.includes(draggedEmployee.id)) {
          return {
            ...emp,
            directReports: emp.directReports.filter(id => id !== draggedEmployee.id)
          };
        }
        return emp;
      });

      setEmployees(updatedEmployees);
      setDraggedEmployee(null);
    }
  };

  const toggleExpanded = (nodeId: string) => {
    const updateNode = (nodes: OrgNode[]): OrgNode[] => {
      return nodes.map(node => {
        if (node.id === nodeId) {
          return { ...node, isExpanded: !node.isExpanded };
        }
        return { ...node, children: updateNode(node.children) };
      });
    };

    setOrgStructure(updateNode(orgStructure));
  };

  const getFilteredEmployees = () => {
    return employees.filter(emp => {
      const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           emp.department.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = selectedDepartment === 'all' || emp.department === selectedDepartment;
      
      return matchesSearch && matchesDepartment;
    });
  };

  const getStatusColor = (status: Employee['status']) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      case 'On Leave': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDepartmentColor = (department: string) => {
    const dept = departments.find(d => d.name === department);
    return dept?.color || '#6B7280';
  };

  const renderEmployeeCard = (employee: Employee, isCompact = false) => {
    const department = departments.find(d => d.employees.includes(employee.id));
    
    return (
      <div
        key={employee.id}
        className={`bg-white rounded-lg border-2 transition-all duration-200 hover:shadow-lg cursor-pointer ${
          selectedEmployee?.id === employee.id ? 'border-blue-500 shadow-lg' : 'border-gray-200'
        } ${isCompact ? 'p-3' : 'p-4'}`}
        onClick={() => handleEmployeeSelect(employee)}
        draggable={isDragMode}
        onDragStart={() => handleDragStart(employee)}
        onDragOver={handleDragOver}
        onDrop={() => handleDrop(employee)}
      >
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          <div
            className={`${isCompact ? 'w-10 h-10' : 'w-12 h-12'} rounded-full flex items-center justify-center text-white font-bold`}
            style={{ backgroundColor: getDepartmentColor(employee.department) }}
          >
            {employee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className={`${isCompact ? 'text-sm' : 'text-base'} font-semibold text-gray-900 truncate`}>
              {employee.name}
            </h4>
            <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-600 truncate`}>
              {employee.position}
            </p>
            {!isCompact && (
              <p className="text-xs text-gray-500">{employee.department}</p>
            )}
          </div>
          
          <div className="flex flex-col items-end space-y-1">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
              {employee.status}
            </span>
            {employee.directReports.length > 0 && (
              <div className="flex items-center text-xs text-gray-500">
                <Users className="w-3 h-3 mr-1" />
                <span>{employee.directReports.length}</span>
              </div>
            )}
          </div>
        </div>
        
        {!isCompact && (
          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              <Mail className="w-3 h-3" />
              <span className="truncate">{employee.email}</span>
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>{employee.location}</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderOrgNode = (node: OrgNode, depth = 0) => {
    const hasChildren = node.children.length > 0;
    
    return (
      <div key={node.id} className="relative">
        <div className="flex items-center">
          {/* Connector lines */}
          {depth > 0 && (
            <div className="w-8 h-8 flex items-center justify-center">
              <div className="w-4 h-px bg-gray-300"></div>
            </div>
          )}
          
          {/* Expand/Collapse button */}
          {hasChildren && (
            <button
              onClick={() => toggleExpanded(node.id)}
              className="mr-2 p-1 rounded hover:bg-gray-100"
            >
              {node.isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </button>
          )}
          
          {/* Employee card */}
          <div className="flex-1">
            {renderEmployeeCard(node.data, true)}
          </div>
        </div>
        
        {/* Children */}
        {hasChildren && node.isExpanded && (
          <div className="ml-8 mt-2 space-y-2">
            {node.children.map(child => renderOrgNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const filteredEmployees = getFilteredEmployees();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <Building className="h-6 w-6 text-blue-600" />
              <span>Organization Structure</span>
            </h1>
            <p className="text-gray-600 mt-1">
              Visualize and manage company hierarchy and reporting relationships
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* View Mode Selector */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              {[
                { mode: 'tree', icon: Building, label: 'Tree' },
                { mode: 'cards', icon: Users, label: 'Cards' },
                { mode: 'table', icon: Filter, label: 'Table' }
              ].map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode as any)}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === mode
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
            
            {/* Drag Mode Toggle */}
            <button
              onClick={() => setIsDragMode(!isDragMode)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                isDragMode
                  ? 'bg-blue-100 border-blue-300 text-blue-700'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Move className="w-4 h-4" />
              <span>{isDragMode ? 'Exit Drag Mode' : 'Enable Drag Mode'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Employees
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, position, or department..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Department Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.name}>{dept.name}</option>
              ))}
            </select>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center space-x-4 pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{employees.length}</div>
              <div className="text-xs text-gray-600">Total Employees</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{departments.length}</div>
              <div className="text-xs text-gray-600">Departments</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content based on view mode */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {viewMode === 'tree' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Organizational Hierarchy</h3>
            <div className="space-y-4">
              {orgStructure.map(node => renderOrgNode(node))}
            </div>
          </div>
        )}

        {viewMode === 'cards' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Employee Directory ({filteredEmployees.length} employees)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEmployees.map(employee => renderEmployeeCard(employee))}
            </div>
          </div>
        )}

        {viewMode === 'table' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Table</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Position
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reports
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEmployees.map(employee => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3"
                            style={{ backgroundColor: getDepartmentColor(employee.department) }}
                          >
                            {employee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                            <div className="text-sm text-gray-500">{employee.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.position}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.directReports.length} direct reports
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(employee.status)}`}>
                          {employee.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEmployeeSelect(employee)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingEmployee(employee)}
                            className="text-gray-600 hover:text-gray-900"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Selected Employee Details */}
      {selectedEmployee && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Employee Details</h3>
            <button
              onClick={() => setSelectedEmployee(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center space-x-4 mb-4">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold"
                  style={{ backgroundColor: getDepartmentColor(selectedEmployee.department) }}
                >
                  {selectedEmployee.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-gray-900">{selectedEmployee.name}</h4>
                  <p className="text-gray-600">{selectedEmployee.position}</p>
                  <p className="text-sm text-gray-500">{selectedEmployee.department}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{selectedEmployee.email}</span>
                </div>
                {selectedEmployee.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{selectedEmployee.phone}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Joined {selectedEmployee.joinDate}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{selectedEmployee.location}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="font-medium text-gray-900 mb-2">Skills & Expertise</h5>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedEmployee.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              
              {selectedEmployee.directReports.length > 0 && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Direct Reports</h5>
                  <div className="space-y-2">
                    {selectedEmployee.directReports.map(reportId => {
                      const report = employees.find(emp => emp.id === reportId);
                      return report ? (
                        <div key={reportId} className="flex items-center space-x-2">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: getDepartmentColor(report.department) }}
                          >
                            {report.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <span className="text-sm text-gray-600">{report.name}</span>
                          <span className="text-xs text-gray-500">({report.position})</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Drag Mode Indicator */}
      {isDragMode && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          <div className="flex items-center space-x-2">
            <Move className="w-4 h-4" />
            <span className="text-sm font-medium">Drag Mode Active</span>
          </div>
          <p className="text-xs opacity-90 mt-1">Drag employees to reorganize reporting structure</p>
        </div>
      )}
    </div>
  );
};

export default OrgStructure; 