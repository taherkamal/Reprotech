import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Star, 
  Calendar, 
  Award, 
  Mail, 
  Phone, 
  Building,
  BookOpen,
  TrendingUp,
  Target,
  ExternalLink,
  Search,
  Filter,
  X,
  Save,
  AlertCircle,
  CheckCircle,
  UserCheck,
  Globe,
  MapPin,
  Clock
} from 'lucide-react';
import { trainingService } from '../services/trainingService';
import { 
  Trainer, 
  TrainerFormData, 
  TrainingSession,
  DEFAULT_SPECIALIZATIONS
} from '../types/trainingTypes';

interface TrainerAssignmentProps {
  className?: string;
}

const TrainerAssignment: React.FC<TrainerAssignmentProps> = ({ className = "" }) => {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [showTrainerDetail, setShowTrainerDetail] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'internal' | 'external'>('all');

  const [formData, setFormData] = useState<TrainerFormData>({
    name: '',
    email: '',
    phone: '',
    specializations: [],
    experience: 0,
    department: '',
    isExternal: false,
    bio: '',
    credentials: []
  });

  const [validation, setValidation] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [trainersData, sessionsData] = await Promise.all([
        trainingService.getAllTrainers(),
        trainingService.getAllSessions()
      ]);

      setTrainers(trainersData);
      setSessions(sessionsData);
    } catch (err) {
      setError('Failed to load trainer data');
      console.error('Error loading trainer data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      specializations: [],
      experience: 0,
      department: '',
      isExternal: false,
      bio: '',
      credentials: []
    });
    setValidation({});
    setSelectedTrainer(null);
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (formData.experience < 0) {
      errors.experience = 'Experience cannot be negative';
    }

    if (formData.specializations.length === 0) {
      errors.specializations = 'Please select at least one specialization';
    }

    if (!formData.isExternal && !formData.department) {
      errors.department = 'Department is required for internal trainers';
    }

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'experience') {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    if (validation[name]) {
      setValidation(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSpecializationChange = (specialization: string) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.includes(specialization)
        ? prev.specializations.filter(s => s !== specialization)
        : [...prev.specializations, specialization]
    }));
    
    if (validation.specializations) {
      setValidation(prev => ({ ...prev, specializations: '' }));
    }
  };

  const handleCredentialAdd = (credential: string) => {
    if (credential.trim() && !formData.credentials.includes(credential.trim())) {
      setFormData(prev => ({
        ...prev,
        credentials: [...prev.credentials, credential.trim()]
      }));
    }
  };

  const handleCredentialRemove = (credential: string) => {
    setFormData(prev => ({
      ...prev,
      credentials: prev.credentials.filter(c => c !== credential)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (selectedTrainer) {
        const updatedTrainer = await trainingService.updateTrainer(selectedTrainer.id, formData);
        setTrainers(prev => prev.map(trainer => 
          trainer.id === selectedTrainer.id ? updatedTrainer : trainer
        ));
        setShowEditForm(false);
      } else {
        const newTrainer = await trainingService.addTrainer(formData);
        setTrainers(prev => [...prev, newTrainer]);
        setShowAddForm(false);
      }
      
      resetForm();
    } catch (err) {
      setError('Failed to save trainer. Please try again.');
      console.error('Error saving trainer:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (trainer: Trainer) => {
    setSelectedTrainer(trainer);
    setFormData({
      name: trainer.name,
      email: trainer.email,
      phone: trainer.phone || '',
      specializations: trainer.specializations,
      experience: trainer.experience,
      department: trainer.department || '',
      isExternal: trainer.isExternal,
      bio: trainer.bio || '',
      credentials: trainer.credentials || []
    });
    setShowEditForm(true);
  };

  const handleDelete = async (trainerId: string) => {
    if (window.confirm('Are you sure you want to delete this trainer?')) {
      try {
        await trainingService.deleteTrainer(trainerId);
        setTrainers(prev => prev.filter(trainer => trainer.id !== trainerId));
      } catch (err) {
        console.error('Error deleting trainer:', err);
      }
    }
  };

  const getTrainerSessions = (trainerId: string) => {
    return sessions.filter(session => session.trainerId === trainerId);
  };

  const getTrainerStats = (trainer: Trainer) => {
    const trainerSessions = getTrainerSessions(trainer.id);
    const completedSessions = trainerSessions.filter(s => s.status === 'Completed').length;
    const upcomingSessions = trainerSessions.filter(s => s.status === 'Scheduled').length;
    const totalAttendees = trainerSessions.reduce((sum, session) => sum + session.attendees.length, 0);
    
    return {
      totalSessions: trainerSessions.length,
      completedSessions,
      upcomingSessions,
      totalAttendees
    };
  };

  const filteredTrainers = trainers.filter(trainer => {
    const matchesSearch = trainer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         trainer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         trainer.specializations.some(spec => 
                           spec.toLowerCase().includes(searchTerm.toLowerCase())
                         );
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'internal' && !trainer.isExternal) ||
                         (filterType === 'external' && trainer.isExternal);
    
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading trainers...</span>
        </div>
      </div>
    );
  }

  const stats = {
    total: trainers.length,
    internal: trainers.filter(t => !t.isExternal).length,
    external: trainers.filter(t => t.isExternal).length,
    avgRating: trainers.reduce((sum, t) => sum + t.rating, 0) / trainers.length || 0
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Trainer Management</h2>
              <p className="text-gray-600">Manage trainers and their session assignments</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Trainer</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Trainers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Internal</p>
              <p className="text-2xl font-bold text-green-600">{stats.internal}</p>
            </div>
            <Building className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">External</p>
              <p className="text-2xl font-bold text-purple-600">{stats.external}</p>
            </div>
            <Globe className="h-8 w-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Rating</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.avgRating.toFixed(1)}</p>
            </div>
            <Star className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search trainers..."
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'internal' | 'external')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Trainers</option>
            <option value="internal">Internal</option>
            <option value="external">External</option>
          </select>
        </div>
      </div>

      {/* Trainers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredTrainers.map(trainer => {
          const stats = getTrainerStats(trainer);
          return (
            <div key={trainer.id} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{trainer.name}</h3>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        trainer.isExternal ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {trainer.isExternal ? 'External' : 'Internal'}
                      </span>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm text-gray-600">{trainer.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedTrainer(trainer);
                      setShowTrainerDetail(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(trainer)}
                    className="text-indigo-600 hover:text-indigo-800"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(trainer.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span>{trainer.email}</span>
                </div>
                
                {trainer.phone && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{trainer.phone}</span>
                  </div>
                )}
                
                {trainer.department && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Building className="h-4 w-4" />
                    <span>{trainer.department}</span>
                  </div>
                )}

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Target className="h-4 w-4" />
                  <span>{trainer.experience} years experience</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {trainer.specializations.slice(0, 3).map(spec => (
                    <span key={spec} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {spec}
                    </span>
                  ))}
                  {trainer.specializations.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      +{trainer.specializations.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <p className="font-medium text-gray-900">{stats.totalSessions}</p>
                    <p className="text-gray-600">Total Sessions</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-gray-900">{stats.totalAttendees}</p>
                    <p className="text-gray-600">Total Attendees</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Trainer Form */}
      {(showAddForm || showEditForm) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedTrainer ? 'Edit Trainer' : 'Add New Trainer'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setShowEditForm(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter trainer name"
                  />
                  {validation.name && (
                    <p className="mt-1 text-sm text-red-600">{validation.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter email address"
                  />
                  {validation.email && (
                    <p className="mt-1 text-sm text-red-600">{validation.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience (years) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    min="0"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      validation.experience ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Years of experience"
                  />
                  {validation.experience && (
                    <p className="mt-1 text-sm text-red-600">{validation.experience}</p>
                  )}
                </div>

                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                    <input
                      type="checkbox"
                      name="isExternal"
                      checked={formData.isExternal}
                      onChange={handleInputChange}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>External Trainer</span>
                  </label>
                </div>

                {!formData.isExternal && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        validation.department ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter department"
                    />
                    {validation.department && (
                      <p className="mt-1 text-sm text-red-600">{validation.department}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Specializations */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specializations <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {DEFAULT_SPECIALIZATIONS.map(spec => (
                    <label key={spec} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.specializations.includes(spec)}
                        onChange={() => handleSpecializationChange(spec)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{spec}</span>
                    </label>
                  ))}
                </div>
                {validation.specializations && (
                  <p className="mt-1 text-sm text-red-600">{validation.specializations}</p>
                )}
              </div>

              {/* Bio */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Brief bio of the trainer"
                />
              </div>

              {/* Credentials */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Credentials
                </label>
                <div className="space-y-2">
                  {formData.credentials.map((credential, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={credential}
                        disabled
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                      />
                      <button
                        type="button"
                        onClick={() => handleCredentialRemove(credential)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Add credential"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCredentialAdd((e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        const input = (e.target as HTMLButtonElement).parentElement?.querySelector('input');
                        if (input) {
                          handleCredentialAdd(input.value);
                          input.value = '';
                        }
                      }}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setShowEditForm(false);
                    resetForm();
                  }}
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
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>{selectedTrainer ? 'Update' : 'Add'} Trainer</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trainer Detail Modal */}
      {showTrainerDetail && selectedTrainer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Trainer Profile</h3>
                <button
                  onClick={() => setShowTrainerDetail(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Trainer Info */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="h-8 w-8 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900">{selectedTrainer.name}</h4>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          selectedTrainer.isExternal ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {selectedTrainer.isExternal ? 'External' : 'Internal'}
                        </span>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm text-gray-600">{selectedTrainer.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">{selectedTrainer.email}</span>
                    </div>
                    {selectedTrainer.phone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">{selectedTrainer.phone}</span>
                      </div>
                    )}
                    {selectedTrainer.department && (
                      <div className="flex items-center space-x-2">
                        <Building className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">{selectedTrainer.department}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">{selectedTrainer.experience} years experience</span>
                    </div>
                  </div>

                  {selectedTrainer.bio && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Bio</h5>
                      <p className="text-gray-700">{selectedTrainer.bio}</p>
                    </div>
                  )}

                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Specializations</h5>
                    <div className="flex flex-wrap gap-2">
                      {selectedTrainer.specializations.map(spec => (
                        <span key={spec} className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedTrainer.credentials && selectedTrainer.credentials.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Credentials</h5>
                      <ul className="space-y-1">
                        {selectedTrainer.credentials.map((credential, index) => (
                          <li key={index} className="text-gray-700 flex items-center space-x-2">
                            <Award className="h-4 w-4 text-blue-600" />
                            <span>{credential}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Training Sessions */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-4">Training Sessions</h5>
                  <div className="space-y-3">
                    {getTrainerSessions(selectedTrainer.id).map(session => (
                      <div key={session.id} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <h6 className="font-medium text-gray-900">{session.topic}</h6>
                          <span className={`px-2 py-1 text-xs rounded ${
                            session.status === 'Completed' ? 'bg-green-100 text-green-800' :
                            session.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {session.status}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(session.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{session.startTime} - {session.endTime}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {session.mode === 'Online' ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                            <span>{session.mode}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="h-4 w-4" />
                            <span>{session.attendees.length} attendees</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerAssignment; 