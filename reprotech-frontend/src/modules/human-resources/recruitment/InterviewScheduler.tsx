import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, MapPin, Video, Phone, Save, AlertCircle } from 'lucide-react';
import { InterviewScheduleForm, InterviewType, Candidate } from '../types/recruitmentTypes';
import recruitmentService from '../services/recruitmentService';

interface InterviewSchedulerProps {
  isOpen: boolean;
  candidateId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const InterviewScheduler: React.FC<InterviewSchedulerProps> = ({ 
  isOpen, 
  candidateId, 
  onClose, 
  onSuccess 
}) => {
  const [formData, setFormData] = useState<InterviewScheduleForm>({
    candidateId: '',
    scheduledDate: '',
    scheduledTime: '',
    duration: 60,
    interviewer: '',
    interviewerEmail: '',
    type: 'In-Person',
    location: '',
    meetingLink: '',
    notes: ''
  });
  
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [interviewers, setInterviewers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const interviewTypes: InterviewType[] = [
    'Phone Screening',
    'Video Call',
    'In-Person',
    'Panel Interview',
    'Technical Interview',
    'HR Interview'
  ];

  const durationOptions = [
    { value: 30, label: '30 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 60, label: '1 hour' },
    { value: 90, label: '1.5 hours' },
    { value: 120, label: '2 hours' }
  ];

  useEffect(() => {
    if (isOpen && candidateId) {
      loadData();
    }
  }, [isOpen, candidateId]);

  const loadData = async () => {
    try {
      const [candidateData, interviewersList] = await Promise.all([
        recruitmentService.getCandidateById(candidateId!),
        recruitmentService.getInterviewers()
      ]);
      
      if (candidateData) {
        setCandidate(candidateData);
        setFormData(prev => ({
          ...prev,
          candidateId: candidateData.id
        }));
      }
      
      setInterviewers(interviewersList);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.scheduledDate) {
      newErrors.scheduledDate = 'Interview date is required';
    } else {
      const selectedDate = new Date(formData.scheduledDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.scheduledDate = 'Interview date cannot be in the past';
      }
    }

    if (!formData.scheduledTime) {
      newErrors.scheduledTime = 'Interview time is required';
    }

    if (!formData.interviewer.trim()) {
      newErrors.interviewer = 'Interviewer is required';
    }

    if (!formData.interviewerEmail.trim()) {
      newErrors.interviewerEmail = 'Interviewer email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.interviewerEmail)) {
      newErrors.interviewerEmail = 'Please enter a valid email address';
    }

    if (formData.type === 'In-Person' && !formData.location.trim()) {
      newErrors.location = 'Location is required for in-person interviews';
    }

    if (formData.type === 'Video Call' && !formData.meetingLink?.trim()) {
      newErrors.meetingLink = 'Meeting link is required for video calls';
    }

    if (formData.duration < 15 || formData.duration > 240) {
      newErrors.duration = 'Duration must be between 15 and 240 minutes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await recruitmentService.scheduleInterview(formData);
      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error scheduling interview:', error);
      setErrors({ general: 'Failed to schedule interview. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      candidateId: '',
      scheduledDate: '',
      scheduledTime: '',
      duration: 60,
      interviewer: '',
      interviewerEmail: '',
      type: 'In-Person',
      location: '',
      meetingLink: '',
      notes: ''
    });
    setErrors({});
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleInterviewerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const interviewer = e.target.value;
    setFormData(prev => ({
      ...prev,
      interviewer,
      interviewerEmail: interviewer ? `${interviewer.toLowerCase().replace(/\s+/g, '.')}@reprotech.com` : ''
    }));
    
    if (errors.interviewer) {
      setErrors(prev => ({
        ...prev,
        interviewer: ''
      }));
    }
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const type = e.target.value as InterviewType;
    setFormData(prev => ({
      ...prev,
      type,
      location: type === 'In-Person' ? prev.location : '',
      meetingLink: type === 'Video Call' ? prev.meetingLink : ''
    }));
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const getDefaultLocation = (type: InterviewType): string => {
    switch (type) {
      case 'Phone Screening':
        return 'Phone Call';
      case 'Video Call':
        return 'Online';
      case 'In-Person':
        return 'Conference Room A';
      case 'Panel Interview':
        return 'Conference Room B';
      case 'Technical Interview':
        return 'Technical Lab';
      case 'HR Interview':
        return 'HR Office';
      default:
        return '';
    }
  };

  const getTypeIcon = (type: InterviewType) => {
    switch (type) {
      case 'Phone Screening':
        return <Phone className="h-4 w-4" />;
      case 'Video Call':
        return <Video className="h-4 w-4" />;
      case 'In-Person':
      case 'Panel Interview':
      case 'Technical Interview':
      case 'HR Interview':
        return <MapPin className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Schedule Interview</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* General Error */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-red-700 text-sm">{errors.general}</span>
              </div>
            </div>
          )}

          {/* Candidate Information */}
          {candidate && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Candidate Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium text-gray-900">{candidate.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Position</p>
                  <p className="font-medium text-gray-900">{candidate.position}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{candidate.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-gray-900">{candidate.phone}</p>
                </div>
              </div>
            </div>
          )}

          {/* Interview Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Interview Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Date *
                </label>
                <input
                  type="date"
                  name="scheduledDate"
                  value={formData.scheduledDate}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.scheduledDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.scheduledDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.scheduledDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Time *
                </label>
                <input
                  type="time"
                  name="scheduledTime"
                  value={formData.scheduledTime}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.scheduledTime ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.scheduledTime && (
                  <p className="text-red-500 text-sm mt-1">{errors.scheduledTime}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration *
                </label>
                <select
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.duration ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {durationOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.duration && (
                  <p className="text-red-500 text-sm mt-1">{errors.duration}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Type *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleTypeChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {interviewTypes.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Interviewer Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Interviewer Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interviewer *
                </label>
                <select
                  name="interviewer"
                  value={formData.interviewer}
                  onChange={handleInterviewerChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.interviewer ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select interviewer</option>
                  {interviewers.map(interviewer => (
                    <option key={interviewer} value={interviewer}>
                      {interviewer}
                    </option>
                  ))}
                </select>
                {errors.interviewer && (
                  <p className="text-red-500 text-sm mt-1">{errors.interviewer}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interviewer Email *
                </label>
                <input
                  type="email"
                  name="interviewerEmail"
                  value={formData.interviewerEmail}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.interviewerEmail ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="interviewer@reprotech.com"
                />
                {errors.interviewerEmail && (
                  <p className="text-red-500 text-sm mt-1">{errors.interviewerEmail}</p>
                )}
              </div>
            </div>
          </div>

          {/* Location/Meeting Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              {getTypeIcon(formData.type)}
              <span className="ml-2">
                {formData.type === 'Video Call' ? 'Meeting Details' : 'Location Details'}
              </span>
            </h3>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {formData.type === 'Video Call' ? 'Meeting Location' : 'Location'} *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location || getDefaultLocation(formData.type)}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.location ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={
                    formData.type === 'Video Call' 
                      ? 'Online' 
                      : 'Enter location (e.g., Conference Room A)'
                  }
                />
                {errors.location && (
                  <p className="text-red-500 text-sm mt-1">{errors.location}</p>
                )}
              </div>

              {formData.type === 'Video Call' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Link *
                  </label>
                  <input
                    type="url"
                    name="meetingLink"
                    value={formData.meetingLink || ''}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.meetingLink ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="https://meet.google.com/abc-def-ghi"
                  />
                  {errors.meetingLink && (
                    <p className="text-red-500 text-sm mt-1">{errors.meetingLink}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Interview Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes || ''}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Any additional notes or special instructions for the interview..."
            />
          </div>

          {/* Interview Summary */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-900 mb-2">Interview Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-blue-800">
                  {formData.scheduledDate && formData.scheduledTime
                    ? `${new Date(formData.scheduledDate).toLocaleDateString()} at ${formData.scheduledTime}`
                    : 'Date and time to be selected'
                  }
                </span>
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-blue-800">Duration: {formData.duration} minutes</span>
              </div>
              <div className="flex items-center">
                {getTypeIcon(formData.type)}
                <span className="text-blue-800 ml-2">
                  {formData.type} {formData.location && `- ${formData.location}`}
                </span>
              </div>
              <div className="flex items-center">
                <User className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-blue-800">
                  {formData.interviewer || 'Interviewer to be selected'}
                </span>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Scheduling...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Schedule Interview
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterviewScheduler; 