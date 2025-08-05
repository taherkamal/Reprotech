// ThawingWorkflowManager.tsx - Comprehensive Thawing & Usage Management
// Phase 4: Thawing & Usage Management

import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Thermometer,
  Clock,
  Users,
  TestTube,
  Activity,
  CheckCircle2,
  AlertCircle,
  User,
  Calendar,
  FileText,
  Search,
  Filter,
  Plus,
  Play,
  Pause,
  Square,
  RotateCcw,
  Download,
  Eye,
  Edit3,
  Trash2,
  Timer,
  Target,
  TrendingUp,
  AlertTriangle,
  Package
} from 'lucide-react';

import {
  ThawingSession,
  ThawedUnit,
  RecipientAssignment,
  ThawingQualityAssessment,
  ThawingOutcome,
  FreezingUnit,
  ThawingFormData
} from '../types/biobankTypes';

import { biobankIntegrationService } from '../../inventory/services/biobankIntegrationService';

interface ThawingWorkflowManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSessionCreated?: (session: ThawingSession) => void;
  editingSession?: ThawingSession | null;
}

export const ThawingWorkflowManager: React.FC<ThawingWorkflowManagerProps> = ({
  isOpen,
  onClose,
  onSessionCreated,
  editingSession
}) => {
  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState<'sessions' | 'workflow' | 'tracking' | 'analytics'>('sessions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Session management
  const [sessions, setSessions] = useState<ThawingSession[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [currentSession, setCurrentSession] = useState<ThawingSession | null>(null);
  const [sessionStatus, setSessionStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');

  // Workflow state
  const [selectedUnits, setSelectedUnits] = useState<FreezingUnit[]>([]);
  const [thawingProtocols, setThawingProtocols] = useState<any[]>([]);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [qualityAssessment, setQualityAssessment] = useState<ThawingQualityAssessment | null>(null);
  
  // Form data
  const [formData, setFormData] = useState<ThawingFormData>({
    sessionDate: new Date().toISOString().split('T')[0],
    technicianId: 'current-user',
    unitIds: [],
    thawingProtocolId: '',
    usageType: 'IVF',
    recipientAssignments: [],
    notes: ''
  });

  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [usageFilter, setUsageFilter] = useState('');

  // ===== LIFECYCLE HOOKS =====
  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  // ===== DATA LOADING =====
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        sessionsData,
        protocolsData,
        recipientsData,
        unitsData
      ] = await Promise.all([
        loadThawingSessions(),
        loadThawingProtocols(),
        loadRecipients(),
        loadAvailableUnits()
      ]);

      setSessions(sessionsData);
      setThawingProtocols(protocolsData);
      setRecipients(recipientsData);
      
    } catch (error) {
      console.error('Error loading thawing data:', error);
      setError('Failed to load thawing data');
    } finally {
      setLoading(false);
    }
  };

  const loadThawingSessions = async (): Promise<ThawingSession[]> => {
    // Mock thawing sessions data
    return [
      {
        id: '1',
        sessionId: 'TS-2025-0001',
        sessionDate: '2025-01-25',
        technicianId: 'dr-smith',
        technicianName: 'Dr. Smith',
        unitsToThaw: ['FS-2025-0001-U001', 'FS-2025-0001-U002', 'FS-2025-0001-U003'],
        unitsThawed: [
          {
            unitId: 'FS-2025-0001-U001',
            originalFreezingSessionId: 'FS-2025-0001',
            thawingTime: '2025-01-25T09:00:00Z',
            thawingDuration: 15,
            postThawVolume: 0.22,
            recoveryRate: 88.5,
            qualityScores: {
              motility: 75,
              viability: 85,
              morphology: 78,
              concentration: 95000000
            },
            usageAssigned: true,
            procedureId: 'IVF-2025-001',
            discarded: false
          },
          {
            unitId: 'FS-2025-0001-U002',
            originalFreezingSessionId: 'FS-2025-0001',
            thawingTime: '2025-01-25T09:15:00Z',
            thawingDuration: 14,
            postThawVolume: 0.24,
            recoveryRate: 92.0,
            qualityScores: {
              motility: 82,
              viability: 88,
              morphology: 80,
              concentration: 98000000
            },
            usageAssigned: true,
            procedureId: 'IVF-2025-001',
            discarded: false
          }
        ],
        thawingProtocolId: 'TP-001',
        thawingProtocolName: 'Standard Bovine Semen Thawing v2.1',
        usageType: 'IVF',
        recipientAssignments: [
          {
            recipientId: 'RT-A-2010',
            recipientName: 'Cow Recipient Alpha',
            animalType: 'recipient',
            species: 'bovine',
            unitsAssigned: ['FS-2025-0001-U001', 'FS-2025-0001-U002'],
            procedureScheduled: '2025-01-26T10:00:00Z',
            procedureType: 'IVF',
            notes: 'High quality recipient, excellent breeding history'
          }
        ],
        qualityAssessment: {
          overallSuccess: true,
          averageRecoveryRate: 90.25,
          averageViability: 86.5,
          averageMotility: 78.5,
          unitsLost: 0,
          unitsDiscarded: 1,
          qualityNotes: 'Excellent thawing results, all parameters within target range'
        },
        outcomes: [
          {
            unitId: 'FS-2025-0001-U001',
            procedureCompleted: false,
            procedureType: 'IVF',
            recipientId: 'RT-A-2010',
            success: false,
            followUpRequired: true,
            followUpDate: '2025-01-26T10:00:00Z',
            outcomeNotes: 'Scheduled for IVF procedure tomorrow'
          }
        ],
        status: 'completed',
        notes: 'High priority thawing session for premium breeding program',
        createdAt: '2025-01-25T08:00:00Z',
        updatedAt: '2025-01-25T12:30:00Z'
      },
      {
        id: '2',
        sessionId: 'TS-2025-0002',
        sessionDate: '2025-01-24',
        technicianId: 'dr-jones',
        technicianName: 'Dr. Jones',
        unitsToThaw: ['FS-2025-0002-U001', 'FS-2025-0002-U002'],
        unitsThawed: [],
        thawingProtocolId: 'TP-002',
        thawingProtocolName: 'Oocyte Warming Protocol v1.5',
        usageType: 'ICSI',
        recipientAssignments: [],
        qualityAssessment: {
          overallSuccess: false,
          averageRecoveryRate: 0,
          averageViability: 0,
          unitsLost: 0,
          unitsDiscarded: 0
        },
        outcomes: [],
        status: 'planning',
        notes: 'Planned thawing session for research project',
        createdAt: '2025-01-24T14:00:00Z',
        updatedAt: '2025-01-24T14:00:00Z'
      }
    ];
  };

  const loadThawingProtocols = async () => {
    return [
      {
        id: 'TP-001',
        name: 'Standard Bovine Semen Thawing v2.1',
        sampleType: 'semen',
        species: ['bovine'],
        temperature: 37,
        duration: 15,
        steps: 5,
        successRate: 89.2
      },
      {
        id: 'TP-002',
        name: 'Oocyte Warming Protocol v1.5',
        sampleType: 'oocyte',
        species: ['bovine', 'equine'],
        temperature: 37,
        duration: 8,
        steps: 3,
        successRate: 76.8
      },
      {
        id: 'TP-003',
        name: 'Embryo Warming Protocol v3.0',
        sampleType: 'embryo',
        species: ['bovine'],
        temperature: 37,
        duration: 10,
        steps: 4,
        successRate: 82.5
      }
    ];
  };

  const loadRecipients = async () => {
    return [
      {
        id: 'RT-A-2010',
        name: 'Cow Recipient Alpha',
        species: 'bovine',
        breed: 'Holstein',
        age: 3,
        reproductiveStatus: 'ready',
        lastProcedure: '2024-12-15',
        successRate: 78,
        notes: 'High quality recipient'
      },
      {
        id: 'RT-A-2011',
        name: 'Cow Recipient Beta',
        species: 'bovine',
        breed: 'Angus',
        age: 4,
        reproductiveStatus: 'synchronized',
        lastProcedure: '2024-11-20',
        successRate: 82,
        notes: 'Excellent breeding history'
      }
    ];
  };

  const loadAvailableUnits = async () => {
    // This would load frozen units available for thawing
    return [];
  };

  // ===== EVENT HANDLERS =====
  const handleStartThawing = async (sessionId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Start thawing process
      setSessionStatus('running');
      
      // In real implementation, start thawing workflow
      console.log('Starting thawing session:', sessionId);
      
      setSuccess('Thawing session started successfully');
    } catch (error) {
      console.error('Error starting thawing:', error);
      setError('Failed to start thawing session');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteThawing = async (sessionId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Complete thawing process
      setSessionStatus('completed');
      
      // Update session status
      setSessions(prev => prev.map(s => 
        s.id === sessionId 
          ? { ...s, status: 'completed', updatedAt: new Date().toISOString() }
          : s
      ));
      
      setSuccess('Thawing session completed successfully');
    } catch (error) {
      console.error('Error completing thawing:', error);
      setError('Failed to complete thawing session');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    try {
      setLoading(true);
      setError(null);

      // Create new thawing session
      const newSession: ThawingSession = {
        id: Math.random().toString(36).substr(2, 9),
        sessionId: `TS-${new Date().getFullYear()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`,
        ...formData,
        technicianName: 'Current User',
        unitsToThaw: formData.unitIds,
        unitsThawed: [],
        thawingProtocolName: thawingProtocols.find(p => p.id === formData.thawingProtocolId)?.name || '',
        qualityAssessment: {
          overallSuccess: false,
          averageRecoveryRate: 0,
          averageViability: 0,
          unitsLost: 0,
          unitsDiscarded: 0
        },
        outcomes: [],
        status: 'planning',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setSessions(prev => [newSession, ...prev]);
      
      if (onSessionCreated) {
        onSessionCreated(newSession);
      }

      setShowCreateForm(false);
      setSuccess('Thawing session created successfully');
      
    } catch (error) {
      console.error('Error creating thawing session:', error);
      setError('Failed to create thawing session');
    } finally {
      setLoading(false);
    }
  };

  // ===== RENDER COMPONENTS =====
  const renderSessionsList = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Thawing Sessions</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Session
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search sessions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Status</option>
            <option value="planning">Planning</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={usageFilter}
            onChange={(e) => setUsageFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Usage Types</option>
            <option value="IVF">IVF</option>
            <option value="ICSI">ICSI</option>
            <option value="ET">Embryo Transfer</option>
            <option value="AI">Artificial Insemination</option>
            <option value="research">Research</option>
          </select>

          <button className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </button>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Session
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Units
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usage Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Success Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sessions.map((session) => (
                <tr key={session.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Droplets className="h-4 w-4 text-blue-600 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{session.sessionId}</div>
                        <div className="text-sm text-gray-500">{session.technicianName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{session.unitsToThaw.length} units</div>
                    <div className="text-sm text-gray-500">
                      {session.unitsThawed.length} thawed
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="capitalize text-sm text-gray-900">{session.usageType}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {session.qualityAssessment.averageRecoveryRate.toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-500">Recovery Rate</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      session.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : session.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-700'
                        : session.status === 'planning'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {session.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {session.status === 'planning' && (
                        <button
                          onClick={() => handleStartThawing(session.id)}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Play className="h-4 w-4" />
                        </button>
                      )}
                      {session.status === 'in_progress' && (
                        <button
                          onClick={() => handleCompleteThawing(session.id)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      <button className="text-gray-600 hover:text-gray-700">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-700">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderWorkflowTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Active Thawing Workflow</h3>
      
      {currentSession ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className={`w-3 h-3 rounded-full ${
                sessionStatus === 'running' ? 'bg-green-500 animate-pulse' :
                sessionStatus === 'paused' ? 'bg-yellow-500' :
                sessionStatus === 'completed' ? 'bg-blue-500' : 'bg-gray-500'
              }`}></div>
              <h4 className="text-lg font-medium">{currentSession.sessionId}</h4>
              <span className="capitalize text-gray-600">{sessionStatus}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              {sessionStatus === 'idle' && (
                <button
                  onClick={() => setSessionStatus('running')}
                  className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start
                </button>
              )}
              {sessionStatus === 'running' && (
                <button
                  onClick={() => setSessionStatus('paused')}
                  className="flex items-center px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                >
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </button>
              )}
              {sessionStatus === 'paused' && (
                <button
                  onClick={() => setSessionStatus('running')}
                  className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Resume
                </button>
              )}
              <button
                onClick={() => setSessionStatus('completed')}
                className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Complete
              </button>
            </div>
          </div>

          {/* Workflow Progress */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{currentSession.unitsToThaw.length}</div>
              <div className="text-sm text-gray-600">Units to Thaw</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{currentSession.unitsThawed.length}</div>
              <div className="text-sm text-gray-600">Units Thawed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {currentSession.qualityAssessment.averageRecoveryRate.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Recovery Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {currentSession.qualityAssessment.averageViability.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Viability</div>
            </div>
          </div>

          {/* Protocol Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h5 className="font-medium text-gray-900 mb-2">Thawing Protocol</h5>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Protocol:</span>
                <span className="ml-2 font-medium">{currentSession.thawingProtocolName}</span>
              </div>
              <div>
                <span className="text-gray-600">Temperature:</span>
                <span className="ml-2 font-medium">37°C</span>
              </div>
              <div>
                <span className="text-gray-600">Duration:</span>
                <span className="ml-2 font-medium">15 minutes</span>
              </div>
              <div>
                <span className="text-gray-600">Steps:</span>
                <span className="ml-2 font-medium">5 total</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Droplets className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Session</h3>
          <p className="text-gray-600 mb-4">Select a thawing session to start the workflow</p>
          <button
            onClick={() => setActiveTab('sessions')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            View Sessions
          </button>
        </div>
      )}
    </div>
  );

  const renderTrackingTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Sample Usage Tracking</h3>
      
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Usage Tracking Dashboard</h3>
          <p className="text-gray-600">Track sample usage and outcomes across procedures</p>
        </div>
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Thawing Analytics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Recovery Rate</p>
              <p className="text-2xl font-bold text-gray-900">87.3%</p>
              <p className="text-sm text-green-600">+2.1% this month</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">74.8%</p>
              <p className="text-sm text-yellow-600">-1.2% this month</p>
            </div>
            <Activity className="h-8 w-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sessions</p>
              <p className="text-2xl font-bold text-gray-900">156</p>
              <p className="text-sm text-blue-600">+12 this month</p>
            </div>
            <TestTube className="h-8 w-8 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="font-medium text-gray-900 mb-4">Protocol Performance</h4>
        <div className="space-y-3">
          {thawingProtocols.map((protocol) => (
            <div key={protocol.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">{protocol.name}</div>
                <div className="text-sm text-gray-600">{protocol.sampleType} • {protocol.species.join(', ')}</div>
              </div>
              <div className="text-right">
                <div className="font-medium text-gray-900">{protocol.successRate}%</div>
                <div className="text-sm text-gray-600">Success Rate</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Create Form Modal
  const renderCreateForm = () => {
    if (!showCreateForm) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="bg-blue-600 text-white p-6">
            <h2 className="text-xl font-semibold">Create Thawing Session</h2>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Session Date
                </label>
                <input
                  type="date"
                  value={formData.sessionDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, sessionDate: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usage Type
                </label>
                <select
                  value={formData.usageType}
                  onChange={(e) => setFormData(prev => ({ ...prev, usageType: e.target.value as any }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="IVF">IVF</option>
                  <option value="ICSI">ICSI</option>
                  <option value="ET">Embryo Transfer</option>
                  <option value="AI">Artificial Insemination</option>
                  <option value="research">Research</option>
                  <option value="quality_control">Quality Control</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Thawing Protocol
              </label>
              <select
                value={formData.thawingProtocolId}
                onChange={(e) => setFormData(prev => ({ ...prev, thawingProtocolId: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Protocol</option>
                {thawingProtocols.map((protocol) => (
                  <option key={protocol.id} value={protocol.id}>
                    {protocol.name} ({protocol.successRate}% success rate)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Session notes and special instructions..."
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateSession}
              disabled={!formData.thawingProtocolId}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Session
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Droplets className="h-6 w-6" />
              <h2 className="text-xl font-semibold">Thawing & Usage Management</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'sessions', name: 'Sessions', icon: TestTube },
              { id: 'workflow', name: 'Active Workflow', icon: Activity },
              { id: 'tracking', name: 'Usage Tracking', icon: Target },
              { id: 'analytics', name: 'Analytics', icon: TrendingUp }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              {success}
            </div>
          )}

          {activeTab === 'sessions' && renderSessionsList()}
          {activeTab === 'workflow' && renderWorkflowTab()}
          {activeTab === 'tracking' && renderTrackingTab()}
          {activeTab === 'analytics' && renderAnalyticsTab()}
        </div>

        {renderCreateForm()}
      </div>
    </div>
  );
}; 