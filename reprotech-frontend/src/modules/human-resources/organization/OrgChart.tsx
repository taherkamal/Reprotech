import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  Maximize2,
  Minimize2,
  Users,
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  RotateCcw,
  Settings,
  Eye,
  EyeOff,
  Grid3X3,
  Layout
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import EmployeeProfileCard from './EmployeeProfileCard';
import { 
  OrgNode, 
  OrgStructure, 
  OrgSearchFilters,
  HierarchyLevel,
  EmployeeStatus,
  EmployeeProfile 
} from '../types/hrOrgTypes';
import onboardingService from '../services/onboardingService';

interface OrgChartProps {
  onEmployeeSelect?: (employee: EmployeeProfile) => void;
  onEmployeeEdit?: (employeeId: string) => void;
  onTeamAssign?: (employeeId: string, newSupervisorId: string) => void;
  className?: string;
}

interface TreeNode extends OrgNode {
  x?: number;
  y?: number;
  level?: number;
  isVisible?: boolean;
}

const OrgChart: React.FC<OrgChartProps> = ({
  onEmployeeSelect,
  onEmployeeEdit,
  onTeamAssign,
  className = ''
}) => {
  // State Management
  const [orgStructure, setOrgStructure] = useState<OrgStructure | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchFilters, setSearchFilters] = useState<OrgSearchFilters>({
    searchTerm: '',
    department: '',
    level: '',
    status: '',
    location: '',
    showVacantPositions: false
  });
  
  // Chart Display State
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'compact' | 'grid'>('tree');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [draggedEmployee, setDraggedEmployee] = useState<string | null>(null);

  // Load organizational data
  useEffect(() => {
    loadOrgStructure();
  }, []);

  const loadOrgStructure = async () => {
    try {
      setLoading(true);
      const response = await onboardingService.getOrgStructure();
      if (response.success && response.data) {
        setOrgStructure(response.data);
        // Auto-expand first two levels
        const autoExpanded = new Set<string>();
        const addToExpanded = (node: OrgNode, level: number) => {
          if (level < 2) {
            autoExpanded.add(node.id);
            node.children?.forEach(child => addToExpanded(child, level + 1));
          }
        };
        addToExpanded(response.data.rootNode, 0);
        setExpandedNodes(autoExpanded);
      } else {
        setError(response.error || 'Failed to load organizational structure');
      }
    } catch (err) {
      setError('An error occurred while loading the organizational chart');
    } finally {
      setLoading(false);
    }
  };

  // Search and Filter Logic
  const filteredNodes = useMemo(() => {
    if (!orgStructure) return null;

    const filterNode = (node: OrgNode): OrgNode | null => {
      const matchesSearch = !searchFilters.searchTerm || 
        node.name.toLowerCase().includes(searchFilters.searchTerm.toLowerCase()) ||
        node.title.toLowerCase().includes(searchFilters.searchTerm.toLowerCase()) ||
        node.department.toLowerCase().includes(searchFilters.searchTerm.toLowerCase());

      const matchesDepartment = !searchFilters.department || node.department === searchFilters.department;
      const matchesLevel = !searchFilters.level || node.level === searchFilters.level;
      const matchesStatus = !searchFilters.status || node.status === searchFilters.status;
      const matchesLocation = !searchFilters.location || node.location === searchFilters.location;

      const nodeMatches = matchesSearch && matchesDepartment && matchesLevel && matchesStatus && matchesLocation;

      const filteredChildren = node.children?.map(child => filterNode(child)).filter(Boolean) as OrgNode[] || [];

      // Include node if it matches or has matching children
      if (nodeMatches || filteredChildren.length > 0) {
        return {
          ...node,
          children: filteredChildren
        };
      }

      return null;
    };

    const filtered = filterNode(orgStructure.rootNode);
    return filtered ? { ...orgStructure, rootNode: filtered } : null;
  }, [orgStructure, searchFilters]);

  // Tree Layout Calculation
  const calculateLayout = useCallback((node: TreeNode, level = 0, x = 0, y = 0): TreeNode => {
    const nodeSpacing = 200;
    const levelHeight = 150;

    const layoutNode: TreeNode = {
      ...node,
      x,
      y: level * levelHeight,
      level,
      isVisible: level === 0 || expandedNodes.has(node.supervisorId || '')
    };

    if (node.children && expandedNodes.has(node.id)) {
      const childrenWidth = node.children.length * nodeSpacing;
      const startX = x - childrenWidth / 2 + nodeSpacing / 2;

      layoutNode.children = node.children.map((child, index) => 
        calculateLayout(
          child as TreeNode,
          level + 1,
          startX + index * nodeSpacing,
          y
        )
      );
    }

    return layoutNode;
  }, [expandedNodes]);

  const layoutTree = useMemo(() => {
    if (!filteredNodes) return null;
    return calculateLayout(filteredNodes.rootNode as TreeNode);
  }, [filteredNodes, calculateLayout]);

  // Event Handlers
  const handleNodeToggle = (nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  const handleEmployeeClick = async (employeeId: string) => {
    setSelectedEmployeeId(employeeId);
    if (onEmployeeSelect) {
      try {
        const response = await onboardingService.getEmployeeProfile(employeeId);
        if (response.success && response.data) {
          onEmployeeSelect(response.data);
        }
      } catch (err) {
        console.error('Failed to load employee profile:', err);
      }
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 2));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
  };

  const handleExpandAll = () => {
    if (!orgStructure) return;
    const allNodes = new Set<string>();
    const addAllNodes = (node: OrgNode) => {
      allNodes.add(node.id);
      node.children?.forEach(addAllNodes);
    };
    addAllNodes(orgStructure.rootNode);
    setExpandedNodes(allNodes);
  };

  const handleCollapseAll = () => {
    setExpandedNodes(new Set([orgStructure?.rootNode.id || '']));
  };

  const handleDragStart = (employeeId: string) => {
    setDraggedEmployee(employeeId);
  };

  const handleDragEnd = () => {
    setDraggedEmployee(null);
  };

  const handleDrop = (targetEmployeeId: string) => {
    if (draggedEmployee && draggedEmployee !== targetEmployeeId && onTeamAssign) {
      onTeamAssign(draggedEmployee, targetEmployeeId);
      setDraggedEmployee(null);
    }
  };

  // Render Node Component
  const renderNode = (node: TreeNode): JSX.Element => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const isSelected = selectedEmployeeId === node.id;
    const isDragTarget = draggedEmployee && draggedEmployee !== node.id;

    return (
      <div key={node.id} className="relative">
        <div
          className={`relative transition-all duration-200 ${
            isSelected ? 'ring-2 ring-blue-500' : ''
          } ${isDragTarget ? 'border-2 border-dashed border-blue-300' : ''}`}
          onClick={() => handleEmployeeClick(node.employeeId)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDrop(node.employeeId)}
        >
          <div
            draggable
            onDragStart={() => handleDragStart(node.employeeId)}
            onDragEnd={handleDragEnd}
            className="cursor-move"
          >
            <div className="bg-white rounded-lg border-2 border-gray-200 p-3 shadow-sm hover:shadow-md transition-all min-w-[160px] max-w-[200px]">
              <div className="text-center">
                {/* Employee Photo */}
                <div className="relative mx-auto mb-2">
                  {node.photoUrl ? (
                    <img
                      src={node.photoUrl}
                      alt={node.name}
                      className="w-12 h-12 rounded-full object-cover mx-auto"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                  )}
                  
                  {/* Status Indicator */}
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                    node.status === 'active' ? 'bg-green-400' : 
                    node.status === 'onboarding' ? 'bg-blue-400' : 'bg-gray-400'
                  }`} />
                </div>
                
                {/* Employee Info */}
                <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                  {node.name}
                </h3>
                <p className="text-xs text-gray-600 mb-1 truncate">{node.title}</p>
                <p className="text-xs text-gray-500 truncate">{node.department}</p>
                
                {/* Direct Reports Count */}
                {node.directReports > 0 && (
                  <div className="flex items-center justify-center mt-2 text-xs text-gray-500">
                    <Users className="w-3 h-3 mr-1" />
                    {node.directReports} reports
                  </div>
                )}
                
                {/* Expand/Collapse Button */}
                {hasChildren && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNodeToggle(node.id);
                    }}
                    className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-full p-1 hover:bg-gray-50"
                  >
                    {isExpanded ? (
                      <Minus className="w-3 h-3 text-gray-600" />
                    ) : (
                      <Plus className="w-3 h-3 text-gray-600" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Connection Lines */}
        {hasChildren && isExpanded && node.children && (
          <>
            {/* Vertical line down */}
            <div className="absolute left-1/2 top-full w-0.5 h-8 bg-gray-300 transform -translate-x-1/2" />
            
            {/* Horizontal line across children */}
            {node.children.length > 1 && (
              <div className="absolute left-0 right-0 top-full mt-8 h-0.5 bg-gray-300" style={{
                left: `${(1 / node.children.length) * 50}%`,
                right: `${(1 / node.children.length) * 50}%`
              }} />
            )}
            
            {/* Children Container */}
            <div className="flex justify-center items-start mt-16 space-x-8">
              {node.children.map((child) => (
                <div key={child.id} className="relative">
                  {/* Vertical line up to child */}
                  <div className="absolute left-1/2 -top-8 w-0.5 h-8 bg-gray-300 transform -translate-x-1/2" />
                  {renderNode(child as TreeNode)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  // Render Compact View
  const renderCompactView = () => {
    const flattenNodes = (node: OrgNode): OrgNode[] => {
      const result = [node];
      if (node.children) {
        node.children.forEach(child => {
          result.push(...flattenNodes(child));
        });
      }
      return result;
    };

    const allNodes = filteredNodes ? flattenNodes(filteredNodes.rootNode) : [];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
        {allNodes.map((node) => (
          <div
            key={node.id}
            className={`cursor-pointer transition-all duration-200 ${
              selectedEmployeeId === node.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => handleEmployeeClick(node.employeeId)}
          >
            <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  {node.photoUrl ? (
                    <img
                      src={node.photoUrl}
                      alt={node.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                  )}
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                    node.status === 'active' ? 'bg-green-400' : 
                    node.status === 'onboarding' ? 'bg-blue-400' : 'bg-gray-400'
                  }`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">{node.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{node.title}</p>
                  <p className="text-xs text-gray-400 truncate">{node.department}</p>
                </div>

                <Badge>{node.level}</Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render Grid View
  const renderGridView = () => {
    if (!orgStructure) return null;

    const departmentGroups = Object.entries(orgStructure.departmentCounts).map(([dept, count]) => ({
      department: dept,
      count
    }));

    return (
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departmentGroups.map(({ department, count }) => (
            <div key={department} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{department}</h3>
                <Badge color="blue">{count} employees</Badge>
              </div>
              
              <div className="space-y-2">
                {/* This would be populated with actual department employees */}
                <div className="text-sm text-gray-500">
                  Click to view department structure
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadOrgStructure}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gray-50 rounded-lg ${isFullscreen ? 'fixed inset-0 z-50' : ''} ${className}`}>
      {/* Header Controls */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900">Organization Chart</h2>
            {orgStructure && (
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Users className="w-4 h-4" />
                <span>{orgStructure.totalEmployees} employees</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === 'tree' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('tree')}
              >
                <Layout className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'compact' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('compact')}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Users className="w-4 h-4" />
              </Button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchFilters.searchTerm}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </Button>

            {viewMode === 'tree' && (
              <>
                {/* Zoom Controls */}
                <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                  <Button variant="ghost" size="sm" onClick={handleZoomOut}>
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <span className="text-sm px-2">{Math.round(zoomLevel * 100)}%</span>
                  <Button variant="ghost" size="sm" onClick={handleZoomIn}>
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleResetZoom}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>

                {/* Expand/Collapse Controls */}
                <div className="flex items-center space-x-1">
                  <Button variant="outline" size="sm" onClick={handleExpandAll}>
                    <Plus className="w-4 h-4 mr-1" />
                    Expand All
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCollapseAll}>
                    <Minus className="w-4 h-4 mr-1" />
                    Collapse All
                  </Button>
                </div>
              </>
            )}

            {/* Fullscreen Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>

            {/* Export */}
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <select
                value={searchFilters.department}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, department: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Departments</option>
                {orgStructure && Object.keys(orgStructure.departmentCounts).map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>

              <select
                value={searchFilters.level}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, level: e.target.value as HierarchyLevel | '' }))}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Levels</option>
                <option value="CEO">CEO</option>
                <option value="Executive">Executive</option>
                <option value="Director">Director</option>
                <option value="Manager">Manager</option>
                <option value="Senior Staff">Senior Staff</option>
                <option value="Staff">Staff</option>
                <option value="Junior Staff">Junior Staff</option>
                <option value="Intern">Intern</option>
              </select>

              <select
                value={searchFilters.status}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, status: e.target.value as EmployeeStatus | '' }))}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="onboarding">Onboarding</option>
                <option value="on_leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>

              <input
                type="text"
                placeholder="Location"
                value={searchFilters.location}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, location: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={searchFilters.showVacantPositions}
                  onChange={(e) => setSearchFilters(prev => ({ ...prev, showVacantPositions: e.target.checked }))}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Show Vacant</span>
              </label>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSearchFilters({
                  searchTerm: '',
                  department: '',
                  level: '',
                  status: '',
                  location: '',
                  showVacantPositions: false
                })}
              >
                Clear All
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Chart Content */}
      <div className="flex-1 overflow-auto">
        {viewMode === 'tree' && (
          <div 
            className="p-8 min-h-full"
            style={{ 
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center'
            }}
          >
            {layoutTree && renderNode(layoutTree)}
          </div>
        )}
        
        {viewMode === 'compact' && renderCompactView()}
        {viewMode === 'grid' && renderGridView()}
      </div>
    </div>
  );
};

export default OrgChart; 