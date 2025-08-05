// Mobile Fattening Interface Component
// Field-optimized interface for weight tracking and feeding management

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Weight, 
  TrendingUp, 
  Calendar, 
  QrCode, 
  Camera,
  Wifi, 
  WifiOff, 
  Battery, 
  Clock, 
  Plus, 
  Check,
  AlertTriangle,
  RefreshCw,
  Upload,
  Download,
  User,
  MapPin,
  Beef,
  Activity,
  Target,
  DollarSign,
  Zap,
  Eye,
  Edit
} from 'lucide-react';

interface WeightEntry {
  animalId: string;
  animalName: string;
  internalNumber: string;
  currentWeight: number;
  previousWeight: number;
  weightGain: number;
  measurementDate: string;
  technician: string;
  location: string;
  notes?: string;
  syncStatus: 'SYNCED' | 'PENDING' | 'FAILED';
}

interface FeedingTask {
  id: string;
  animalId: string;
  animalName: string;
  feedType: string;
  quantity: number;
  scheduledTime: string;
  location: string;
  status: 'PENDING' | 'COMPLETED' | 'OVERDUE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  technician: string;
  notes?: string;
}

interface MobileFatteningInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  fatteningAnimals: any[];
  onWeightUpdate: (animalId: string, weight: number, notes?: string) => void;
  onFeedingComplete: (taskId: string, notes?: string) => void;
}

const MobileFatteningInterface: React.FC<MobileFatteningInterfaceProps> = ({
  isOpen,
  onClose,
  fatteningAnimals,
  onWeightUpdate,
  onFeedingComplete
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'weight' | 'feeding' | 'analytics'>('overview');
  const [isOnline, setIsOnline] = useState(true);
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [selectedAnimal, setSelectedAnimal] = useState<string>('');
  const [newWeight, setNewWeight] = useState<string>('');
  const [weightNotes, setWeightNotes] = useState<string>('');
  const [showCamera, setShowCamera] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<WeightEntry[]>([]);
  const [feedingTasks, setFeedingTasks] = useState<FeedingTask[]>([]);

  // Mock data for demonstration
  useEffect(() => {
    const mockFeedingTasks: FeedingTask[] = [
      {
        id: 'task_1',
        animalId: 'animal_1',
        animalName: 'Bessie',
        feedType: 'High Energy Mix',
        quantity: 25,
        scheduledTime: '08:00',
        location: 'Yard A',
        status: 'PENDING',
        priority: 'HIGH',
        technician: 'John Doe',
        notes: 'Monitor intake carefully'
      },
      {
        id: 'task_2',
        animalId: 'animal_2',
        animalName: 'Thunder',
        feedType: 'Protein Supplement',
        quantity: 15,
        scheduledTime: '09:30',
        location: 'Yard B',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        technician: 'Jane Smith'
      },
      {
        id: 'task_3',
        animalId: 'animal_3',
        animalName: 'Daisy',
        feedType: 'Standard Feed',
        quantity: 30,
        scheduledTime: '10:00',
        location: 'Yard A',
        status: 'OVERDUE',
        priority: 'URGENT',
        technician: 'Mike Johnson'
      }
    ];
    setFeedingTasks(mockFeedingTasks);
  }, []);

  const handleWeightSubmit = () => {
    if (selectedAnimal && newWeight) {
      const weightValue = parseFloat(newWeight);
      if (weightValue > 0) {
        const weightEntry: WeightEntry = {
          animalId: selectedAnimal,
          animalName: fatteningAnimals.find(a => a.id === selectedAnimal)?.animalName || '',
          internalNumber: fatteningAnimals.find(a => a.id === selectedAnimal)?.internalNumber || '',
          currentWeight: weightValue,
          previousWeight: fatteningAnimals.find(a => a.id === selectedAnimal)?.currentWeight || 0,
          weightGain: weightValue - (fatteningAnimals.find(a => a.id === selectedAnimal)?.currentWeight || 0),
          measurementDate: new Date().toISOString(),
          technician: 'Mobile User',
          location: 'Field',
          notes: weightNotes,
          syncStatus: isOnline ? 'SYNCED' : 'PENDING'
        };

        if (isOnline) {
          onWeightUpdate(selectedAnimal, weightValue, weightNotes);
        } else {
          setOfflineQueue([...offlineQueue, weightEntry]);
        }

        setNewWeight('');
        setWeightNotes('');
        setSelectedAnimal('');
      }
    }
  };

  const handleFeedingTaskComplete = (taskId: string, notes?: string) => {
    setFeedingTasks(tasks => 
      tasks.map(task => 
        task.id === taskId 
          ? { ...task, status: 'COMPLETED' as const, notes }
          : task
      )
    );
    onFeedingComplete(taskId, notes);
  };

  const syncOfflineData = () => {
    offlineQueue.forEach(entry => {
      onWeightUpdate(entry.animalId, entry.currentWeight, entry.notes);
    });
    setOfflineQueue([]);
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'OVERDUE': return 'bg-red-100 text-red-800';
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

  const todaysTasks = feedingTasks.filter(task => task.status === 'PENDING' || task.status === 'OVERDUE');
  const completedTasks = feedingTasks.filter(task => task.status === 'COMPLETED');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-screen overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-yellow-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Weight className="h-6 w-6 text-orange-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Mobile Fattening Interface</h3>
                <p className="text-sm text-gray-600">Field operations for weight tracking and feeding management</p>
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
              { key: 'weight', label: 'Weight Entry', icon: Weight },
              { key: 'feeding', label: 'Feeding Tasks', icon: Calendar },
              { key: 'analytics', label: 'Quick Stats', icon: TrendingUp }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium ${
                  activeTab === tab.key
                    ? 'bg-white text-orange-700 shadow'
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-600 text-sm font-medium">Today's Tasks</p>
                      <p className="text-2xl font-bold text-green-800">{todaysTasks.length}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-green-600" />
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-600 text-sm font-medium">Completed</p>
                      <p className="text-2xl font-bold text-blue-800">{completedTasks.length}</p>
                    </div>
                    <Check className="h-8 w-8 text-blue-600" />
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
                    onClick={() => setActiveTab('weight')}
                    className="flex flex-col items-center space-y-2 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Weight className="h-6 w-6 text-blue-600" />
                    <span className="text-sm text-blue-800">Record Weight</span>
                  </button>

                  <button
                    onClick={() => setShowQRScanner(true)}
                    className="flex flex-col items-center space-y-2 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <QrCode className="h-6 w-6 text-green-600" />
                    <span className="text-sm text-green-800">Scan QR</span>
                  </button>

                  <button
                    onClick={() => setShowCamera(true)}
                    className="flex flex-col items-center space-y-2 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <Camera className="h-6 w-6 text-purple-600" />
                    <span className="text-sm text-purple-800">Take Photo</span>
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

              {/* Urgent Tasks */}
              {feedingTasks.filter(task => task.priority === 'URGENT' && task.status !== 'COMPLETED').length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    Urgent Tasks
                  </h4>
                  <div className="space-y-2">
                    {feedingTasks.filter(task => task.priority === 'URGENT' && task.status !== 'COMPLETED').map(task => (
                      <div key={task.id} className="flex items-center justify-between p-2 bg-white rounded border">
                        <div>
                          <p className="font-medium text-gray-900">{task.animalName}</p>
                          <p className="text-sm text-gray-600">{task.feedType} - {task.quantity}kg</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-red-600">{task.scheduledTime}</p>
                          <p className="text-xs text-gray-500">{task.location}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'weight' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Weight Entry</h4>
              
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Animal</label>
                    <select
                      value={selectedAnimal}
                      onChange={(e) => setSelectedAnimal(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">Choose an animal...</option>
                      {fatteningAnimals.map(animal => (
                        <option key={animal.id} value={animal.id}>
                          {animal.animalName} ({animal.internalNumber})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Weight (kg)</label>
                    <input
                      type="number"
                      value={newWeight}
                      onChange={(e) => setNewWeight(e.target.value)}
                      placeholder="Enter weight..."
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                    <textarea
                      value={weightNotes}
                      onChange={(e) => setWeightNotes(e.target.value)}
                      placeholder="Add any observations..."
                      rows={3}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <button
                    onClick={handleWeightSubmit}
                    disabled={!selectedAnimal || !newWeight}
                    className={`w-full py-3 px-4 rounded-lg font-medium ${
                      selectedAnimal && newWeight
                        ? 'bg-orange-600 text-white hover:bg-orange-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Weight className="h-5 w-5 inline mr-2" />
                    Record Weight
                  </button>
                </div>
              </div>

              {/* Previous Weight History */}
              {selectedAnimal && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Previous Weight History</h5>
                  <div className="text-sm text-gray-600">
                    <p>Current Weight: {fatteningAnimals.find(a => a.id === selectedAnimal)?.currentWeight || 0} kg</p>
                    <p>Daily Gain: {fatteningAnimals.find(a => a.id === selectedAnimal)?.dailyGain || 0} kg/day</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'feeding' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Feeding Tasks</h4>
              
              <div className="space-y-3">
                {feedingTasks.map(task => (
                  <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h5 className="font-medium text-gray-900">{task.animalName}</h5>
                          <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getTaskStatusColor(task.status)}`}>
                            {task.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{task.feedType} - {task.quantity}kg</p>
                        <p className="text-xs text-gray-500">
                          <MapPin className="h-3 w-3 inline mr-1" />
                          {task.location} • {task.scheduledTime} • {task.technician}
                        </p>
                        {task.notes && (
                          <p className="text-xs text-gray-500 mt-1 italic">"{task.notes}"</p>
                        )}
                      </div>
                      
                      {task.status === 'PENDING' && (
                        <button
                          onClick={() => handleFeedingTaskComplete(task.id)}
                          className="ml-4 px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Quick Analytics</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">Today's Progress</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tasks Completed</span>
                      <span className="text-sm font-medium text-green-600">{completedTasks.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tasks Pending</span>
                      <span className="text-sm font-medium text-orange-600">{todaysTasks.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Data Synced</span>
                      <span className="text-sm font-medium text-blue-600">{isOnline ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">Performance Metrics</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Avg Daily Gain</span>
                      <span className="text-sm font-medium text-green-600">1.4 kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Feed Efficiency</span>
                      <span className="text-sm font-medium text-blue-600">6.8:1</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Profit Margin</span>
                      <span className="text-sm font-medium text-purple-600">18.5%</span>
                    </div>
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

export default MobileFatteningInterface; 