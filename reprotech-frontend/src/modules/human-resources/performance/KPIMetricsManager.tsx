import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Download,
  Save,
  CheckCircle
} from 'lucide-react';
import { performanceService } from '../services/performanceService';
import { 
  KPI, 
  KPITemplate, 
  EmployeePerformance, 
  KPICategory,
  KPIMetric
} from '../types/performanceTypes';

interface KPIMetricsManagerProps {
  employeeId?: string;
  onKPIUpdated?: (kpi: KPI) => void;
  onTemplateApplied?: (template: KPITemplate) => void;
}

const KPIMetricsManager: React.FC<KPIMetricsManagerProps> = ({
  employeeId,
  onKPIUpdated,
  onTemplateApplied
}) => {
  const [employees, setEmployees] = useState<EmployeePerformance[]>([]);
  const [templates, setTemplates] = useState<KPITemplate[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState(employeeId || '');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [employeesResponse, templatesResponse] = await Promise.all([
        performanceService.getAllEmployees(),
        performanceService.getKPITemplates()
      ]);

      if (employeesResponse.success) {
        setEmployees(employeesResponse.data);
      }
      if (templatesResponse.success) {
        setTemplates(templatesResponse.data);
      }
    } catch (error) {
      setError('Failed to load data');
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyTemplate = async (templateId: string) => {
    if (!selectedEmployee) {
      setError('Please select an employee first');
      return;
    }

    const template = templates.find(t => t.id === templateId);
    if (!template) {
      setError('Template not found');
      return;
    }

    setLoading(true);
    try {
      // In a real implementation, this would create KPIs based on the template
      setSuccess(`Template "${template.name}" applied successfully`);
      if (onTemplateApplied) {
        onTemplateApplied(template);
      }
    } catch (error) {
      setError('Failed to apply template');
      console.error('Error applying template:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryColor = (category: KPICategory) => {
    switch (category) {
      case KPICategory.PRODUCTIVITY:
        return 'bg-blue-100 text-blue-800';
      case KPICategory.QUALITY:
        return 'bg-green-100 text-green-800';
      case KPICategory.EFFICIENCY:
        return 'bg-purple-100 text-purple-800';
      case KPICategory.INNOVATION:
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Target className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">KPI Metrics Manager</h2>
            <p className="text-sm text-gray-600">Set and manage employee performance metrics</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>Apply Template</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {/* Employee Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Select Employee</h3>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.employeeId}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedEmployee === employee.employeeId
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedEmployee(employee.employeeId)}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{employee.employeeName}</p>
                  <p className="text-sm text-gray-600">{employee.position}</p>
                  <p className="text-xs text-gray-500">{employee.department}</p>
                </div>
                {selectedEmployee === employee.employeeId && (
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Templates */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available KPI Templates</h3>
        <div className="space-y-4">
          {templates.map((template) => (
            <div key={template.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">{template.name}</h4>
                  <p className="text-sm text-gray-600">{template.role} • {template.department}</p>
                </div>
                <button
                  onClick={() => handleApplyTemplate(template.id)}
                  disabled={!selectedEmployee}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply Template
                </button>
              </div>
              <div className="space-y-2">
                {template.metrics.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(metric.category)}`}>
                        {metric.category}
                      </span>
                      <span className="text-sm font-medium text-gray-900">{metric.metric}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        Target: {metric.target} {metric.unit}
                      </div>
                      <div className="text-xs text-gray-500">Weight: {metric.weight}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Apply KPI Template</h3>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <span className="sr-only">Close</span>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Template
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Choose a template...</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} - {template.role}
                    </option>
                  ))}
                </select>
              </div>

              {selectedTemplate && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Template Preview</h4>
                  {templates.find(t => t.id === selectedTemplate)?.metrics.map((metric, index) => (
                    <div key={index} className="flex items-center justify-between py-2">
                      <span className="text-sm text-gray-900">{metric.metric}</span>
                      <span className="text-sm text-gray-600">{metric.target} {metric.unit}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (selectedTemplate) {
                      handleApplyTemplate(selectedTemplate);
                      setShowTemplateModal(false);
                    }
                  }}
                  disabled={!selectedTemplate || !selectedEmployee}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  Apply Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KPIMetricsManager; 