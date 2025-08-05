import React, { useState, useEffect } from 'react';
import { 
  User, 
  BookOpen, 
  Award, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Search,
  Plus,
  Edit,
  FileText,
  Star,
  Target,
  TrendingUp,
  Download,
  Eye,
  X,
  Save,
  AlertCircle
} from 'lucide-react';
import { trainingService } from '../services/trainingService';
import { 
  TrainingLog, 
  Certification, 
  TrainingSession,
  TrainingLogFormData,
  CompletionStatus
} from '../types/trainingTypes';

interface EmployeeTrainingLogProps {
  className?: string;
}

const EmployeeTrainingLog: React.FC<EmployeeTrainingLogProps> = ({ className = "" }) => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [trainingLogs, setTrainingLogs] = useState<TrainingLog[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddLogForm, setShowAddLogForm] = useState(false);
  const [showLogDetails, setShowLogDetails] = useState(false);
  const [selectedLog, setSelectedLog] = useState<TrainingLog | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [logFormData, setLogFormData] = useState<TrainingLogFormData>({
    employeeId: '',
    sessionId: '',
    completionStatus: 'Completed',
    feedback: '',
    score: undefined,
    certificate: '',
    notes: ''
  });

  const [validation, setValidation] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadEmployees();
    loadSessions();
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      loadEmployeeData();
    }
  }, [selectedEmployee]);

  const loadEmployees = async () => {
    try {
      const employeesData = await trainingService.getEmployeeOptions();
      setEmployees(employeesData);
    } catch (err) {
      console.error('Error loading employees:', err);
    }
  };

  const loadSessions = async () => {
    try {
      const sessionsData = await trainingService.getAllSessions();
      setSessions(sessionsData);
    } catch (err) {
      console.error('Error loading sessions:', err);
    }
  };

  const loadEmployeeData = async () => {
    if (!selectedEmployee) return;

    try {
      setIsLoading(true);
      setError(null);
      
      const [logsData, certificationsData] = await Promise.all([
        trainingService.getTrainingLogsByEmployee(selectedEmployee),
        trainingService.getCertificationsByEmployee(selectedEmployee)
      ]);

      setTrainingLogs(logsData);
      setCertifications(certificationsData);
    } catch (err) {
      setError('Failed to load employee training data');
      console.error('Error loading employee data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmployeeChange = (employeeId: string) => {
    setSelectedEmployee(employeeId);
    setLogFormData(prev => ({ ...prev, employeeId }));
  };

  const resetLogForm = () => {
    setLogFormData({
      employeeId: selectedEmployee,
      sessionId: '',
      completionStatus: 'Completed',
      feedback: '',
      score: undefined,
      certificate: '',
      notes: ''
    });
    setValidation({});
  };

  const validateLogForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    if (!logFormData.employeeId) {
      errors.employeeId = 'Employee is required';
    }

    if (!logFormData.sessionId) {
      errors.sessionId = 'Training session is required';
    }

    if (logFormData.score && (logFormData.score < 0 || logFormData.score > 100)) {
      errors.score = 'Score must be between 0 and 100';
    }

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLogFormData(prev => ({ 
      ...prev, 
      [name]: name === 'score' ? (value ? parseInt(value) : undefined) : value 
    }));
    
    if (validation[name]) {
      setValidation(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateLogForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const newLog = await trainingService.logEmployeeTraining(logFormData);
      setTrainingLogs(prev => [...prev, newLog]);
      setShowAddLogForm(false);
      resetLogForm();
    } catch (err) {
      setError('Failed to add training log. Please try again.');
      console.error('Error adding training log:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: CompletionStatus) => {
    switch (status) {
      case 'Completed': return 'text-green-600 bg-green-100';
      case 'Failed': return 'text-red-600 bg-red-100';
      case 'Pending': return 'text-yellow-600 bg-yellow-100';
      case 'Absent': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: CompletionStatus) => {
    switch (status) {
      case 'Completed': return CheckCircle;
      case 'Failed': return XCircle;
      case 'Pending': return Clock;
      case 'Absent': return AlertTriangle;
      default: return AlertCircle;
    }
  };

  const getCertificationStatusColor = (status: string) => {
    switch (status) {
      case 'Valid': return 'text-green-600 bg-green-100';
      case 'Expired': return 'text-red-600 bg-red-100';
      case 'Pending': return 'text-yellow-600 bg-yellow-100';
      case 'Revoked': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredLogs = trainingLogs.filter(log => 
    log.sessionTopic.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.completionStatus.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedEmployeeData = employees.find(emp => emp.id === selectedEmployee);

  const calculateStats = () => {
    const totalSessions = trainingLogs.length;
    const completedSessions = trainingLogs.filter(log => log.completionStatus === 'Completed').length;
    const failedSessions = trainingLogs.filter(log => log.completionStatus === 'Failed').length;
    const pendingSessions = trainingLogs.filter(log => log.completionStatus === 'Pending').length;
    const averageScore = trainingLogs
      .filter(log => log.score !== undefined)
      .reduce((sum, log) => sum + (log.score || 0), 0) / 
      trainingLogs.filter(log => log.score !== undefined).length || 0;

    return {
      totalSessions,
      completedSessions,
      failedSessions,
      pendingSessions,
      averageScore: Math.round(averageScore)
    };
  };

  const stats = selectedEmployee ? calculateStats() : null;

  const exportEmployeeData = () => {
    if (!selectedEmployeeData) return;

    const csvContent = [
      ['Employee', 'Session', 'Date', 'Status', 'Score', 'Feedback', 'Notes'].join(','),
      ...filteredLogs.map(log => [
        selectedEmployeeData.name,
        log.sessionTopic,
        log.attendanceDate,
        log.completionStatus,
        log.score || '',
        log.feedback || '',
        log.notes || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedEmployeeData.name}-training-log.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <User className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Employee Training Log</h2>
              <p className="text-gray-600">View and manage individual employee training records</p>
            </div>
          </div>
          {selectedEmployee && (
            <button
              onClick={() => setShowAddLogForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Training Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Employee Selection */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Select Employee</h3>
          {selectedEmployee && (
            <button
              onClick={exportEmployeeData}
              className="flex items-center space-x-2 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
            <select
              value={selectedEmployee}
              onChange={(e) => handleEmployeeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select an employee</option>
              {employees.map(employee => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} - {employee.department}
                </option>
              ))}
            </select>
          </div>
          
          {selectedEmployee && (
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search training logs..."
              />
            </div>
          )}
        </div>
      </div>

      {/* Employee Stats */}
      {selectedEmployee && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completedSessions}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">{stats.failedSessions}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingSessions}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Score</p>
                <p className="text-2xl font-bold text-indigo-600">{stats.averageScore}%</p>
              </div>
              <Target className="h-8 w-8 text-indigo-600" />
            </div>
          </div>
        </div>
      )}

      {/* Training History */}
      {selectedEmployee && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Training Sessions */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Training Sessions</h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredLogs.length > 0 ? (
              <div className="space-y-4">
                {filteredLogs.map(log => {
                  const StatusIcon = getStatusIcon(log.completionStatus);
                  return (
                    <div key={log.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium text-gray-900">{log.sessionTopic}</h4>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(log.completionStatus)}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {log.completionStatus}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                            <span>{new Date(log.attendanceDate).toLocaleDateString()}</span>
                            {log.score && (
                              <span className="flex items-center space-x-1">
                                <Star className="h-4 w-4" />
                                <span>{log.score}%</span>
                              </span>
                            )}
                          </div>
                          {log.feedback && (
                            <p className="text-sm text-gray-700 mb-2">{log.feedback}</p>
                          )}
                          {log.notes && (
                            <p className="text-xs text-gray-500">{log.notes}</p>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            setSelectedLog(log);
                            setShowLogDetails(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 ml-2"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No training sessions found</p>
              </div>
            )}
          </div>

          {/* Certifications */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Certifications</h3>
            
            {certifications.length > 0 ? (
              <div className="space-y-4">
                {certifications.map(cert => (
                  <div key={cert.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium text-gray-900">{cert.title}</h4>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCertificationStatusColor(cert.status)}`}>
                            {cert.status}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 space-y-1">
                          <p>Issued by: {cert.authority}</p>
                          <p>Issue Date: {new Date(cert.issueDate).toLocaleDateString()}</p>
                          {cert.expiryDate && (
                            <p>Expiry Date: {new Date(cert.expiryDate).toLocaleDateString()}</p>
                          )}
                          {cert.certificateNumber && (
                            <p>Certificate #: {cert.certificateNumber}</p>
                          )}
                        </div>
                        <div className="mt-2">
                          <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {cert.category}
                          </span>
                        </div>
                      </div>
                      <Award className="h-5 w-5 text-blue-600 ml-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No certifications found</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Training Log Form */}
      {showAddLogForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Add Training Log</h3>
                <button
                  onClick={() => {
                    setShowAddLogForm(false);
                    resetLogForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmitLog} className="p-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee
                  </label>
                  <input
                    type="text"
                    value={selectedEmployeeData?.name || ''}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Training Session <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="sessionId"
                    value={logFormData.sessionId}
                    onChange={handleLogInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.sessionId ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select training session</option>
                    {sessions.map(session => (
                      <option key={session.id} value={session.id}>
                        {session.topic} - {new Date(session.date).toLocaleDateString()}
                      </option>
                    ))}
                  </select>
                  {validation.sessionId && (
                    <p className="mt-1 text-sm text-red-600">{validation.sessionId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Completion Status
                  </label>
                  <select
                    name="completionStatus"
                    value={logFormData.completionStatus}
                    onChange={handleLogInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Failed">Failed</option>
                    <option value="Pending">Pending</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Score (0-100)
                  </label>
                  <input
                    type="number"
                    name="score"
                    value={logFormData.score || ''}
                    onChange={handleLogInputChange}
                    min="0"
                    max="100"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.score ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter score"
                  />
                  {validation.score && (
                    <p className="mt-1 text-sm text-red-600">{validation.score}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feedback
                  </label>
                  <textarea
                    name="feedback"
                    value={logFormData.feedback}
                    onChange={handleLogInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter feedback"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={logFormData.notes}
                    onChange={handleLogInputChange}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Additional notes"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certificate Reference
                  </label>
                  <input
                    type="text"
                    name="certificate"
                    value={logFormData.certificate}
                    onChange={handleLogInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Certificate ID or reference"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 mt-6 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddLogForm(false);
                    resetLogForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Add Log</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Details Modal */}
      {showLogDetails && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Training Log Details</h3>
                <button
                  onClick={() => setShowLogDetails(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">{selectedLog.sessionTopic}</h4>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedLog.completionStatus)}`}>
                    {React.createElement(getStatusIcon(selectedLog.completionStatus), { className: 'h-3 w-3 mr-1' })}
                    {selectedLog.completionStatus}
                  </span>
                  {selectedLog.score && (
                    <span className="text-sm text-gray-600">Score: {selectedLog.score}%</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600">Date: {new Date(selectedLog.attendanceDate).toLocaleDateString()}</p>
              </div>

              {selectedLog.feedback && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-1">Feedback</h5>
                  <p className="text-sm text-gray-700">{selectedLog.feedback}</p>
                </div>
              )}

              {selectedLog.notes && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-1">Notes</h5>
                  <p className="text-sm text-gray-700">{selectedLog.notes}</p>
                </div>
              )}

              {selectedLog.certificate && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-1">Certificate</h5>
                  <p className="text-sm text-gray-700">{selectedLog.certificate}</p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 px-6 py-4">
              <button
                onClick={() => setShowLogDetails(false)}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeTrainingLog; 