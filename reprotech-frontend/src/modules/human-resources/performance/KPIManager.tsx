import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Edit3, Trash2, Target, TrendingUp, Users, 
  BarChart3, Settings, X, Save, Link, CheckCircle, AlertCircle
} from 'lucide-react';
import { performanceService } from '../services/performanceService';
import { 
  KPI, 
  KPIForm,
  KPICategory,
  MeasurementType,
  KPI_CATEGORIES,
  MEASUREMENT_TYPES,
  DEFAULT_DEPARTMENTS,
  DEFAULT_KPI_TEMPLATES
} from '../types/performanceTypes';

const KPIManager: React.FC = () => {
  const [kpis, setKPIs] = useState<KPI[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string; department: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingKPI, setEditingKPI] = useState<KPI | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    department: '',
    measurementType: ''
  });

  const [formData, setFormData] = useState<KPIForm>({
    title: '',
    description: '',
    target: '',
    category: 'Quality',
    measurementType: 'Percentage',
    weight: 20,
    targetValue: 0,
    unit: '%'
  });

  const [assignmentData, setAssignmentData] = useState({
    selectedEmployees: [] as string[],
    department: '',
    applyToAll: false
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [kpisData, employeesData] = await Promise.all([
        performanceService.getAllKPIs(),
        performanceService.getEmployeeList()
      ]);
      setKPIs(kpisData);
      setEmployees(employeesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      target: '',
      category: 'Quality',
      measurementType: 'Percentage',
      weight: 20,
      targetValue: 0,
      unit: '%'
    });
    setFormErrors({});
    setEditingKPI(null);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) errors.title = 'Title is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.target.trim()) errors.target = 'Target is required';
    if (formData.weight <= 0 || formData.weight > 100) errors.weight = 'Weight must be between 1 and 100';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (editingKPI) {
        await performanceService.updateKPI(editingKPI.id, formData);
      } else {
        await performanceService.addKPI(formData);
      }
      await loadData();
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Error saving KPI:', error);
    }
  };

  const handleEdit = (kpi: KPI) => {
    setEditingKPI(kpi);
    setFormData({
      title: kpi.title,
      description: kpi.description,
      target: kpi.target,
      category: kpi.category,
      measurementType: kpi.measurementType,
      weight: kpi.weight,
      targetValue: kpi.targetValue,
      unit: kpi.unit
    });
    setShowForm(true);
  };

  const handleDelete = async (kpiId: string) => {
    if (window.confirm('Are you sure you want to delete this KPI?')) {
      try {
        await performanceService.deleteKPI(kpiId);
        await loadData();
      } catch (error) {
        console.error('Error deleting KPI:', error);
      }
    }
  };

  const handleTemplateSelect = (template: Partial<KPI>) => {
    setFormData({
      title: template.title || '',
      description: `Key performance indicator for ${template.title}`,
      target: '90%',
      category: template.category || 'Quality',
      measurementType: template.measurementType || 'Percentage',
      weight: template.weight || 20,
      targetValue: 90,
      unit: template.measurementType === 'Percentage' ? '%' : 'units'
    });
    setShowTemplates(false);
    setShowForm(true);
  };

  const handleAssignKPIs = async () => {
    try {
      const promises = selectedKPIs.map(kpiId => {
        if (assignmentData.applyToAll) {
          return performanceService.setKPIsForEmployee('all', [kpiId]);
        } else {
          return Promise.all(
            assignmentData.selectedEmployees.map(employeeId =>
              performanceService.setKPIsForEmployee(employeeId, [kpiId])
            )
          );
        }
      });
      
      await Promise.all(promises);
      setShowAssignModal(false);
      setSelectedKPIs([]);
      setAssignmentData({
        selectedEmployees: [],
        department: '',
        applyToAll: false
      });
    } catch (error) {
      console.error('Error assigning KPIs:', error);
    }
  };

  const getCategoryColor = (category: KPICategory) => {
    const colors = {
      Quality: 'bg-blue-100 text-blue-800 border-blue-200',
      Efficiency: 'bg-green-100 text-green-800 border-green-200',
      'Customer Service': 'bg-purple-100 text-purple-800 border-purple-200',
      Innovation: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      Leadership: 'bg-red-100 text-red-800 border-red-200',
      Compliance: 'bg-gray-100 text-gray-800 border-gray-200',
      Financial: 'bg-indigo-100 text-indigo-800 border-indigo-200'
    };
    return colors[category] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredKPIs = kpis.filter(kpi => {
    const matchesSearch = kpi.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                         kpi.description.toLowerCase().includes(filters.search.toLowerCase());
    const matchesCategory = !filters.category || kpi.category === filters.category;
    const matchesMeasurementType = !filters.measurementType || kpi.measurementType === filters.measurementType;
    
    return matchesSearch && matchesCategory && matchesMeasurementType;
  });

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      department: '',
      measurementType: ''
    });
  };

  // Statistics
  const stats = {
    total: kpis.length,
    categories: Array.from(new Set(kpis.map(k => k.category))).length,
    averageScore: kpis.length > 0 ? kpis.reduce((sum, k) => sum + k.score, 0) / kpis.length : 0,
    highPerforming: kpis.filter(k => k.score >= 90).length,
    needsImprovement: kpis.filter(k => k.score < 70).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-lg">
        <h1 className="text-3xl font-bold mb-2">KPI Manager</h1>
        <p className="text-purple-100">Define and manage Key Performance Indicators for roles and departments</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total KPIs</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Target className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-gray-900">{stats.categories}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Score</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageScore.toFixed(1)}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">High Performing</p>
              <p className="text-2xl font-bold text-gray-900">{stats.highPerforming}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Needs Improvement</p>
              <p className="text-2xl font-bold text-gray-900">{stats.needsImprovement}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search KPIs..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </button>
            {Object.values(filters).some(v => v) && (
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Clear Filters
              </button>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {selectedKPIs.length > 0 && (
              <button
                onClick={() => setShowAssignModal(true)}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <Link className="h-4 w-4 mr-2" />
                Assign ({selectedKPIs.length})
              </button>
            )}
            <button
              onClick={() => setShowTemplates(true)}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
            >
              <Settings className="h-4 w-4 mr-2" />
              Templates
            </button>
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add KPI
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  {KPI_CATEGORIES.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Measurement Type</label>
                <select
                  value={filters.measurementType}
                  onChange={(e) => setFilters(prev => ({ ...prev, measurementType: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Types</option>
                  {MEASUREMENT_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  value={filters.department}
                  onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Departments</option>
                  {DEFAULT_DEPARTMENTS.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredKPIs.map((kpi) => (
          <div key={kpi.id} className="bg-white rounded-lg shadow-md border hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedKPIs.includes(kpi.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedKPIs(prev => [...prev, kpi.id]);
                      } else {
                        setSelectedKPIs(prev => prev.filter(id => id !== kpi.id));
                      }
                    }}
                    className="mr-3"
                  />
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getCategoryColor(kpi.category)}`}>
                    {kpi.category}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(kpi)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(kpi.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">{kpi.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{kpi.description}</p>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Target:</span>
                  <span className="text-sm text-gray-900">{kpi.target}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Achieved:</span>
                  <span className="text-sm text-gray-900">{kpi.achieved}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Score:</span>
                  <span className={`text-sm font-semibold ${getScoreColor(kpi.score)}`}>
                    {kpi.score}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Weight:</span>
                  <span className="text-sm text-gray-900">{kpi.weight}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Type:</span>
                  <span className="text-sm text-gray-900">{kpi.measurementType}</span>
                </div>
              </div>

              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      kpi.score >= 90 ? 'bg-green-500' :
                      kpi.score >= 80 ? 'bg-blue-500' :
                      kpi.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(kpi.score, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredKPIs.length === 0 && (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No KPIs found. Create your first KPI to get started.</p>
        </div>
      )}

      {/* KPI Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <form onSubmit={handleSubmit}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingKPI ? 'Edit KPI' : 'Create New KPI'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.title ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter KPI title"
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.description ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Describe what this KPI measures"
                  />
                  {formErrors.description && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as KPICategory }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {KPI_CATEGORIES.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Measurement Type *
                    </label>
                    <select
                      value={formData.measurementType}
                      onChange={(e) => setFormData(prev => ({ ...prev, measurementType: e.target.value as MeasurementType }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {MEASUREMENT_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Target *
                    </label>
                    <input
                      type="text"
                      value={formData.target}
                      onChange={(e) => setFormData(prev => ({ ...prev, target: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.target ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Target value"
                    />
                    {formErrors.target && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.target}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weight (%) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.weight}
                      onChange={(e) => setFormData(prev => ({ ...prev, weight: parseInt(e.target.value) }))}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.weight ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {formErrors.weight && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.weight}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Target Value (Numeric)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.targetValue}
                      onChange={(e) => setFormData(prev => ({ ...prev, targetValue: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={formData.unit}
                      onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., %, units, days"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4 mt-6 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 flex items-center"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {editingKPI ? 'Update KPI' : 'Create KPI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {showTemplates && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">KPI Templates</h2>
              <button
                onClick={() => setShowTemplates(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEFAULT_KPI_TEMPLATES.map((template, index) => (
                <div key={index} className="p-4 border rounded-lg hover:shadow-md cursor-pointer" onClick={() => handleTemplateSelect(template)}>
                  <h3 className="font-semibold text-gray-900 mb-2">{template.title}</h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Category: {template.category}</p>
                    <p>Type: {template.measurementType}</p>
                    <p>Weight: {template.weight}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Assign KPIs to Employees</h2>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={assignmentData.applyToAll}
                    onChange={(e) => setAssignmentData(prev => ({ ...prev, applyToAll: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Apply to all employees</span>
                </label>
              </div>

              {!assignmentData.applyToAll && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Employees
                  </label>
                  <div className="max-h-60 overflow-y-auto border rounded-md p-2">
                    {employees.map(employee => (
                      <label key={employee.id} className="flex items-center p-2 hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={assignmentData.selectedEmployees.includes(employee.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setAssignmentData(prev => ({
                                ...prev,
                                selectedEmployees: [...prev.selectedEmployees, employee.id]
                              }));
                            } else {
                              setAssignmentData(prev => ({
                                ...prev,
                                selectedEmployees: prev.selectedEmployees.filter(id => id !== employee.id)
                              }));
                            }
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">{employee.name} - {employee.department}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-700">
                  Selected KPIs ({selectedKPIs.length}): {selectedKPIs.map(id => kpis.find(k => k.id === id)?.title).join(', ')}
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-6 pt-4 border-t">
              <button
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignKPIs}
                disabled={!assignmentData.applyToAll && assignmentData.selectedEmployees.length === 0}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                <Link className="h-4 w-4 mr-2" />
                Assign KPIs
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KPIManager; 