import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Eye, Edit, Trash2, Monitor, Calendar, 
  FileText, Download, Upload, BarChart3, Filter, 
  AlertTriangle, CheckCircle, Clock, User, Activity, X
} from 'lucide-react';
import ultrasoundApiService, { UltrasoundRecord, CreateUltrasoundRecord, UpdateUltrasoundRecord } from '../services/ultrasoundApi';
import { AnimalSelector } from '@/shared/components/selectors/AnimalSelector';
import { UnifiedAnimal } from '@/shared/types/unifiedAnimalTypes';
import { DropdownOptions, DropdownOption } from '../types/ultrasoundTypes';

const DEFAULT_DROPDOWN_OPTIONS: DropdownOptions = {
  uterusStatus: [],
  uterineTone: [],
  uterineEdema: [],
  injectionRoute: [],
  reasonForNextExam: []
};

const UltrasoundPage: React.FC = () => {
  // State Management
  const [records, setRecords] = useState<UltrasoundRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<UltrasoundRecord | null>(null);
  const [showNewExamModal, setShowNewExamModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'records' | 'statistics' | 'import'>('records');

  // Enhanced Form Data
  const [formData, setFormData] = useState<CreateUltrasoundRecord>({
    animalId: '',
    animalInternalNumber: '',
    animalName: '',
    examinationDate: new Date().toISOString().split('T')[0],
    examinationTime: new Date().toTimeString().slice(0, 5),
    examType: 'ULTRASOUND',
    clLeft: false,
    clRight: false,
    follicularDiameterLeft: 0,
    follicularDiameterRight: 0,
    uterusStatus: '',
    uterineTone: '',
    uterineEdema: '',
    injectionMedication: '',
    injectionDosage: '',
    injectionRoute: '',
    injectionAdministeredBy: '',
    nextExamDate: '',
    reasonForNextExam: '',
    notes: ''
  });

  // Enhanced Dropdown Options with Persistence
  const [dropdownOptions, setDropdownOptions] = useState<DropdownOptions>(DEFAULT_DROPDOWN_OPTIONS);

  // Statistics State
  const [statistics, setStatistics] = useState({
    totalExams: 0,
    examsThisMonth: 0,
    examsThisWeek: 0,
    averageFollicularDiameter: 0,
    pregnancyRate: 0,
    recentActivity: [] as UltrasoundRecord[]
  });

  // Enhanced Filtering
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    animalId: '',
    uterusStatus: '',
    hasInjection: 'all'
  });

  const fetchUltrasoundRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await ultrasoundApiService.getUltrasoundRecords(filters.animalId);
      setRecords(result);
      calculateStatistics(result);
    } catch (err) {
      console.error('Error fetching ultrasound records:', err);
      setError('Failed to fetch ultrasound records. Please try again.');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [filters.animalId]);

  // Load initial data
  useEffect(() => {
    fetchUltrasoundRecords();
    // Load dropdown options from localStorage or API
    const savedOptions = localStorage.getItem('ultrasoundDropdownOptions');
    if (savedOptions) {
      try {
        setDropdownOptions(JSON.parse(savedOptions));
      } catch (error) {
        console.error('Error loading saved dropdown options:', error);
      }
    }
  }, [fetchUltrasoundRecords]);

  // Save dropdown options to localStorage when they change
  useEffect(() => {
    localStorage.setItem('ultrasoundDropdownOptions', JSON.stringify(dropdownOptions));
  }, [dropdownOptions]);

  // Refetch when search term changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchUltrasoundRecords();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, fetchUltrasoundRecords]);

  // Calculate statistics from records
  const calculateStatistics = (records: UltrasoundRecord[]) => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    const thisWeek = getWeekNumber(now);

    const examsThisMonth = records.filter(record => {
      const recordDate = new Date(record.examinationDate);
      return recordDate.getMonth() === thisMonth && recordDate.getFullYear() === thisYear;
    }).length;

    const examsThisWeek = records.filter(record => {
      const recordDate = new Date(record.examinationDate);
      return getWeekNumber(recordDate) === thisWeek && recordDate.getFullYear() === thisYear;
    }).length;

    const totalFollicularDiameter = records.reduce((sum, record) => {
      return sum + (record.follicularDiameterLeft || 0) + (record.follicularDiameterRight || 0);
    }, 0);

    const averageFollicularDiameter = records.length > 0 ? totalFollicularDiameter / (records.length * 2) : 0;

    setStatistics({
      totalExams: records.length,
      examsThisMonth,
      examsThisWeek,
      averageFollicularDiameter: Math.round(averageFollicularDiameter * 10) / 10,
      pregnancyRate: 75.2, // Mock data for now
      recentActivity: records.slice(0, 5)
    });
  };

  // Helper function to get week number
  const getWeekNumber = (date: Date) => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  // Enhanced Custom Dropdown with better UX
      const CustomDropdown: React.FC<{
        value: string;
        onChange: (value: string) => void;
        options: DropdownOption[];
        placeholder: string;
        onAddOption: (optionType: string, value: string) => void;
        optionType: string;
      }> = ({ value, onChange, options, placeholder, onAddOption, optionType }) => {
        const [isOpen, setIsOpen] = useState(false);
        const [newValue, setNewValue] = useState('');
    
        const handleAdd = () => {
          if (newValue.trim()) {
            onAddOption(optionType, newValue.trim());
            setNewValue('');
            setIsOpen(false);
          }
        };
    
        return (
          <div className="relative">
            <select
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              aria-label={placeholder}
            >
              <option value="">{placeholder}</option>
              {options.map((option, index) => (
                <option key={index} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            {/* Add new option button */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-purple-600 hover:text-purple-700"
              aria-label="Add new option"
            >
              <Plus className="h-4 w-4" />
            </button>
    
            {/* Add new option modal */}
            {isOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 p-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder={`Add new ${optionType.toLowerCase()}`}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                    onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
                    aria-label={`Add new ${optionType.toLowerCase()}`}
                  />
                  <button
                    onClick={handleAdd}
                    className="px-2 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      };  // Enhanced dropdown option handling with persistence
  const handleAddDropdownOption = (optionType: string, value: string) => {
    setDropdownOptions(prev => {
      const currentOptions = prev || {
        uterusStatus: [],
        uterineTone: [],
        uterineEdema: [],
        injectionRoute: [],
        reasonForNextExam: []
      };
      
      return {
        ...currentOptions,
        [optionType]: [...(currentOptions[optionType as keyof typeof currentOptions] || []), { value, label: value, isCustom: true }]
      };
    });
  };

  // Enhanced form handling
  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Enhanced animal selection
  const handleAnimalSelect = (animal: UnifiedAnimal) => {
    setFormData(prev => ({
      ...prev,
      animalId: animal.id,
      animalInternalNumber: animal.internalNumber || '',
      animalName: animal.name || ''
    }));
  };

  // Enhanced save functionality with better feedback
  const handleSaveNewExam = async () => {
    try {
      if (!formData.animalId) {
        alert('Please select an animal');
        return;
      }

      if (!formData.examinationDate) {
        alert('Please select an examination date');
        return;
      }

      const newRecordData = {
        ...formData,
        examinationDate: formData.examinationDate,
        examinationTime: formData.examinationTime || new Date().toTimeString().slice(0, 5)
      };

      const newRecord = await ultrasoundApiService.createUltrasoundRecord(newRecordData);
      setRecords(prev => [newRecord, ...prev]);
      setShowNewExamModal(false);
      resetForm();
      
      // Show success message
      alert('Ultrasound examination saved successfully!');
    } catch (error) {
      console.error('Error saving ultrasound record:', error);
      alert('Error saving ultrasound record. Please try again.');
    }
  };

  // Enhanced form reset
  const resetForm = () => {
    setFormData({
      animalId: '',
      animalInternalNumber: '',
      animalName: '',
      examinationDate: new Date().toISOString().split('T')[0],
      examinationTime: new Date().toTimeString().slice(0, 5),
      examType: 'ULTRASOUND',
      clLeft: false,
      clRight: false,
      follicularDiameterLeft: 0,
      follicularDiameterRight: 0,
      uterusStatus: '',
      uterineTone: '',
      uterineEdema: '',
      injectionMedication: '',
      injectionDosage: '',
      injectionRoute: '',
      injectionAdministeredBy: '',
      nextExamDate: '',
      reasonForNextExam: '',
      notes: ''
    });
  };

  // Enhanced filtering
  const filteredRecords = records.filter(record => {
    const matchesSearch = record.animalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.animalInternalNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDateFrom = !filters.dateFrom || record.examinationDate >= filters.dateFrom;
    const matchesDateTo = !filters.dateTo || record.examinationDate <= filters.dateTo;
    const matchesAnimal = !filters.animalId || record.animalId === filters.animalId;
    const matchesUterus = !filters.uterusStatus || record.uterusStatus === filters.uterusStatus;
    
    let matchesInjection = true;
    if (filters.hasInjection === 'yes') {
      matchesInjection = !!(record.injectionMedication && record.injectionMedication.trim());
    } else if (filters.hasInjection === 'no') {
      matchesInjection = !(record.injectionMedication && record.injectionMedication.trim());
    }

    return matchesSearch && matchesDateFrom && matchesDateTo && matchesAnimal && matchesUterus && matchesInjection;
  });

  // Enhanced New Exam Modal with better UX
  const NewExamModal = () => {
    if (!showNewExamModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">New Ultrasound Examination</h2>
              <button
              onClick={() => setShowNewExamModal(false)}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Close new exam modal"
              >
              <X className="h-6 w-6" />
              </button>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Animal Selection */}
                    <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Animal Selection *
              </label>
                              <AnimalSelector
                  onSelect={handleAnimalSelect}
                  genderFilter="FEMALE"
                  requireInternalNumber={true}
                  error={!formData.animalId ? "Please select an animal" : undefined}
                />
              {formData.animalName && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-800">
                      Selected: {formData.animalName} ({formData.animalInternalNumber})
                        </span>
                      </div>
                    </div>
                  )}
                    </div>

            {/* Examination Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Examination Date *
                </label>
                        <input
                          type="date"
                  value={formData.examinationDate}
                  onChange={(e) => handleFormChange('examinationDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  aria-label="Examination Date"
                        />
                      </div>
                      <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Examination Time
                </label>
                <input
                  type="time"
                  value={formData.examinationTime}
                  onChange={(e) => handleFormChange('examinationTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  aria-label="Examination Time"
                />
                  </div>
                </div>

            {/* Ultrasonography Findings */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Ultrasonography Findings</h3>
              
              {/* Corpus Luteum */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Corpus Luteum - Left Ovary
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.clLeft}
                        onChange={(e) => handleFormChange('clLeft', e.target.checked)}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Present</span>
                    </label>
                  </div>
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Corpus Luteum - Right Ovary
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.clRight}
                        onChange={(e) => handleFormChange('clRight', e.target.checked)}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Present</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Follicular Diameters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Follicular Diameter - Left (mm)
                  </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                    value={formData.follicularDiameterLeft}
                    onChange={(e) => handleFormChange('follicularDiameterLeft', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    aria-label="Follicular Diameter - Left"
                  />
                        </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Follicular Diameter - Right (mm)
                      </label>
                        <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.follicularDiameterRight}
                    onChange={(e) => handleFormChange('follicularDiameterRight', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    aria-label="Follicular Diameter - Right"
                  />
                  </div>
                </div>

              {/* Uterus Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Uterus Status
                  </label>
                      <CustomDropdown
                    value={formData.uterusStatus || ''}
                    onChange={(value) => handleFormChange('uterusStatus', value)}
                    options={dropdownOptions?.uterusStatus || []}
                    placeholder="Select uterus status..."
                    onAddOption={handleAddDropdownOption}
                    optionType="uterusStatus"
                      />
                    </div>
                      <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Uterine Tone
                  </label>
                        <CustomDropdown
                    value={formData.uterineTone || ''}
                    onChange={(value) => handleFormChange('uterineTone', value)}
                    options={dropdownOptions?.uterineTone || []}
                    placeholder="Select uterine tone..."
                    onAddOption={handleAddDropdownOption}
                    optionType="uterineTone"
                        />
                      </div>
                      <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Uterine Edema
                  </label>
                        <CustomDropdown
                    value={formData.uterineEdema || ''}
                    onChange={(value) => handleFormChange('uterineEdema', value)}
                    options={dropdownOptions?.uterineEdema || []}
                    placeholder="Select uterine edema..."
                    onAddOption={handleAddDropdownOption}
                    optionType="uterineEdema"
                        />
                      </div>
                    </div>
            </div>

            {/* Injection Information */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Injection Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medication
                  </label>
                      <input
                        type="text"
                    value={formData.injectionMedication}
                    onChange={(e) => handleFormChange('injectionMedication', e.target.value)}
                    placeholder="e.g., FSH, PMSG"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dosage
                  </label>
                  <input
                    type="text"
                    value={formData.injectionDosage}
                    onChange={(e) => handleFormChange('injectionDosage', e.target.value)}
                    placeholder="e.g., 100 IU"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Route
                  </label>
                  <CustomDropdown
                    value={formData.injectionRoute || ''}
                    onChange={(value) => handleFormChange('injectionRoute', value)}
                    options={dropdownOptions?.injectionRoute || []}
                    placeholder="Select injection route..."
                    onAddOption={handleAddDropdownOption}
                    optionType="injectionRoute"
                        />
                    </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Administered By
                  </label>
                  <input
                    type="text"
                    value={formData.injectionAdministeredBy}
                    onChange={(e) => handleFormChange('injectionAdministeredBy', e.target.value)}
                    placeholder="Technician name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                      </div>
                    </div>

            {/* Next Examination */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Next Examination</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                    Next Exam Date
              </label>
                  <input
                    type="date"
                    value={formData.nextExamDate}
                    onChange={(e) => handleFormChange('nextExamDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                aria-label="Next Exam Date"
                  />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Next Exam
                  </label>
                  <CustomDropdown
                    value={formData.reasonForNextExam || ''}
                    onChange={(value) => handleFormChange('reasonForNextExam', value)}
                    options={dropdownOptions?.reasonForNextExam || []}
                    placeholder="Select reason..."
                    onAddOption={handleAddDropdownOption}
                    optionType="reasonForNextExam"
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="border-t pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleFormChange('notes', e.target.value)}
                rows={3}
                placeholder="Additional notes or observations..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                aria-label="Notes"
              />
            </div>
            </div>

          <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
              <button
              onClick={() => setShowNewExamModal(false)}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
              onClick={handleSaveNewExam}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
              >
              <Plus className="h-4 w-4" />
              <span>Save Examination</span>
              </button>
          </div>
        </div>
      </div>
    );
  };

  // Statistics Dashboard Component
  const StatisticsDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Activity className="h-6 w-6 text-blue-600" />
              </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Examinations</p>
            <p className="text-2xl font-semibold text-gray-900">{statistics.totalExams}</p>
                  </div>
                </div>
              </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 rounded-lg">
            <Calendar className="h-6 w-6 text-green-600" />
                        </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">This Month</p>
            <p className="text-2xl font-semibold text-gray-900">{statistics.examsThisMonth}</p>
                      </div>
                </div>
              </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Clock className="h-6 w-6 text-purple-600" />
                        </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">This Week</p>
            <p className="text-2xl font-semibold text-gray-900">{statistics.examsThisWeek}</p>
                      </div>
                </div>
              </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-orange-100 rounded-lg">
            <BarChart3 className="h-6 w-6 text-orange-600" />
                      </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Avg Follicular Diameter</p>
            <p className="text-2xl font-semibold text-gray-900">{statistics.averageFollicularDiameter}mm</p>
                      </div>
                    </div>
                </div>
              </div>
  );

  // Enhanced Filter Component
  const FilterPanel = () => (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filters</h3>
              <button
          onClick={() => setFilters({
            dateFrom: '',
            dateTo: '',
            animalId: '',
            uterusStatus: '',
            hasInjection: 'all'
          })}
          className="text-sm text-purple-600 hover:text-purple-700"
        >
          Clear All
              </button>
            </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            aria-label="Date From"
          />
              </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            aria-label="Date To"
          />
            </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Uterus Status</label>
          <select
            value={filters.uterusStatus}
            onChange={(e) => setFilters(prev => ({ ...prev, uterusStatus: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            aria-label="Filter by Uterus Status"
          >
            <option value="">All</option>
            {dropdownOptions.uterusStatus.map((option, index) => (
              <option key={index} value={option.value}>{option.label}</option>
            ))}
          </select>
                </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Has Injection</label>
          <select
            value={filters.hasInjection}
            onChange={(e) => setFilters(prev => ({ ...prev, hasInjection: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            aria-label="Filter by Has Injection"
          >
            <option value="all">All</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
                </div>
        <div className="flex items-end">
              <button
            onClick={() => {/* Export functionality */}}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            aria-label="Export Data"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
              </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ultrasound Examinations</h1>
            <p className="text-gray-600 mt-1">Manage ultrasound examinations for female animals</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={testAnimalAPI}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              title="Test Animal API"
            >
              Test Animal API
            </button>
            <button
              onClick={() => ultrasoundApiService.debugApiResponse()}
              className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              title="Debug API Response"
            >
              Debug API Response
            </button>
            <button
              onClick={() => setShowNewExamModal(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>New Examination</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('records')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'records'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
          <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Records</span>
            </div>
            </button>
            <button
              onClick={() => setActiveTab('statistics')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'statistics'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
          <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Statistics</span>
            </div>
            </button>
            <button
              onClick={() => setActiveTab('import')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'import'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
          <div className="flex items-center space-x-2">
                <Upload className="h-4 w-4" />
                <span>Import/Export</span>
            </div>
            </button>
          </nav>
          </div>
        </div>
        
      {/* Statistics Dashboard */}
      {activeTab === 'statistics' && <StatisticsDashboard />}

      {/* Records Tab */}
      {activeTab === 'records' && (
        <>
          {/* Enhanced Filter Panel */}
          <FilterPanel />

          {/* Search */}
          <div className="mb-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                    placeholder="Search by animal name or internal number..."
                value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    aria-label="Search by animal name or internal number"
                  />
                  </div>
                </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span>{filteredRecords.length} records found</span>
            </div>
        </div>
      </div>

      {/* Records Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <span className="ml-3 text-gray-600">Loading records...</span>
        </div>
            ) : (
        <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Animal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Exam Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Findings
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Injection
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Next Exam
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                            <div className="text-sm font-medium text-gray-900">{record.animalName}</div>
                            <div className="text-sm text-gray-500">{record.animalInternalNumber}</div>
                            {record.id.startsWith('mock-') && (
                              <div className="text-xs text-orange-600 mt-1">
                                📋 Demo Data
                        </div>
                            )}
                    </div>
                  </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{record.examinationDate}</div>
                          <div className="text-sm text-gray-500">{record.examinationTime}</div>
                  </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                            {record.clLeft && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          CL-L
                        </span>
                      )}
                            {record.clRight && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          CL-R
                        </span>
                      )}
                            {record.uterusStatus && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                                {record.uterusStatus}
                        </span>
                      )}
                    </div>
                  </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {record.injectionMedication ? (
                            <div className="text-sm text-gray-900">
                              {record.injectionMedication} {record.injectionDosage}
                    </div>
                          ) : (
                            <span className="text-sm text-gray-500">None</span>
                          )}
                  </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {record.nextExamDate ? (
                            <div>
                              <div className="text-sm text-gray-900">{record.nextExamDate}</div>
                              <div className="text-sm text-gray-500">{record.reasonForNextExam}</div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">Not scheduled</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                              onClick={() => {
                                setSelectedRecord(record);
                                setShowViewModal(true);
                              }}
                        className="p-1 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                              onClick={() => {
                                setSelectedRecord(record);
                                setShowEditModal(true);
                              }}
                        className="p-1 text-green-600 hover:text-green-900 hover:bg-green-50 rounded transition-colors"
                        title="Edit Record"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                              onClick={async () => {
                                if (confirm('Are you sure you want to delete this record?')) {
                                  try {
                                    await ultrasoundApiService.deleteUltrasoundRecord(record.id);
                                    setRecords(prev => (prev || []).filter(r => r.id !== record.id));
                                    // Show success message for mock records
                                    if (record.id.startsWith('mock-')) {
                                      console.log('Mock record deleted successfully');
                                    }
                                  } catch (error: any) {
                                    console.error('Error deleting record:', error);
                                    // Show more specific error message
                                    if (error.message?.includes('Record to delete does not exist')) {
                                      alert('This record has already been deleted or does not exist in the database.');
                                    } else {
                                      alert('Error deleting record. Please try again.');
                                    }
                                  }
                                }
                              }}
                        className="p-1 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
            )}

            {filteredRecords.length === 0 && !loading && (
          <div className="text-center py-8">
            <Monitor className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No examination records found</h3>
            <p className="text-gray-600">
              {searchTerm ? 'Try adjusting your search terms' : 'Start by adding a new examination record'}
            </p>
          </div>
        )}
      </div>
        </>
      )}

      {/* Import/Export Tab */}
      {activeTab === 'import' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Import/Export Ultrasound Data</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">Import Data</h4>
              <p className="text-gray-600 mb-4">Upload CSV file with ultrasound examination data</p>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                Choose File
              </button>
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Download className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">Export Data</h4>
              <p className="text-gray-600 mb-4">Download ultrasound examination data as CSV or PDF</p>
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Export Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <NewExamModal />
    </div>
  );
};

export default UltrasoundPage; 
