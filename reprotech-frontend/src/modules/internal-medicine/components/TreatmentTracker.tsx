import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Check, X, AlertCircle, Pill, Syringe, Activity, TrendingUp, TrendingDown, Plus, Edit3, Eye } from 'lucide-react';

interface TreatmentRecord {
  id: string;
  animalId: string;
  animalName: string;
  animalType: string;
  examId: string;
  diagnosis: string;
  startDate: Date;
  endDate?: Date;
  veterinarian: string;
  medications: MedicationSchedule[];
  procedures: ProcedureSchedule[];
  monitoring: MonitoringRecord[];
  status: 'ACTIVE' | 'COMPLETED' | 'DISCONTINUED' | 'ON_HOLD';
  responseToTreatment: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'NO_RESPONSE';
  sideEffects: string[];
  notes?: string;
}

interface MedicationSchedule {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  route: 'ORAL' | 'INJECTION' | 'TOPICAL' | 'INHALATION' | 'IV' | 'IM' | 'SC';
  startDate: Date;
  endDate: Date;
  instructions: string;
  administrations: MedicationAdministration[];
  completed: boolean;
  cost: number;
}

interface MedicationAdministration {
  id: string;
  scheduledDateTime: Date;
  actualDateTime?: Date;
  dosageGiven: string;
  administeredBy: string;
  status: 'SCHEDULED' | 'ADMINISTERED' | 'MISSED' | 'DELAYED' | 'CANCELLED';
  notes?: string;
  sideEffectsObserved: string[];
}

interface ProcedureSchedule {
  id: string;
  procedureName: string;
  description: string;
  scheduledDate: Date;
  completedDate?: Date;
  performedBy: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
  results: string;
  complications: string[];
  cost: number;
}

interface MonitoringRecord {
  id: string;
  parameter: string;
  measurementType: 'VITAL_SIGNS' | 'CLINICAL_SIGNS' | 'LAB_VALUES' | 'BEHAVIOR' | 'APPETITE' | 'MOBILITY';
  targetValue: string;
  alertThreshold: string;
  measurements: ParameterMeasurement[];
  frequency: string;
  method: string;
}

interface ParameterMeasurement {
  id: string;
  dateTime: Date;
  value: string;
  unit: string;
  measuredBy: string;
  status: 'NORMAL' | 'ABNORMAL' | 'CRITICAL';
  notes?: string;
}

interface TreatmentStats {
  activeTreatments: number;
  completedTreatments: number;
  medicationCompliance: number;
  averageResponseTime: number;
  commonMedications: { medication: string; count: number }[];
  treatmentOutcomes: { outcome: string; count: number }[];
}

const TreatmentTracker: React.FC = () => {
  const [treatments, setTreatments] = useState<TreatmentRecord[]>([]);
  const [filteredTreatments, setFilteredTreatments] = useState<TreatmentRecord[]>([]);
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterResponse, setFilterResponse] = useState<string>('ALL');
  const [showDetails, setShowDetails] = useState(false);
  const [stats, setStats] = useState<TreatmentStats>({
    activeTreatments: 0,
    completedTreatments: 0,
    medicationCompliance: 0,
    averageResponseTime: 0,
    commonMedications: [],
    treatmentOutcomes: []
  });

  // Mock data for demonstration
  const mockTreatments: TreatmentRecord[] = [
    {
      id: 'T001',
      animalId: 'A001',
      animalName: 'Bella',
      animalType: 'BOVINE',
      examId: 'E001',
      diagnosis: 'Mild rumen dysfunction',
      startDate: new Date('2024-01-15'),
      veterinarian: 'Dr. Smith',
      medications: [
        {
          id: 'M001',
          medicationName: 'Probiotics',
          dosage: '100g',
          frequency: 'Once daily',
          route: 'ORAL',
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-01-20'),
          instructions: 'Mix with feed',
          administrations: [
            {
              id: 'A001',
              scheduledDateTime: new Date('2024-01-15T08:00:00'),
              actualDateTime: new Date('2024-01-15T08:15:00'),
              dosageGiven: '100g',
              administeredBy: 'John Doe',
              status: 'ADMINISTERED',
              notes: 'Mixed with morning feed',
              sideEffectsObserved: []
            },
            {
              id: 'A002',
              scheduledDateTime: new Date('2024-01-16T08:00:00'),
              actualDateTime: new Date('2024-01-16T08:00:00'),
              dosageGiven: '100g',
              administeredBy: 'John Doe',
              status: 'ADMINISTERED',
              sideEffectsObserved: []
            },
            {
              id: 'A003',
              scheduledDateTime: new Date('2024-01-17T08:00:00'),
              status: 'SCHEDULED',
              dosageGiven: '100g',
              administeredBy: '',
              sideEffectsObserved: []
            }
          ],
          completed: false,
          cost: 25.00
        }
      ],
      procedures: [],
      monitoring: [
        {
          id: 'MON001',
          parameter: 'Appetite',
          measurementType: 'BEHAVIOR',
          targetValue: 'Normal feed intake',
          alertThreshold: 'Less than 50% of normal',
          measurements: [
            {
              id: 'MEAS001',
              dateTime: new Date('2024-01-15T18:00:00'),
              value: '60%',
              unit: 'of normal',
              measuredBy: 'Farm Worker',
              status: 'ABNORMAL',
              notes: 'Slight improvement from morning'
            },
            {
              id: 'MEAS002',
              dateTime: new Date('2024-01-16T18:00:00'),
              value: '80%',
              unit: 'of normal',
              measuredBy: 'Farm Worker',
              status: 'NORMAL',
              notes: 'Good improvement'
            }
          ],
          frequency: 'Twice daily',
          method: 'Visual observation'
        }
      ],
      status: 'ACTIVE',
      responseToTreatment: 'GOOD',
      sideEffects: [],
      notes: 'Patient showing good response to treatment'
    }
  ];

  useEffect(() => {
    setTreatments(mockTreatments);
    calculateStats();
  }, []);

  useEffect(() => {
    filterTreatments();
  }, [searchTerm, filterStatus, filterResponse, treatments]);

  const calculateStats = () => {
    const activeTreatments = mockTreatments.filter(t => t.status === 'ACTIVE').length;
    const completedTreatments = mockTreatments.filter(t => t.status === 'COMPLETED').length;
    
    // Calculate medication compliance
    let totalAdministrations = 0;
    let completedAdministrations = 0;
    
    mockTreatments.forEach(treatment => {
      treatment.medications.forEach(medication => {
        totalAdministrations += medication.administrations.length;
        completedAdministrations += medication.administrations.filter(a => a.status === 'ADMINISTERED').length;
      });
    });
    
    const medicationCompliance = totalAdministrations > 0 ? (completedAdministrations / totalAdministrations) * 100 : 0;
    
    // Calculate common medications
    const medicationCount: { [key: string]: number } = {};
    mockTreatments.forEach(treatment => {
      treatment.medications.forEach(medication => {
        medicationCount[medication.medicationName] = (medicationCount[medication.medicationName] || 0) + 1;
      });
    });
    
    const commonMedications = Object.entries(medicationCount)
      .map(([medication, count]) => ({ medication, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    // Calculate treatment outcomes
    const outcomeCount: { [key: string]: number } = {};
    mockTreatments.forEach(treatment => {
      outcomeCount[treatment.responseToTreatment] = (outcomeCount[treatment.responseToTreatment] || 0) + 1;
    });
    
    const treatmentOutcomes = Object.entries(outcomeCount)
      .map(([outcome, count]) => ({ outcome, count }));
    
    setStats({
      activeTreatments,
      completedTreatments,
      medicationCompliance,
      averageResponseTime: 3.5, // days
      commonMedications,
      treatmentOutcomes
    });
  };

  const filterTreatments = () => {
    let filtered = treatments;

    if (searchTerm) {
      filtered = filtered.filter(treatment =>
        treatment.animalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        treatment.animalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        treatment.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(treatment => treatment.status === filterStatus);
    }

    if (filterResponse !== 'ALL') {
      filtered = filtered.filter(treatment => treatment.responseToTreatment === filterResponse);
    }

    setFilteredTreatments(filtered);
  };

  const handleAdministerMedication = (treatmentId: string, medicationId: string, administrationId: string) => {
    setTreatments(prevTreatments => 
      prevTreatments.map(treatment => 
        treatment.id === treatmentId 
          ? {
              ...treatment,
              medications: treatment.medications.map(medication =>
                medication.id === medicationId
                  ? {
                      ...medication,
                      administrations: medication.administrations.map(admin =>
                        admin.id === administrationId
                          ? {
                              ...admin,
                              status: 'ADMINISTERED' as const,
                              actualDateTime: new Date(),
                              administeredBy: 'Current User'
                            }
                          : admin
                      )
                    }
                  : medication
              )
            }
          : treatment
      )
    );
  };

  const handleMissedMedication = (treatmentId: string, medicationId: string, administrationId: string) => {
    setTreatments(prevTreatments => 
      prevTreatments.map(treatment => 
        treatment.id === treatmentId 
          ? {
              ...treatment,
              medications: treatment.medications.map(medication =>
                medication.id === medicationId
                  ? {
                      ...medication,
                      administrations: medication.administrations.map(admin =>
                        admin.id === administrationId
                          ? { ...admin, status: 'MISSED' as const }
                          : admin
                      )
                    }
                  : medication
              )
            }
          : treatment
      )
    );
  };

  const addMonitoringMeasurement = (treatmentId: string, monitoringId: string, value: string, unit: string) => {
    const newMeasurement: ParameterMeasurement = {
      id: `MEAS${Date.now()}`,
      dateTime: new Date(),
      value,
      unit,
      measuredBy: 'Current User',
      status: 'NORMAL',
      notes: ''
    };

    setTreatments(prevTreatments => 
      prevTreatments.map(treatment => 
        treatment.id === treatmentId 
          ? {
              ...treatment,
              monitoring: treatment.monitoring.map(monitor =>
                monitor.id === monitoringId
                  ? {
                      ...monitor,
                      measurements: [...monitor.measurements, newMeasurement]
                    }
                  : monitor
              )
            }
          : treatment
      )
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      case 'DISCONTINUED': return 'bg-red-100 text-red-800';
      case 'ON_HOLD': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getResponseColor = (response: string) => {
    switch (response) {
      case 'EXCELLENT': return 'text-green-600';
      case 'GOOD': return 'text-blue-600';
      case 'FAIR': return 'text-yellow-600';
      case 'POOR': return 'text-orange-600';
      case 'NO_RESPONSE': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getAdministrationStatusColor = (status: string) => {
    switch (status) {
      case 'ADMINISTERED': return 'bg-green-100 text-green-800';
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'MISSED': return 'bg-red-100 text-red-800';
      case 'DELAYED': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const TreatmentDetailsModal: React.FC<{ treatment: TreatmentRecord; onClose: () => void }> = ({ treatment, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Treatment Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Treatment Overview */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Treatment Overview</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Animal: {treatment.animalName} ({treatment.animalId})</p>
                  <p className="text-sm text-gray-600">Diagnosis: {treatment.diagnosis}</p>
                  <p className="text-sm text-gray-600">Start Date: {treatment.startDate.toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Veterinarian: {treatment.veterinarian}</p>
                  <p className="text-sm text-gray-600">Status: {treatment.status}</p>
                  <p className={`text-sm font-medium ${getResponseColor(treatment.responseToTreatment)}`}>
                    Response: {treatment.responseToTreatment}
                  </p>
                </div>
              </div>
            </div>

            {/* Medications */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Medications</h3>
              <div className="space-y-4">
                {treatment.medications.map((medication) => (
                  <div key={medication.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{medication.medicationName}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${medication.completed ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {medication.completed ? 'Completed' : 'Active'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-600">Dosage: {medication.dosage}</p>
                        <p className="text-sm text-gray-600">Frequency: {medication.frequency}</p>
                        <p className="text-sm text-gray-600">Route: {medication.route}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Start: {medication.startDate.toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">End: {medication.endDate.toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">Cost: ${medication.cost}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <h5 className="font-medium text-gray-900">Administration Schedule</h5>
                      {medication.administrations.map((admin) => (
                        <div key={admin.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">
                              {admin.scheduledDateTime.toLocaleString()}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs ${getAdministrationStatusColor(admin.status)}`}>
                              {admin.status}
                            </span>
                          </div>
                          {admin.status === 'SCHEDULED' && (
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleAdministerMedication(treatment.id, medication.id, admin.id)}
                                className="text-green-600 hover:text-green-800 p-1 rounded"
                                title="Mark as Administered"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleMissedMedication(treatment.id, medication.id, admin.id)}
                                className="text-red-600 hover:text-red-800 p-1 rounded"
                                title="Mark as Missed"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monitoring */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Monitoring Parameters</h3>
              <div className="space-y-4">
                {treatment.monitoring.map((monitor) => (
                  <div key={monitor.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{monitor.parameter}</h4>
                      <span className="text-sm text-gray-600">{monitor.frequency}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-600">Target: {monitor.targetValue}</p>
                        <p className="text-sm text-gray-600">Alert: {monitor.alertThreshold}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Method: {monitor.method}</p>
                        <p className="text-sm text-gray-600">Type: {monitor.measurementType}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <h5 className="font-medium text-gray-900">Recent Measurements</h5>
                      {monitor.measurements.slice(-5).map((measurement) => (
                        <div key={measurement.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">
                              {measurement.dateTime.toLocaleString()}
                            </span>
                            <span className="text-sm font-medium">
                              {measurement.value} {measurement.unit}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              measurement.status === 'NORMAL' ? 'bg-green-100 text-green-800' :
                              measurement.status === 'ABNORMAL' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {measurement.status}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500">by {measurement.measuredBy}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Treatment Tracker</h1>
            <p className="text-gray-600">Monitor treatment progress and medication compliance</p>
          </div>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Treatment
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Treatments"
          value={stats.activeTreatments}
          icon={<Activity className="w-6 h-6" />}
          color="#10B981"
        />
        <StatCard
          title="Completed"
          value={stats.completedTreatments}
          icon={<Check className="w-6 h-6" />}
          color="#3B82F6"
        />
        <StatCard
          title="Medication Compliance"
          value={`${stats.medicationCompliance.toFixed(1)}%`}
          icon={<Pill className="w-6 h-6" />}
          color="#8B5CF6"
        />
        <StatCard
          title="Avg Response Time"
          value={`${stats.averageResponseTime} days`}
          icon={<Clock className="w-6 h-6" />}
          color="#F59E0B"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search treatments..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="DISCONTINUED">Discontinued</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Response</label>
            <select
              value={filterResponse}
              onChange={(e) => setFilterResponse(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Responses</option>
              <option value="EXCELLENT">Excellent</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="POOR">Poor</option>
              <option value="NO_RESPONSE">No Response</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('ALL');
                setFilterResponse('ALL');
              }}
              className="w-full px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Treatments List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Animal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Diagnosis
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Response
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Veterinarian
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTreatments.map((treatment) => (
                <tr key={treatment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {treatment.animalName.charAt(0)}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{treatment.animalName}</div>
                        <div className="text-sm text-gray-500">{treatment.animalId} • {treatment.animalType}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">{treatment.diagnosis}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{treatment.startDate.toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(treatment.status)}`}>
                      {treatment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${getResponseColor(treatment.responseToTreatment)}`}>
                      {treatment.responseToTreatment}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{treatment.veterinarian}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedTreatment(treatment);
                          setShowDetails(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                        title="Edit Treatment"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-900 p-1 rounded"
                        title="Add Medication"
                      >
                        <Pill className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Treatment Details Modal */}
      {showDetails && selectedTreatment && (
        <TreatmentDetailsModal
          treatment={selectedTreatment}
          onClose={() => {
            setShowDetails(false);
            setSelectedTreatment(null);
          }}
        />
      )}
    </div>
  );
};

export default TreatmentTracker; 