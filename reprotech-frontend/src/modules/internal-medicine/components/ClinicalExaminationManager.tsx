import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit3, Trash2, Eye, Stethoscope, Heart, Thermometer, Activity, AlertCircle, CheckCircle, Clock, Calendar, FileText, Users, TrendingUp } from 'lucide-react';

interface ClinicalExamination {
  id: string;
  animalId: string;
  animalName: string;
  animalType: 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'PORCINE';
  examDate: Date;
  examType: 'ROUTINE' | 'FOLLOW_UP' | 'EMERGENCY' | 'PREVENTIVE' | 'DIAGNOSTIC';
  chiefComplaint: string;
  veterinarian: string;
  clinicalSigns: ClinicalSign[];
  physicalExam: PhysicalExamination;
  diagnosticTests: DiagnosticTest[];
  diagnosis: DiagnosisRecord[];
  treatment: TreatmentPlan;
  prognosis: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'GUARDED' | 'POOR' | 'GRAVE';
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FOLLOW_UP_NEEDED';
  nextVisitDate?: Date;
  notes?: string;
}

interface ClinicalSign {
  id: string;
  category: 'RESPIRATORY' | 'CARDIOVASCULAR' | 'GASTROINTESTINAL' | 'NEUROLOGICAL' | 'MUSCULOSKELETAL' | 'INTEGUMENTARY' | 'REPRODUCTIVE' | 'UROGENITAL' | 'OCULAR' | 'BEHAVIORAL';
  finding: string;
  severity: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
  duration: string;
  description: string;
  associatedFactors: string[];
}

interface PhysicalExamination {
  generalAppearance: {
    attitude: 'ALERT' | 'DEPRESSED' | 'EXCITED' | 'COMATOSE';
    bodyCondition: number; // 1-9 scale
    hydrationStatus: 'NORMAL' | 'MILD_DEHYDRATION' | 'MODERATE_DEHYDRATION' | 'SEVERE_DEHYDRATION';
    posture: 'NORMAL' | 'ABNORMAL';
    gait: 'NORMAL' | 'LAMENESS' | 'ATAXIA' | 'RECUMBENT';
  };
  vitalSigns: {
    temperature: number;
    heartRate: number;
    respiratoryRate: number;
    bloodPressure?: { systolic: number; diastolic: number };
    pulseQuality: 'STRONG' | 'NORMAL' | 'WEAK' | 'ABSENT';
    mucousMembranes: 'PINK' | 'PALE' | 'CYANOTIC' | 'ICTERIC' | 'INJECTED';
    capillaryRefillTime: number;
  };
  systemicExamination: {
    respiratory: SystemExamination;
    cardiovascular: SystemExamination;
    gastrointestinal: SystemExamination;
    neurological: SystemExamination;
    musculoskeletal: SystemExamination;
    integumentary: SystemExamination;
    lymphatic: SystemExamination;
  };
}

interface SystemExamination {
  findings: string[];
  abnormalities: string[];
  grade: 'NORMAL' | 'MILD' | 'MODERATE' | 'SEVERE';
  notes?: string;
}

interface DiagnosticTest {
  id: string;
  testType: 'BLOODWORK' | 'URINALYSIS' | 'IMAGING' | 'CULTURE' | 'BIOPSY' | 'SEROLOGY' | 'PARASITOLOGY' | 'TOXICOLOGY';
  testName: string;
  sampleType: string;
  collectionDate: Date;
  results: TestResult[];
  interpretation: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  cost: number;
  laboratory: string;
}

interface TestResult {
  parameter: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'NORMAL' | 'HIGH' | 'LOW' | 'CRITICAL';
  comment?: string;
}

interface DiagnosisRecord {
  id: string;
  condition: string;
  diagnosisType: 'PROVISIONAL' | 'DEFINITIVE' | 'DIFFERENTIAL';
  icd10Code?: string;
  confidence: number; // 0-100%
  supportingEvidence: string[];
  notes?: string;
}

interface TreatmentPlan {
  medications: Medication[];
  procedures: Procedure[];
  monitoring: MonitoringPlan[];
  restrictions: string[];
  followUpInstructions: string[];
  estimatedCost: number;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: 'ORAL' | 'INJECTION' | 'TOPICAL' | 'INHALATION' | 'IV' | 'IM' | 'SC';
  instructions: string;
  cost: number;
}

interface Procedure {
  id: string;
  name: string;
  description: string;
  scheduledDate: Date;
  estimatedDuration: number;
  cost: number;
  urgency: 'ROUTINE' | 'URGENT' | 'EMERGENCY';
}

interface MonitoringPlan {
  parameter: string;
  frequency: string;
  targetValue: string;
  alertThreshold: string;
  method: string;
}

interface ExaminationStats {
  totalExams: number;
  todayExams: number;
  emergencyExams: number;
  followUpNeeded: number;
  avgExamDuration: number;
  commonDiagnoses: { condition: string; count: number }[];
}

const ClinicalExaminationManager: React.FC = () => {
  const [examinations, setExaminations] = useState<ClinicalExamination[]>([]);
  const [filteredExaminations, setFilteredExaminations] = useState<ClinicalExamination[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterUrgency, setFilterUrgency] = useState<string>('ALL');
  const [selectedExam, setSelectedExam] = useState<ClinicalExamination | null>(null);
  const [showExamModal, setShowExamModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<ExaminationStats>({
    totalExams: 0,
    todayExams: 0,
    emergencyExams: 0,
    followUpNeeded: 0,
    avgExamDuration: 0,
    commonDiagnoses: [],
  });

  // Mock data for demonstration
  const mockExaminations: ClinicalExamination[] = [
    {
      id: '1',
      animalId: 'A001',
      animalName: 'Bella',
      animalType: 'BOVINE',
      examDate: new Date('2024-01-15'),
      examType: 'ROUTINE',
      chiefComplaint: 'Decreased appetite and lethargy',
      veterinarian: 'Dr. Smith',
      clinicalSigns: [
        {
          id: 'CS001',
          category: 'GASTROINTESTINAL',
          finding: 'Decreased appetite',
          severity: 'MODERATE',
          duration: '3 days',
          description: 'Owner reports 50% reduction in feed intake',
          associatedFactors: ['Weather change', 'Recent transport']
        },
        {
          id: 'CS002',
          category: 'BEHAVIORAL',
          finding: 'Lethargy',
          severity: 'MILD',
          duration: '2 days',
          description: 'Less active than usual, more time lying down',
          associatedFactors: ['Decreased appetite']
        }
      ],
      physicalExam: {
        generalAppearance: {
          attitude: 'DEPRESSED',
          bodyCondition: 6,
          hydrationStatus: 'MILD_DEHYDRATION',
          posture: 'NORMAL',
          gait: 'NORMAL'
        },
        vitalSigns: {
          temperature: 39.2,
          heartRate: 65,
          respiratoryRate: 20,
          pulseQuality: 'NORMAL',
          mucousMembranes: 'PINK',
          capillaryRefillTime: 2.5
        },
        systemicExamination: {
          respiratory: {
            findings: ['Clear lung sounds', 'No nasal discharge'],
            abnormalities: [],
            grade: 'NORMAL'
          },
          cardiovascular: {
            findings: ['Regular heart rhythm', 'No murmurs detected'],
            abnormalities: [],
            grade: 'NORMAL'
          },
          gastrointestinal: {
            findings: ['Rumen contractions present', 'Mild abdominal distension'],
            abnormalities: ['Reduced rumen motility'],
            grade: 'MILD'
          },
          neurological: {
            findings: ['Responsive to stimuli', 'Normal reflexes'],
            abnormalities: [],
            grade: 'NORMAL'
          },
          musculoskeletal: {
            findings: ['No lameness', 'Full range of motion'],
            abnormalities: [],
            grade: 'NORMAL'
          },
          integumentary: {
            findings: ['Normal skin elasticity', 'No lesions'],
            abnormalities: [],
            grade: 'NORMAL'
          },
          lymphatic: {
            findings: ['Normal lymph node size'],
            abnormalities: [],
            grade: 'NORMAL'
          }
        }
      },
      diagnosticTests: [
        {
          id: 'DT001',
          testType: 'BLOODWORK',
          testName: 'Complete Blood Count',
          sampleType: 'Whole blood',
          collectionDate: new Date('2024-01-15'),
          results: [
            {
              parameter: 'WBC',
              value: '8.5',
              unit: 'x10³/μL',
              referenceRange: '4.0-12.0',
              flag: 'NORMAL'
            },
            {
              parameter: 'RBC',
              value: '6.8',
              unit: 'x10⁶/μL',
              referenceRange: '5.0-8.0',
              flag: 'NORMAL'
            },
            {
              parameter: 'Hemoglobin',
              value: '11.2',
              unit: 'g/dL',
              referenceRange: '8.0-15.0',
              flag: 'NORMAL'
            }
          ],
          interpretation: 'Normal hematology parameters',
          status: 'COMPLETED',
          cost: 45.00,
          laboratory: 'VetPath Labs'
        }
      ],
      diagnosis: [
        {
          id: 'DX001',
          condition: 'Mild rumen dysfunction',
          diagnosisType: 'PROVISIONAL',
          confidence: 75,
          supportingEvidence: ['Reduced appetite', 'Decreased rumen motility', 'Mild dehydration'],
          notes: 'Likely stress-related, monitor for improvement'
        }
      ],
      treatment: {
        medications: [
          {
            id: 'MED001',
            name: 'Probiotics',
            dosage: '100g',
            frequency: 'Once daily',
            duration: '5 days',
            route: 'ORAL',
            instructions: 'Mix with feed',
            cost: 25.00
          }
        ],
        procedures: [],
        monitoring: [
          {
            parameter: 'Appetite',
            frequency: 'Daily',
            targetValue: 'Normal feed intake',
            alertThreshold: 'No improvement in 48 hours',
            method: 'Owner observation'
          },
          {
            parameter: 'Hydration',
            frequency: 'Daily',
            targetValue: 'Normal skin tent',
            alertThreshold: 'Worsening dehydration',
            method: 'Physical examination'
          }
        ],
        restrictions: ['Limit stress', 'Provide fresh water ad libitum'],
        followUpInstructions: ['Recheck in 3 days if no improvement', 'Contact if condition worsens'],
        estimatedCost: 25.00
      },
      prognosis: 'GOOD',
      status: 'COMPLETED',
      nextVisitDate: new Date('2024-01-18'),
      notes: 'Owner to monitor closely and report any changes'
    }
  ];

  useEffect(() => {
    loadExaminations();
    calculateStats();
  }, []);

  useEffect(() => {
    filterExaminations();
  }, [searchTerm, filterStatus, filterType, filterUrgency, examinations]);

  const loadExaminations = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setExaminations(mockExaminations);
    } catch (error) {
      console.error('Error loading examinations:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const today = new Date();
    const todayExams = mockExaminations.filter(exam => 
      exam.examDate.toDateString() === today.toDateString()
    ).length;
    
    const emergencyExams = mockExaminations.filter(exam => 
      exam.examType === 'EMERGENCY'
    ).length;
    
    const followUpNeeded = mockExaminations.filter(exam => 
      exam.status === 'FOLLOW_UP_NEEDED'
    ).length;

    // Calculate common diagnoses
    const diagnosisCount: { [key: string]: number } = {};
    mockExaminations.forEach(exam => {
      exam.diagnosis.forEach(diagnosis => {
        diagnosisCount[diagnosis.condition] = (diagnosisCount[diagnosis.condition] || 0) + 1;
      });
    });

    const commonDiagnoses = Object.entries(diagnosisCount)
      .map(([condition, count]) => ({ condition, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    setStats({
      totalExams: mockExaminations.length,
      todayExams,
      emergencyExams,
      followUpNeeded,
      avgExamDuration: 45, // minutes
      commonDiagnoses,
    });
  };

  const filterExaminations = () => {
    let filtered = examinations;

    if (searchTerm) {
      filtered = filtered.filter(exam =>
        exam.animalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.animalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.veterinarian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(exam => exam.status === filterStatus);
    }

    if (filterType !== 'ALL') {
      filtered = filtered.filter(exam => exam.examType === filterType);
    }

    setFilteredExaminations(filtered);
  };

  const handleAddExam = () => {
    setSelectedExam(null);
    setShowExamModal(true);
  };

  const handleEditExam = (exam: ClinicalExamination) => {
    setSelectedExam(exam);
    setShowExamModal(true);
  };

  const handleDeleteExam = (examId: string) => {
    if (window.confirm('Are you sure you want to delete this examination?')) {
      setExaminations(examinations.filter(exam => exam.id !== examId));
    }
  };

  const handleViewExam = (exam: ClinicalExamination) => {
    setSelectedExam(exam);
    // Open exam details view
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'FOLLOW_UP_NEEDED': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return <Calendar className="w-4 h-4" />;
      case 'IN_PROGRESS': return <Clock className="w-4 h-4" />;
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />;
      case 'CANCELLED': return <AlertCircle className="w-4 h-4" />;
      case 'FOLLOW_UP_NEEDED': return <Activity className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const getPrognosisColor = (prognosis: string) => {
    switch (prognosis) {
      case 'EXCELLENT': return 'text-green-600';
      case 'GOOD': return 'text-blue-600';
      case 'FAIR': return 'text-yellow-600';
      case 'GUARDED': return 'text-orange-600';
      case 'POOR': return 'text-red-600';
      case 'GRAVE': return 'text-red-800';
      default: return 'text-gray-600';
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
            <h1 className="text-2xl font-bold text-gray-900">Clinical Examination Management</h1>
            <p className="text-gray-600">Manage internal medicine examinations and treatments</p>
          </div>
          <button
            onClick={handleAddExam}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Examination
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Examinations"
          value={stats.totalExams}
          icon={<Stethoscope className="w-6 h-6" />}
          color="#3B82F6"
        />
        <StatCard
          title="Today's Exams"
          value={stats.todayExams}
          icon={<Calendar className="w-6 h-6" />}
          color="#10B981"
        />
        <StatCard
          title="Emergency Cases"
          value={stats.emergencyExams}
          icon={<AlertCircle className="w-6 h-6" />}
          color="#EF4444"
        />
        <StatCard
          title="Follow-up Needed"
          value={stats.followUpNeeded}
          icon={<Activity className="w-6 h-6" />}
          color="#F59E0B"
        />
        <StatCard
          title="Avg Duration"
          value={`${stats.avgExamDuration} min`}
          icon={<Clock className="w-6 h-6" />}
          color="#8B5CF6"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search examinations..."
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
              <option value="FOLLOW_UP_NEEDED">Follow-up Needed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Types</option>
              <option value="ROUTINE">Routine</option>
              <option value="FOLLOW_UP">Follow-up</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="PREVENTIVE">Preventive</option>
              <option value="DIAGNOSTIC">Diagnostic</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Species</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Species</option>
              <option value="BOVINE">Bovine</option>
              <option value="EQUINE">Equine</option>
              <option value="CAMEL">Camel</option>
              <option value="OVINE">Ovine</option>
              <option value="CAPRINE">Caprine</option>
              <option value="PORCINE">Porcine</option>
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

      {/* Examinations Table */}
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
                  Chief Complaint
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Veterinarian
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prognosis
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredExaminations.map((exam) => (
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
                    <div className="text-sm text-gray-900">{exam.examType}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">{exam.chiefComplaint}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{exam.veterinarian}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(exam.status)}`}>
                      {getStatusIcon(exam.status)}
                      <span className="ml-1">{exam.status.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${getPrognosisColor(exam.prognosis)}`}>
                      {exam.prognosis}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewExam(exam)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="View Examination"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditExam(exam)}
                        className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                        title="Edit Examination"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteExam(exam.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded"
                        title="Delete Examination"
                      >
                        <Trash2 className="w-4 h-4" />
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
            <Stethoscope className="w-5 h-5 text-blue-600" />
            <span>New Examination</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Heart className="w-5 h-5 text-red-600" />
            <span>Emergency Case</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <FileText className="w-5 h-5 text-green-600" />
            <span>Generate Report</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <span>View Analytics</span>
          </button>
        </div>
      </div>

      {/* Common Diagnoses */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Common Diagnoses</h3>
        <div className="space-y-3">
          {stats.commonDiagnoses.map((diagnosis, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">{diagnosis.condition}</p>
                <p className="text-sm text-gray-600">{diagnosis.count} cases</p>
              </div>
              <div className="text-right">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(diagnosis.count / stats.totalExams) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClinicalExaminationManager; 