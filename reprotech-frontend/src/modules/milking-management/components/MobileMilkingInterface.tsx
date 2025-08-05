// Mobile Milking Interface Component
// Field-optimized interface for milk recording and quality control

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Milk, 
  Droplets, 
  Clock, 
  QrCode, 
  Camera,
  Wifi, 
  WifiOff, 
  Battery, 
  Thermometer,
  Plus, 
  Check,
  AlertTriangle,
  RefreshCw,
  Upload,
  Download,
  User,
  MapPin,
  Beaker,
  Activity,
  Target,
  Award,
  TrendingUp,
  Eye,
  Edit,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface MilkRecord {
  animalId: string;
  animalName: string;
  internalNumber: string;
  sessionDate: string;
  sessionTime: string;
  milkVolume: number;
  milkingDuration: number;
  temperature: number;
  ph: number;
  somaticCellCount: number;
  bacterialCount: number;
  qualityGrade: string;
  technician: string;
  location: string;
  notes?: string;
  syncStatus: 'SYNCED' | 'PENDING' | 'FAILED';
}

interface MilkingSession {
  id: string;
  animalId: string;
  animalName: string;
  scheduledTime: string;
  location: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  technician: string;
  expectedYield: number;
  actualYield?: number;
  notes?: string;
}

interface QualityTest {
  id: string;
  animalId: string;
  testType: 'SOMATIC_CELL' | 'BACTERIAL' | 'TEMPERATURE' | 'PH' | 'PROTEIN' | 'FAT';
  result: number;
  status: 'PASS' | 'FAIL' | 'PENDING';
  testDate: string;
  technician: string;
}

interface MobileMilkingInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  milkingAnimals: any[];
  onMilkRecord: (record: MilkRecord) => void;
  onSessionComplete: (sessionId: string, data: any) => void;
}

const MobileMilkingInterface: React.FC<MobileMilkingInterfaceProps> = ({
  isOpen,
  onClose,
  milkingAnimals,
  onMilkRecord,
  onSessionComplete
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'recording' | 'sessions' | 'quality'>('overview');
  const [isOnline, setIsOnline] = useState(true);
  const [batteryLevel, setBatteryLevel] = useState(78);
  const [selectedAnimal, setSelectedAnimal] = useState<string>('');
  const [milkVolume, setMilkVolume] = useState<string>('');
  const [temperature, setTemperature] = useState<string>('');
  const [ph, setPh] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [showCamera, setShowCamera] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<MilkRecord[]>([]);
  const [milkingSessions, setMilkingSessions] = useState<MilkingSession[]>([]);
  const [qualityTests, setQualityTests] = useState<QualityTest[]>([]);

  // Mock data for demonstration
  useEffect(() => {
    const mockMilkingSessions: MilkingSession[] = [
      {
        id: 'session_1',
        animalId: 'animal_1',
        animalName: 'Bella',
        scheduledTime: '05:00',
        location: 'Parlor A',
        status: 'PENDING',
        priority: 'HIGH',
        technician: 'Sarah Johnson',
        expectedYield: 28
      },
      {
        id: 'session_2',
        animalId: 'animal_2',
        animalName: 'Luna',
        scheduledTime: '05:15',
        location: 'Parlor A',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        technician: 'Mike Davis',
        expectedYield: 24,
        actualYield: 26
      },
      {
        id: 'session_3',
        animalId: 'animal_3',
        animalName: 'Rosie',
        scheduledTime: '05:30',
        location: 'Parlor B',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        technician: 'Tom Wilson',
        expectedYield: 32
      }
    ];

    const mockQualityTests: QualityTest[] = [
      {
        id: 'test_1',
        animalId: 'animal_1',
        testType: 'SOMATIC_CELL',
        result: 150000,
        status: 'PASS',
        testDate: new Date().toISOString(),
        technician: 'Lab Tech'
      },
      {
        id: 'test_2',
        animalId: 'animal_2',
        testType: 'BACTERIAL',
        result: 8000,
        status: 'PASS',
        testDate: new Date().toISOString(),
        technician: 'Lab Tech'
      },
      {
        id: 'test_3',
        animalId: 'animal_3',
        testType: 'TEMPERATURE',
        result: 38.5,
        status: 'FAIL',
        testDate: new Date().toISOString(),
        technician: 'Field Tech'
      }
    ];

    setMilkingSessions(mockMilkingSessions);
    setQualityTests(mockQualityTests);
  }, []);

  const handleMilkSubmit = () => {
    if (selectedAnimal && milkVolume && temperature && ph) {
      const milkRecord: MilkRecord = {
        animalId: selectedAnimal,
        animalName: milkingAnimals.find(a => a.id === selectedAnimal)?.animalName || '',
        internalNumber: milkingAnimals.find(a => a.id === selectedAnimal)?.internalNumber || '',
        sessionDate: new Date().toISOString().split('T')[0],
        sessionTime: new Date().toLocaleTimeString(),
        milkVolume: parseFloat(milkVolume),
        milkingDuration: 8, // Mock duration
        temperature: parseFloat(temperature),
        ph: parseFloat(ph),
        somaticCellCount: 120000, // Mock value
        bacterialCount: 5000, // Mock value
        qualityGrade: 'A',
        technician: 'Mobile User',
        location: 'Field',
        notes,
        syncStatus: isOnline ? 'SYNCED' : 'PENDING'
      };

      if (isOnline) {
        onMilkRecord(milkRecord);
      } else {
        setOfflineQueue([...offlineQueue, milkRecord]);
      }

      setMilkVolume('');
      setTemperature('');
      setPh('');
      setNotes('');
      setSelectedAnimal('');
    }
  };

  const handleSessionComplete = (sessionId: string, actualYield: number, notes?: string) => {
    setMilkingSessions(sessions => 
      sessions.map(session => 
        session.id === sessionId 
          ? { ...session, status: 'COMPLETED' as const, actualYield, notes }
          : session
      )
    );
    onSessionComplete(sessionId, { actualYield, notes });
  };

  const syncOfflineData = () => {
    offlineQueue.forEach(record => {
      onMilkRecord(record);
    });
    setOfflineQueue([]);
  };

  const getSessionStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
      case 'SKIPPED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-500 text-white';
      case 'HIGH': return 'bg-orange-500 text-white';
      case 'MEDIUM': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getQualityStatusColor = (status: string) => {
    switch (status) {
      case 'PASS': return 'text-green-600';
      case 'FAIL': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getQualityGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'bg-green-100 text-green-800';
      case 'B': return 'bg-yellow-100 text-yellow-800';
      case 'C': return 'bg-orange-100 text-orange-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const todaysSessions = milkingSessions.filter(session => session.status === 'PENDING' || session.status === 'IN_PROGRESS');
  const completedSessions = milkingSessions.filter(session => session.status === 'COMPLETED');
  const failedTests = qualityTests.filter(test => test.status === 'FAIL');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-screen overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Milk className="h-6 w-6 text-blue-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Mobile Milking Interface</h3>
                <p className="text-sm text-gray-600">Field operations for milk recording and quality control</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-sm">
                <Battery className={`h-4 w-4 ${batteryLevel > 20 ? 'text-green-600' : 'text-red-600'}`} />
                <span className="text-gray-600">{batteryLevel}%</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                {isOnline ? (
                  <div className="flex items-center text-green-600">
                    <Wifi className="h-4 w-4 mr-1" />
                    <span>Online</span>
                  </div>
                ) : (
                  <div className="flex items-center text-red-600">
                    <WifiOff className="h-4 w-4 mr-1" />
                    <span>Offline</span>
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <span className="text-lg">×</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 mt-4">
            {[
              { key: 'overview', label: 'Overview', icon: Activity },
              { key: 'recording', label: 'Milk Recording', icon: Droplets },
              { key: 'sessions', label: 'Sessions', icon: Clock },
              { key: 'quality', label: 'Quality Tests', icon: Beaker }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium ${
                  activeTab === tab.key
                    ? 'bg-white text-blue-700 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-600 text-sm font-medium">Today's Sessions</p>
                      <p className="text-2xl font-bold text-blue-800">{todaysSessions.length}</p>
                    </div>
                    <Clock className="h-8 w-8 text-blue-600" />
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-600 text-sm font-medium">Completed</p>
                      <p className="text-2xl font-bold text-green-800">{completedSessions.length}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </div>

                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-red-600 text-sm font-medium">Failed Tests</p>
                      <p className="text-2xl font-bold text-red-800">{failedTests.length}</p>
                    </div>
                    <XCircle className="h-8 w-8 text-red-600" />
                  </div>
                </div>

                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-600 text-sm font-medium">Pending Sync</p>
                      <p className="text-2xl font-bold text-orange-800">{offlineQueue.length}</p>
                    </div>
                    <Upload className="h-8 w-8 text-orange-600" />
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    onClick={() => setActiveTab('recording')}
                    className="flex flex-col items-center space-y-2 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Droplets className="h-6 w-6 text-blue-600" />
                    <span className="text-sm text-blue-800">Record Milk</span>
                  </button>

                  <button
                    onClick={() => setShowQRScanner(true)}
                    className="flex flex-col items-center space-y-2 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <QrCode className="h-6 w-6 text-green-600" />
                    <span className="text-sm text-green-800">Scan QR</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('quality')}
                    className="flex flex-col items-center space-y-2 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <Beaker className="h-6 w-6 text-purple-600" />
                    <span className="text-sm text-purple-800">Quality Test</span>
                  </button>

                  <button
                    onClick={syncOfflineData}
                    disabled={!isOnline || offlineQueue.length === 0}
                    className={`flex flex-col items-center space-y-2 p-4 rounded-lg transition-colors ${
                      isOnline && offlineQueue.length > 0
                        ? 'bg-orange-50 hover:bg-orange-100'
                        : 'bg-gray-50 cursor-not-allowed'
                    }`}
                  >
                    <RefreshCw className={`h-6 w-6 ${isOnline && offlineQueue.length > 0 ? 'text-orange-600' : 'text-gray-400'}`} />
                    <span className={`text-sm ${isOnline && offlineQueue.length > 0 ? 'text-orange-800' : 'text-gray-400'}`}>Sync Data</span>
                  </button>
                </div>
              </div>

              {/* Quality Alerts */}
              {failedTests.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    Quality Alerts
                  </h4>
                  <div className="space-y-2">
                    {failedTests.map(test => (
                      <div key={test.id} className="flex items-center justify-between p-2 bg-white rounded border">
                        <div>
                          <p className="font-medium text-gray-900">{test.testType.replace('_', ' ')}</p>
                          <p className="text-sm text-gray-600">Result: {test.result}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-medium ${getQualityStatusColor(test.status)}`}>{test.status}</p>
                          <p className="text-xs text-gray-500">{test.technician}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'recording' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Milk Recording</h4>
              
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Animal</label>
                    <select
                      value={selectedAnimal}
                      onChange={(e) => setSelectedAnimal(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Choose an animal...</option>
                      {milkingAnimals.map(animal => (
                        <option key={animal.id} value={animal.id}>
                          {animal.animalName} ({animal.internalNumber})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Milk Volume (L)</label>
                      <input
                        type="number"
                        value={milkVolume}
                        onChange={(e) => setMilkVolume(e.target.value)}
                        placeholder="Enter volume..."
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Temperature (°C)</label>
                      <input
                        type="number"
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                        placeholder="Enter temperature..."
                        step="0.1"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">pH Level</label>
                    <input
                      type="number"
                      value={ph}
                      onChange={(e) => setPh(e.target.value)}
                      placeholder="Enter pH..."
                      step="0.1"
                      min="0"
                      max="14"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any observations..."
                      rows={3}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    onClick={handleMilkSubmit}
                    disabled={!selectedAnimal || !milkVolume || !temperature || !ph}
                    className={`w-full py-3 px-4 rounded-lg font-medium ${
                      selectedAnimal && milkVolume && temperature && ph
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Droplets className="h-5 w-5 inline mr-2" />
                    Record Milk Data
                  </button>
                </div>
              </div>

              {/* Animal Performance Summary */}
              {selectedAnimal && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Performance Summary</h5>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <p>Daily Average: {milkingAnimals.find(a => a.id === selectedAnimal)?.dailyMilkYield || 0} L</p>
                      <p>Weekly Average: {milkingAnimals.find(a => a.id === selectedAnimal)?.weeklyAverage || 0} L</p>
                    </div>
                    <div>
                      <p>Lactation Total: {milkingAnimals.find(a => a.id === selectedAnimal)?.lactationTotal || 0} L</p>
                      <p>Quality Grade: {milkingAnimals.find(a => a.id === selectedAnimal)?.milkQuality?.grade || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'sessions' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Milking Sessions</h4>
              
              <div className="space-y-3">
                {milkingSessions.map(session => (
                  <div key={session.id} className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h5 className="font-medium text-gray-900">{session.animalName}</h5>
                          <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(session.priority)}`}>
                            {session.priority}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getSessionStatusColor(session.status)}`}>
                            {session.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          Expected: {session.expectedYield}L
                          {session.actualYield && ` • Actual: ${session.actualYield}L`}
                        </p>
                        <p className="text-xs text-gray-500">
                          <MapPin className="h-3 w-3 inline mr-1" />
                          {session.location} • {session.scheduledTime} • {session.technician}
                        </p>
                        {session.notes && (
                          <p className="text-xs text-gray-500 mt-1 italic">"{session.notes}"</p>
                        )}
                      </div>
                      
                      {session.status === 'PENDING' && (
                        <div className="ml-4 flex space-x-2">
                          <button
                            onClick={() => {
                              setMilkingSessions(sessions => 
                                sessions.map(s => 
                                  s.id === session.id 
                                    ? { ...s, status: 'IN_PROGRESS' as const }
                                    : s
                                )
                              );
                            }}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                          >
                            Start
                          </button>
                        </div>
                      )}

                      {session.status === 'IN_PROGRESS' && (
                        <div className="ml-4">
                          <button
                            onClick={() => handleSessionComplete(session.id, session.expectedYield)}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                          >
                            Complete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'quality' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Quality Control Tests</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">Recent Test Results</h5>
                  <div className="space-y-2">
                    {qualityTests.map(test => (
                      <div key={test.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{test.testType.replace('_', ' ')}</p>
                          <p className="text-xs text-gray-600">Result: {test.result}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-medium ${getQualityStatusColor(test.status)}`}>{test.status}</p>
                          <p className="text-xs text-gray-500">{test.technician}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">Quality Standards</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Somatic Cell Count</span>
                      <span className="font-medium">&lt; 400,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bacterial Count</span>
                      <span className="font-medium">&lt; 10,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temperature</span>
                      <span className="font-medium">35-39°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">pH Level</span>
                      <span className="font-medium">6.6-6.8</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Protein Content</span>
                      <span className="font-medium">{'>'} 3.2%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fat Content</span>
                      <span className="font-medium">{'>'} 3.5%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h5 className="font-medium text-blue-900 mb-2">Quality Performance</h5>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-green-600">92%</p>
                    <p className="text-sm text-gray-600">Grade A</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">6%</p>
                    <p className="text-sm text-gray-600">Grade B</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-600">2%</p>
                    <p className="text-sm text-gray-600">Grade C</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileMilkingInterface; 