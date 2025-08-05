import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  FileText, 
  Upload, 
  Save,
  X,
  AlertCircle,
  CheckCircle,
  User,
  Building
} from 'lucide-react';
import { trainingService } from '../services/trainingService';
import { 
  TrainingSessionFormData, 
  TrainingMode, 
  TrainingType, 
  DEFAULT_TRAINING_TYPES 
} from '../types/trainingTypes';

interface TrainingSessionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (session: any) => void;
  initialData?: Partial<TrainingSessionFormData>;
  className?: string;
}

const TrainingSessionForm: React.FC<TrainingSessionFormProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialData,
  className = ""
}) => {
  const [formData, setFormData] = useState<TrainingSessionFormData>({
    topic: '',
    trainerId: '',
    mode: 'Online',
    location: '',
    date: '',
    startTime: '',
    endTime: '',
    attendees: [],
    materials: '',
    description: '',
    department: '',
    maxAttendees: 25,
    type: 'Technical'
  });

  const [trainers, setTrainers] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [validation, setValidation] = useState<{[key: string]: string}>({});

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({ ...prev, ...initialData }));
      setSelectedEmployees(initialData.attendees || []);
    }
  }, [initialData]);

  const loadFormData = async () => {
    try {
      const [trainersData, employeesData, departmentsData] = await Promise.all([
        trainingService.getAllTrainers(),
        trainingService.getEmployeeOptions(),
        trainingService.getDepartmentOptions()
      ]);

      setTrainers(trainersData);
      setEmployees(employeesData);
      setDepartments(departmentsData);
    } catch (err) {
      console.error('Error loading form data:', err);
      setError('Failed to load form data');
    }
  };

  const resetForm = () => {
    setFormData({
      topic: '',
      trainerId: '',
      mode: 'Online',
      location: '',
      date: '',
      startTime: '',
      endTime: '',
      attendees: [],
      materials: '',
      description: '',
      department: '',
      maxAttendees: 25,
      type: 'Technical'
    });
    setSelectedEmployees([]);
    setError(null);
    setSuccess(null);
    setValidation({});
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    if (!formData.topic.trim()) {
      errors.topic = 'Training topic is required';
    }

    if (!formData.trainerId) {
      errors.trainerId = 'Please select a trainer';
    }

    if (!formData.date) {
      errors.date = 'Training date is required';
    }

    if (!formData.startTime) {
      errors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      errors.endTime = 'End time is required';
    }

    if (formData.startTime && formData.endTime) {
      const start = new Date(`2000-01-01T${formData.startTime}`);
      const end = new Date(`2000-01-01T${formData.endTime}`);
      if (end <= start) {
        errors.endTime = 'End time must be after start time';
      }
    }

    if (formData.mode === 'In-Person' && !formData.location?.trim()) {
      errors.location = 'Location is required for in-person training';
    }

    if (selectedEmployees.length === 0) {
      errors.attendees = 'Please select at least one attendee';
    }

    if (formData.maxAttendees && selectedEmployees.length > formData.maxAttendees) {
      errors.attendees = `Cannot exceed maximum attendees (${formData.maxAttendees})`;
    }

    // Check date is not in the past
    if (formData.date) {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        errors.date = 'Training date cannot be in the past';
      }
    }

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when user starts typing
    if (validation[name]) {
      setValidation(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleEmployeeToggle = (employeeId: string) => {
    setSelectedEmployees(prev => {
      const isSelected = prev.includes(employeeId);
      if (isSelected) {
        return prev.filter(id => id !== employeeId);
      } else {
        // Check max attendees
        if (formData.maxAttendees && prev.length >= formData.maxAttendees) {
          setError(`Cannot select more than ${formData.maxAttendees} attendees`);
          return prev;
        }
        return [...prev, employeeId];
      }
    });
    
    // Clear attendees validation error
    if (validation.attendees) {
      setValidation(prev => ({ ...prev, attendees: '' }));
    }
    setError(null);
  };

  const handleSelectAllEmployees = () => {
    if (selectedEmployees.length === employees.length) {
      setSelectedEmployees([]);
    } else {
      const maxToSelect = Math.min(employees.length, formData.maxAttendees || employees.length);
      setSelectedEmployees(employees.slice(0, maxToSelect).map(emp => emp.id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const sessionData = {
        ...formData,
        attendees: selectedEmployees
      };

      const newSession = await trainingService.addTrainingSession(sessionData);
      setSuccess('Training session created successfully!');
      onSave(newSession);
      
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError('Failed to create training session. Please try again.');
      console.error('Error creating training session:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const selectedTrainer = trainers.find(t => t.id === formData.trainerId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto ${className}`}>
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Schedule Training Session</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Success/Error Messages */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-green-800">{success}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="text-red-800">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                
                {/* Training Topic */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Training Topic <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="topic"
                    value={formData.topic}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.topic ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter training topic"
                  />
                  {validation.topic && (
                    <p className="mt-1 text-sm text-red-600">{validation.topic}</p>
                  )}
                </div>

                {/* Training Type */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Training Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {DEFAULT_TRAINING_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Trainer Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trainer <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="trainerId"
                    value={formData.trainerId}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.trainerId ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select a trainer</option>
                    {trainers.map(trainer => (
                      <option key={trainer.id} value={trainer.id}>
                        {trainer.name} {trainer.isExternal && '(External)'}
                      </option>
                    ))}
                  </select>
                  {validation.trainerId && (
                    <p className="mt-1 text-sm text-red-600">{validation.trainerId}</p>
                  )}
                  {selectedTrainer && (
                    <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">{selectedTrainer.name}</span>
                      </div>
                      <div className="text-gray-600 mt-1">
                        Specializations: {selectedTrainer.specializations.join(', ')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Department */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter training description"
                  />
                </div>
              </div>

              {/* Schedule & Location */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule & Location</h3>
                
                {/* Training Mode */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Training Mode
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="mode"
                        value="Online"
                        checked={formData.mode === 'Online'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      Online
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="mode"
                        value="In-Person"
                        checked={formData.mode === 'In-Person'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      In-Person
                    </label>
                  </div>
                </div>

                {/* Location (if In-Person) */}
                {formData.mode === 'In-Person' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          validation.location ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter training location"
                      />
                    </div>
                    {validation.location && (
                      <p className="mt-1 text-sm text-red-600">{validation.location}</p>
                    )}
                  </div>
                )}

                {/* Date */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Training Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        validation.date ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {validation.date && (
                    <p className="mt-1 text-sm text-red-600">{validation.date}</p>
                  )}
                </div>

                {/* Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Time <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <input
                        type="time"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          validation.startTime ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    {validation.startTime && (
                      <p className="mt-1 text-sm text-red-600">{validation.startTime}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Time <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <input
                        type="time"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          validation.endTime ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    {validation.endTime && (
                      <p className="mt-1 text-sm text-red-600">{validation.endTime}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Attendees */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Attendees <span className="text-red-500">*</span>
                  </h3>
                  <div className="flex items-center space-x-2">
                    <Users className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {selectedEmployees.length} selected
                    </span>
                  </div>
                </div>

                {/* Max Attendees */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Attendees
                  </label>
                  <input
                    type="number"
                    name="maxAttendees"
                    value={formData.maxAttendees}
                    onChange={handleInputChange}
                    min="1"
                    max="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter max attendees"
                  />
                </div>

                {/* Select All Button */}
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={handleSelectAllEmployees}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {selectedEmployees.length === employees.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

                {/* Employee List */}
                <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                  {employees.map(employee => (
                    <div
                      key={employee.id}
                      className={`p-3 border-b border-gray-200 last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                        selectedEmployees.includes(employee.id) ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => handleEmployeeToggle(employee.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={selectedEmployees.includes(employee.id)}
                            onChange={() => handleEmployeeToggle(employee.id)}
                            className="rounded text-blue-600 focus:ring-blue-500"
                          />
                          <div>
                            <p className="font-medium text-gray-900">{employee.name}</p>
                            <p className="text-sm text-gray-500">{employee.department}</p>
                          </div>
                        </div>
                        <Building className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
                
                {validation.attendees && (
                  <p className="mt-2 text-sm text-red-600">{validation.attendees}</p>
                )}
              </div>

              {/* Materials */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Training Materials</h3>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Materials Description
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <textarea
                      name="materials"
                      value={formData.materials}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe training materials or provide links"
                    />
                  </div>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Drag and drop files here or click to browse
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PDF, DOC, PPT files up to 10MB
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Create Training Session</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TrainingSessionForm; 