import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit3, Trash2, Eye, Camera, Image, FileText, Calendar, Clock, AlertCircle, CheckCircle } from 'lucide-react';

// Types for ultrasound examination
interface UltrasoundExam {
  id: string;
  animalId: string;
  animalName: string;
  animalType: 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE';
  examDate: Date;
  examType: 'PREGNANCY_CHECK' | 'BREEDING_SOUNDNESS' | 'FOLLICULAR_MONITORING' | 'CORPUS_LUTEUM' | 'REPRODUCTIVE_TRACT';
  examiner: string;
  findings: UltrasoundFinding[];
  images: UltrasoundImage[];
  diagnosis: string;
  recommendations: string[];
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  nextExamDate?: Date;
  notes?: string;
}

interface UltrasoundFinding {
  id: string;
  structure: 'OVARIES' | 'UTERUS' | 'CERVIX' | 'FOLLICLES' | 'CORPUS_LUTEUM' | 'FETUS';
  location: 'LEFT' | 'RIGHT' | 'BILATERAL' | 'CERVICAL' | 'UTERINE_HORN' | 'BODY';
  measurement: {
    length: number;
    width: number;
    height: number;
    volume: number;
    unit: 'mm' | 'cm';
  };
  characteristics: string[];
  abnormalities: string[];
  notes?: string;
}

interface UltrasoundImage {
  id: string;
  filename: string;
  captureTime: Date;
  imageType: 'TRANSRECTAL' | 'TRANSABDOMINAL' | 'DOPPLER' | 'M_MODE';
  structure: string;
  measurements: ImageMeasurement[];
  annotations: ImageAnnotation[];
  quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  notes?: string;
}

interface ImageMeasurement {
  id: string;
  type: 'LENGTH' | 'WIDTH' | 'DIAMETER' | 'CIRCUMFERENCE' | 'AREA' | 'VOLUME';
  value: number;
  unit: string;
  coordinates: { x1: number; y1: number; x2: number; y2: number };
  label: string;
}

interface ImageAnnotation {
  id: string;
  type: 'ARROW' | 'CIRCLE' | 'RECTANGLE' | 'TEXT' | 'MARKER';
  position: { x: number; y: number };
  content: string;
  color: string;
}

interface ExamStats {
  totalExams: number;
  todayExams: number;
  pregnantAnimals: number;
  pregnancyRate: number;
  avgExamTime: number;
  pendingReports: number;
}

const UltrasoundExamManager: React.FC = () => {
  const [exams, setExams] = useState<UltrasoundExam[]>([]);
  const [filteredExams, setFilteredExams] = useState<UltrasoundExam[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [selectedExam, setSelectedExam] = useState<UltrasoundExam | null>(null);
  const [showExamModal, setShowExamModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<ExamStats>({
    totalExams: 0,
    todayExams: 0,
    pregnantAnimals: 0,
    pregnancyRate: 0,
    avgExamTime: 0,
    pendingReports: 0,
  });

  // Mock data for demonstration
  const mockExams: UltrasoundExam[] = [
    {
      id: '1',
      animalId: 'A001',
      animalName: 'Bella',
      animalType: 'BOVINE',
      examDate: new Date('2024-01-15'),
      examType: 'PREGNANCY_CHECK',
      examiner: 'Dr. Smith',
      findings: [
        {
          id: 'F001',
          structure: 'UTERUS',
          location: 'RIGHT',
          measurement: { length: 45, width: 30, height: 25, volume: 33.75, unit: 'mm' },
          characteristics: ['Fluid-filled', 'Echogenic fetus'],
          abnormalities: [],
          notes: 'Normal pregnancy at 45 days'
        }
      ],
      images: [
        {
          id: 'I001',
          filename: 'exam_001_uterus.jpg',
          captureTime: new Date('2024-01-15T10:30:00'),
          imageType: 'TRANSRECTAL',
          structure: 'UTERUS',
          measurements: [
            {
              id: 'M001',
              type: 'LENGTH',
              value: 45,
              unit: 'mm',
              coordinates: { x1: 100, y1: 150, x2: 200, y2: 150 },
              label: 'Crown-rump length'
            }
          ],
          annotations: [
            {
              id: 'A001',
              type: 'ARROW',
              position: { x: 150, y: 100 },
              content: 'Fetus',
              color: '#FF0000'
            }
          ],
          quality: 'EXCELLENT'
        }
      ],
      diagnosis: 'Pregnant - 45 days gestation',
      recommendations: ['Recheck in 60 days', 'Nutritional support'],
      status: 'COMPLETED',
      nextExamDate: new Date('2024-03-15'),
      notes: 'Routine pregnancy check - normal findings'
    },
    // Add more mock exams...
  ];

  useEffect(() => {
    loadExams();
    calculateStats();
  }, []);

  useEffect(() => {
    filterExams();
  }, [searchTerm, filterStatus, filterType, exams]);

  const loadExams = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setExams(mockExams);
    } catch (error) {
      console.error('Error loading exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const today = new Date();
    const todayExams = mockExams.filter(exam => 
      exam.examDate.toDateString() === today.toDateString()
    ).length;
    
    const pregnantAnimals = mockExams.filter(exam => 
      exam.diagnosis.toLowerCase().includes('pregnant')
    ).length;
    
    const pregnancyRate = mockExams.length > 0 ? (pregnantAnimals / mockExams.length) * 100 : 0;
    
    setStats({
      totalExams: mockExams.length,
      todayExams,
      pregnantAnimals,
      pregnancyRate,
      avgExamTime: 25, // minutes
      pendingReports: mockExams.filter(exam => exam.status === 'IN_PROGRESS').length,
    });
  };

  const filterExams = () => {
    let filtered = exams;

    if (searchTerm) {
      filtered = filtered.filter(exam =>
        exam.animalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.animalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.examiner.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(exam => exam.status === filterStatus);
    }

    if (filterType !== 'ALL') {
      filtered = filtered.filter(exam => exam.examType === filterType);
    }

    setFilteredExams(filtered);
  };

  const handleAddExam = () => {
    setSelectedExam(null);
    setShowExamModal(true);
  };

  const handleEditExam = (exam: UltrasoundExam) => {
    setSelectedExam(exam);
    setShowExamModal(true);
  };

  const handleDeleteExam = (examId: string) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      setExams(exams.filter(exam => exam.id !== examId));
    }
  };

  const handleViewExam = (exam: UltrasoundExam) => {
    setSelectedExam(exam);
    // Open exam details view
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return <Calendar className="w-4 h-4" />;
      case 'IN_PROGRESS': return <Clock className="w-4 h-4" />;
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />;
      case 'CANCELLED': return <AlertCircle className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const StatCard: React.FC<{ title: string; value: string | number; subtitle?: string; icon: React.ReactNode; color: string }> = ({ 
    title, value, subtitle, icon, color 
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className="p-3 rounded-full" style={{ backgroundColor: color + '20' }}>
          {icon}
        </div>
      </div>
    </div>
  );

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
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ultrasound Exam Management</h1>
            <p className="text-gray-600">Manage reproductive ultrasound examinations</p>
          </div>
          <button
            onClick={handleAddExam}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Exam
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Exams"
          value={stats.totalExams}
          icon={<FileText className="w-6 h-6" />}
          color="#3B82F6"
        />
        <StatCard
          title="Today's Exams"
          value={stats.todayExams}
          icon={<Calendar className="w-6 h-6" />}
          color="#10B981"
        />
        <StatCard
          title="Pregnant Animals"
          value={stats.pregnantAnimals}
          icon={<CheckCircle className="w-6 h-6" />}
          color="#8B5CF6"
        />
        <StatCard
          title="Pregnancy Rate"
          value={`${stats.pregnancyRate.toFixed(1)}%`}
          icon={<Eye className="w-6 h-6" />}
          color="#F59E0B"
        />
        <StatCard
          title="Avg Exam Time"
          value={`${stats.avgExamTime} min`}
          icon={<Clock className="w-6 h-6" />}
          color="#EF4444"
        />
        <StatCard
          title="Pending Reports"
          value={stats.pendingReports}
          icon={<AlertCircle className="w-6 h-6" />}
          color="#6B7280"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by animal name, ID, or examiner"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Exam Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Types</option>
              <option value="PREGNANCY_CHECK">Pregnancy Check</option>
              <option value="BREEDING_SOUNDNESS">Breeding Soundness</option>
              <option value="FOLLICULAR_MONITORING">Follicular Monitoring</option>
              <option value="CORPUS_LUTEUM">Corpus Luteum</option>
              <option value="REPRODUCTIVE_TRACT">Reproductive Tract</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('ALL');
                setFilterType('ALL');
              }}
              className="w-full px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Exams Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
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
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Examiner
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Diagnosis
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
              {filteredExams.map((exam) => (
                <tr key={exam.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {exam.animalName.charAt(0)}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{exam.animalName}</div>
                        <div className="text-sm text-gray-500">{exam.animalId} • {exam.animalType}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{exam.examDate.toLocaleDateString()}</div>
                    <div className="text-sm text-gray-500">{exam.examDate.toLocaleTimeString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{exam.examType.replace('_', ' ')}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{exam.examiner}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(exam.status)}`}>
                      {getStatusIcon(exam.status)}
                      <span className="ml-1">{exam.status.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{exam.diagnosis}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {exam.nextExamDate ? exam.nextExamDate.toLocaleDateString() : 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewExam(exam)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="View Exam"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditExam(exam)}
                        className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                        title="Edit Exam"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteExam(exam.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded"
                        title="Delete Exam"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-900 p-1 rounded"
                        title="View Images"
                      >
                        <Image className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Calendar className="w-5 h-5 text-blue-600" />
            <span>Schedule Exam</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Camera className="w-5 h-5 text-green-600" />
            <span>Image Capture</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <FileText className="w-5 h-5 text-purple-600" />
            <span>Generate Report</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Image className="w-5 h-5 text-orange-600" />
            <span>Image Analysis</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UltrasoundExamManager; 