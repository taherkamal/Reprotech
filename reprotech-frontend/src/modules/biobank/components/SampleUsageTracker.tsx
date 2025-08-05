// SampleUsageTracker.tsx - Individual Sample Usage & Outcome Tracking
// Phase 4: Thawing & Usage Management

import React, { useState, useEffect } from 'react';
import {
  Target,
  Activity,
  TrendingUp,
  Calendar,
  User,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Edit3,
  Download,
  Filter,
  Search,
  BarChart3,
  PieChart,
  LineChart,
  Heart,
  Baby,
  TestTube,
  Microscope,
  FileText,
  Award,
  Zap,
  Plus,
  RefreshCw
} from 'lucide-react';

import {
  FreezingUnit,
  UnitUsageRecord,
  ThawedUnit,
  RecipientAssignment
} from '../types/biobankTypes';

interface SampleUsageTrackerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUnit?: FreezingUnit | null;
}

interface UsageOutcome {
  id: string;
  unitId: string;
  usageDate: string;
  procedureType: string;
  recipientId?: string;
  recipientName?: string;
  technicianId: string;
  technicianName: string;
  procedureOutcome: 'successful' | 'failed' | 'pending' | 'unknown';
  pregnancyStatus?: 'confirmed' | 'negative' | 'monitoring' | 'lost';
  pregnancyConfirmDate?: string;
  birthOutcome?: {
    birthDate: string;
    offspring: {
      id: string;
      gender: 'male' | 'female';
      weight: number;
      health: 'excellent' | 'good' | 'fair' | 'poor';
      geneticQuality: number;
    }[];
    complications?: string;
  };
  followUpSchedule: {
    nextCheckDate: string;
    checkType: string;
    completed: boolean;
  }[];
  qualityMetrics?: {
    conceptRate?: number;
    implantationRate?: number;
    survivalRate?: number;
    birthWeight?: number;
    offspringViability?: number;
  };
  notes: string;
  attachments?: string[];
}

export const SampleUsageTracker: React.FC<SampleUsageTrackerProps> = ({
  isOpen,
  onClose,
  selectedUnit
}) => {
  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState<'overview' | 'tracking' | 'outcomes' | 'analytics'>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [usageRecords, setUsageRecords] = useState<UnitUsageRecord[]>([]);
  const [outcomes, setOutcomes] = useState<UsageOutcome[]>([]);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [technicians, setTechnicians] = useState<any[]>([]);

  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [procedureFilter, setProcedureFilter] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Analytics data
  const [analyticsData, setAnalyticsData] = useState({
    totalUsage: 0,
    successRate: 0,
    pregnancyRate: 0,
    birthRate: 0,
    averageQuality: 0,
    monthlyTrends: [],
    procedureSuccess: {},
    topPerformers: []
  });

  // ===== LIFECYCLE HOOKS =====
  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, selectedUnit]);

  // ===== DATA LOADING =====
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        usageData,
        outcomeData,
        recipientData,
        technicianData,
        analyticsResponse
      ] = await Promise.all([
        loadUsageRecords(),
        loadOutcomes(),
        loadRecipients(),
        loadTechnicians(),
        loadAnalyticsData()
      ]);

      setUsageRecords(usageData);
      setOutcomes(outcomeData);
      setRecipients(recipientData);
      setTechnicians(technicianData);
      setAnalyticsData(analyticsResponse);

    } catch (error) {
      console.error('Error loading usage tracking data:', error);
      setError('Failed to load tracking data');
    } finally {
      setLoading(false);
    }
  };

  const loadUsageRecords = async (): Promise<UnitUsageRecord[]> => {
    // Mock usage records
    return [
      {
        id: '1',
        unitId: 'FS-2025-0001-U001',
        usageDate: '2025-01-26T10:00:00Z',
        usageType: 'IVF',
        recipientId: 'RT-A-2010',
        recipientName: 'Cow Recipient Alpha',
        procedureId: 'IVF-2025-001',
        procedureName: 'In Vitro Fertilization Protocol B',
        technicianId: 'dr-smith',
        technicianName: 'Dr. Smith',
        thawingProtocolId: 'TP-001',
        thawingProtocolName: 'Standard Bovine Semen Thawing v2.1',
        postThawQuality: {
          motility: 75,
          viability: 85,
          morphology: 78,
          concentration: 95000000
        },
        outcome: {
          successful: true,
          pregnancyAchieved: true,
          notes: 'Excellent procedure outcome, pregnancy confirmed at Day 35'
        },
        notes: 'High quality unit, used for premium breeding program',
        createdAt: '2025-01-26T10:00:00Z'
      },
      {
        id: '2',
        unitId: 'FS-2025-0001-U002',
        usageDate: '2025-01-24T14:30:00Z',
        usageType: 'AI',
        recipientId: 'RT-A-2011',
        recipientName: 'Cow Recipient Beta',
        procedureId: 'AI-2025-015',
        procedureName: 'Artificial Insemination Standard',
        technicianId: 'dr-jones',
        technicianName: 'Dr. Jones',
        thawingProtocolId: 'TP-001',
        thawingProtocolName: 'Standard Bovine Semen Thawing v2.1',
        postThawQuality: {
          motility: 82,
          viability: 88,
          morphology: 80,
          concentration: 98000000
        },
        outcome: {
          successful: true,
          pregnancyAchieved: false,
          notes: 'Procedure completed successfully but pregnancy not achieved'
        },
        notes: 'Standard AI procedure, will retry in next cycle',
        createdAt: '2025-01-24T14:30:00Z'
      }
    ];
  };

  const loadOutcomes = async (): Promise<UsageOutcome[]> => {
    // Mock detailed outcomes
    return [
      {
        id: '1',
        unitId: 'FS-2025-0001-U001',
        usageDate: '2025-01-26T10:00:00Z',
        procedureType: 'IVF',
        recipientId: 'RT-A-2010',
        recipientName: 'Cow Recipient Alpha',
        technicianId: 'dr-smith',
        technicianName: 'Dr. Smith',
        procedureOutcome: 'successful',
        pregnancyStatus: 'confirmed',
        pregnancyConfirmDate: '2025-02-02T00:00:00Z',
        birthOutcome: {
          birthDate: '2025-10-15T00:00:00Z',
          offspring: [
            {
              id: 'CALF-2025-001',
              gender: 'female',
              weight: 42.5,
              health: 'excellent',
              geneticQuality: 9.2
            }
          ]
        },
        followUpSchedule: [
          {
            nextCheckDate: '2025-02-15T00:00:00Z',
            checkType: 'Pregnancy Ultrasound',
            completed: true
          },
          {
            nextCheckDate: '2025-03-15T00:00:00Z',
            checkType: 'Health Assessment',
            completed: true
          },
          {
            nextCheckDate: '2025-10-01T00:00:00Z',
            checkType: 'Pre-Birth Monitoring',
            completed: false
          }
        ],
        qualityMetrics: {
          conceptRate: 85.0,
          implantationRate: 78.5,
          survivalRate: 92.3,
          birthWeight: 42.5,
          offspringViability: 95.8
        },
        notes: 'Exceptional outcome with healthy female calf, excellent genetic quality',
        attachments: ['ultrasound_day35.pdf', 'genetic_analysis.pdf']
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
        totalProcedures: 5,
        successRate: 80,
        lastProcedure: '2025-01-26'
      },
      {
        id: 'RT-A-2011',
        name: 'Cow Recipient Beta',
        species: 'bovine',
        breed: 'Angus',
        age: 4,
        totalProcedures: 8,
        successRate: 62.5,
        lastProcedure: '2025-01-24'
      }
    ];
  };

  const loadTechnicians = async () => {
    return [
      {
        id: 'dr-smith',
        name: 'Dr. Smith',
        role: 'Senior Veterinarian',
        totalProcedures: 245,
        successRate: 78.5,
        specialties: ['IVF', 'ET']
      },
      {
        id: 'dr-jones',
        name: 'Dr. Jones',
        role: 'Reproduction Specialist',
        totalProcedures: 189,
        successRate: 73.2,
        specialties: ['AI', 'OPU']
      }
    ];
  };

  const loadAnalyticsData = async () => {
    return {
      totalUsage: 347,
      successRate: 74.2,
      pregnancyRate: 68.5,
      birthRate: 62.8,
      averageQuality: 8.3,
      monthlyTrends: [
        { month: 'Jan', usage: 45, success: 76, pregnancy: 72 },
        { month: 'Feb', usage: 52, success: 78, pregnancy: 74 },
        { month: 'Mar', usage: 48, success: 72, pregnancy: 68 }
      ],
      procedureSuccess: {
        IVF: 82.5,
        ICSI: 78.9,
        AI: 71.2,
        ET: 69.8,
        research: 95.2
      },
      topPerformers: [
        { name: 'Dr. Smith', procedures: 245, success: 78.5 },
        { name: 'Dr. Jones', procedures: 189, success: 73.2 }
      ]
    };
  };

  // ===== RENDER COMPONENTS =====
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Usage</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.totalUsage}</p>
              <p className="text-sm text-blue-600">Units used</p>
            </div>
            <TestTube className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.successRate}%</p>
              <p className="text-sm text-green-600">Procedure success</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pregnancy Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.pregnancyRate}%</p>
              <p className="text-sm text-purple-600">Confirmed pregnancies</p>
            </div>
            <Heart className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Birth Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.birthRate}%</p>
              <p className="text-sm text-orange-600">Live births</p>
            </div>
            <Baby className="h-8 w-8 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Recent Usage Records */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Usage Records</h3>
          <button
            onClick={() => setActiveTab('tracking')}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View All
          </button>
        </div>

        <div className="space-y-3">
          {usageRecords.slice(0, 5).map((record) => (
            <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  record.outcome?.successful ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <div>
                  <div className="font-medium text-gray-900">{record.unitId}</div>
                  <div className="text-sm text-gray-600">
                    {record.usageType} • {record.recipientName} • {record.technicianName}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {new Date(record.usageDate).toLocaleDateString()}
                </div>
                <div className={`text-sm ${
                  record.outcome?.pregnancyAchieved ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {record.outcome?.pregnancyAchieved ? 'Pregnant' : 'No pregnancy'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Recipients</h3>
          <div className="space-y-3">
            {recipients.map((recipient) => (
              <div key={recipient.id} className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{recipient.name}</div>
                  <div className="text-sm text-gray-600">{recipient.breed} • {recipient.age} years</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">{recipient.successRate}%</div>
                  <div className="text-sm text-gray-600">{recipient.totalProcedures} procedures</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Technicians</h3>
          <div className="space-y-3">
            {technicians.map((tech) => (
              <div key={tech.id} className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{tech.name}</div>
                  <div className="text-sm text-gray-600">{tech.role}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">{tech.successRate}%</div>
                  <div className="text-sm text-gray-600">{tech.totalProcedures} procedures</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTracking = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search units..."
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
            <option value="successful">Successful</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
          </select>

          <select
            value={procedureFilter}
            onChange={(e) => setProcedureFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Procedures</option>
            <option value="IVF">IVF</option>
            <option value="ICSI">ICSI</option>
            <option value="AI">AI</option>
            <option value="ET">ET</option>
          </select>

          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />

          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Usage Records Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unit ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Procedure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Recipient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quality
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Outcome
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {usageRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{record.unitId}</div>
                    <div className="text-sm text-gray-500">{new Date(record.usageDate).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{record.usageType}</div>
                    <div className="text-sm text-gray-500">{record.technicianName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{record.recipientName}</div>
                    <div className="text-sm text-gray-500">{record.recipientId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      Motility: {record.postThawQuality?.motility}%
                    </div>
                    <div className="text-sm text-gray-500">
                      Viability: {record.postThawQuality?.viability}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        record.outcome?.successful ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <span className={`text-sm ${
                        record.outcome?.successful ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {record.outcome?.successful ? 'Success' : 'Failed'}
                      </span>
                    </div>
                    {record.outcome?.pregnancyAchieved && (
                      <div className="text-sm text-purple-600">Pregnant</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-700">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-700">
                        <Edit3 className="h-4 w-4" />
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

  const renderOutcomes = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Detailed Outcomes</h3>
      
      <div className="space-y-4">
        {outcomes.map((outcome) => (
          <div key={outcome.id} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  outcome.procedureOutcome === 'successful' ? 'bg-green-500' :
                  outcome.procedureOutcome === 'failed' ? 'bg-red-500' :
                  outcome.procedureOutcome === 'pending' ? 'bg-yellow-500' : 'bg-gray-500'
                }`}></div>
                <h4 className="text-lg font-medium text-gray-900">{outcome.unitId}</h4>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  outcome.pregnancyStatus === 'confirmed' ? 'bg-green-100 text-green-700' :
                  outcome.pregnancyStatus === 'negative' ? 'bg-red-100 text-red-700' :
                  outcome.pregnancyStatus === 'monitoring' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {outcome.pregnancyStatus || 'Unknown'}
                </span>
              </div>
              
              <div className="text-sm text-gray-600">
                {new Date(outcome.usageDate).toLocaleDateString()}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <div className="text-sm text-gray-600">Procedure</div>
                <div className="font-medium">{outcome.procedureType}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Recipient</div>
                <div className="font-medium">{outcome.recipientName}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Technician</div>
                <div className="font-medium">{outcome.technicianName}</div>
              </div>
            </div>

            {outcome.qualityMetrics && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{outcome.qualityMetrics.conceptRate}%</div>
                  <div className="text-xs text-gray-600">Conception</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">{outcome.qualityMetrics.implantationRate}%</div>
                  <div className="text-xs text-gray-600">Implantation</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">{outcome.qualityMetrics.survivalRate}%</div>
                  <div className="text-xs text-gray-600">Survival</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-orange-600">{outcome.qualityMetrics.birthWeight}kg</div>
                  <div className="text-xs text-gray-600">Birth Weight</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-teal-600">{outcome.qualityMetrics.offspringViability}%</div>
                  <div className="text-xs text-gray-600">Viability</div>
                </div>
              </div>
            )}

            {outcome.birthOutcome && (
              <div className="p-3 bg-green-50 rounded-lg mb-4">
                <h5 className="font-medium text-green-900 mb-2">Birth Outcome</h5>
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="text-green-700">Birth Date:</span>
                    <span className="ml-2">{new Date(outcome.birthOutcome.birthDate).toLocaleDateString()}</span>
                  </div>
                  {outcome.birthOutcome.offspring.map((calf, index) => (
                    <div key={calf.id} className="text-sm">
                      <span className="text-green-700">Calf {index + 1}:</span>
                      <span className="ml-2">
                        {calf.gender}, {calf.weight}kg, {calf.health} health, 
                        quality score: {calf.geneticQuality}/10
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-sm text-gray-600">{outcome.notes}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Usage Analytics</h3>
      
      {/* Procedure Success Rates */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="font-medium text-gray-900 mb-4">Success Rates by Procedure Type</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(analyticsData.procedureSuccess).map(([procedure, rate]) => (
            <div key={procedure} className="text-center">
              <div className="text-2xl font-bold text-blue-600">{rate}%</div>
              <div className="text-sm text-gray-600 uppercase">{procedure}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="font-medium text-gray-900 mb-4">Monthly Trends</h4>
        <div className="space-y-3">
          {analyticsData.monthlyTrends.map((month) => (
            <div key={month.month} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="font-medium">{month.month}</div>
              <div className="flex items-center space-x-6 text-sm">
                <div>
                  <span className="text-gray-600">Usage:</span>
                  <span className="ml-2 font-medium">{month.usage}</span>
                </div>
                <div>
                  <span className="text-gray-600">Success:</span>
                  <span className="ml-2 font-medium">{month.success}%</span>
                </div>
                <div>
                  <span className="text-gray-600">Pregnancy:</span>
                  <span className="ml-2 font-medium">{month.pregnancy}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Target className="h-6 w-6" />
              <h2 className="text-xl font-semibold">Sample Usage Tracker</h2>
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
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'tracking', name: 'Usage Tracking', icon: Activity },
              { id: 'outcomes', name: 'Detailed Outcomes', icon: Award },
              { id: 'analytics', name: 'Analytics', icon: TrendingUp }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-green-500 text-green-600'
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

          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'tracking' && renderTracking()}
          {activeTab === 'outcomes' && renderOutcomes()}
          {activeTab === 'analytics' && renderAnalytics()}
        </div>
      </div>
    </div>
  );
}; 