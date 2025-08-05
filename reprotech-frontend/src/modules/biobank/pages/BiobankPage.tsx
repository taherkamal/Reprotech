// Enhanced Biobank Page with Comprehensive Freezing Workflow Management
// Phase 2: Core Freezing Workflow

import React, { useState, useEffect } from 'react';
import {
  Snowflake,
  TestTube,
  Activity,
  BarChart3,
  Calendar,
  MapPin,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Download,
  RefreshCw,
  Settings,
  Eye,
  Thermometer,
  Package,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  FileText,
  QrCode,
  PrinterIcon,
  Users,
  Beaker,
  Microscope,
  X
} from 'lucide-react';

import { FreezingIntakePanel } from '../components/FreezingIntakePanel';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { StorageLayoutDesigner } from '../components/StorageLayoutDesigner';
import { StorageVisualizerMap } from '../components/StorageVisualizerMap';
import { ThawingWorkflowManager } from '../components/ThawingWorkflowManager';
import { SampleUsageTracker } from '../components/SampleUsageTracker';
import { 
  FreezingSession, 
  FreezingProtocol, 
  StorageLayout,
  BiobankSummaryMetrics 
} from '../types/biobankTypes';

import { freezingProtocolService } from '../services/freezingProtocolService';
import { storageLayoutService } from '../services/storageLayoutService';
import { biobankIntegrationService } from '../../inventory/services/biobankIntegrationService';

export const BiobankPage: React.FC = () => {
  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showFreezingPanel, setShowFreezingPanel] = useState(false);
  const [showLayoutDesigner, setShowLayoutDesigner] = useState(false);
  const [showThawingManager, setShowThawingManager] = useState(false);
  const [showUsageTracker, setShowUsageTracker] = useState(false);
  const [selectedLayout, setSelectedLayout] = useState<StorageLayout | null>(null);
  const [editingLayout, setEditingLayout] = useState<StorageLayout | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [summaryMetrics, setSummaryMetrics] = useState<BiobankSummaryMetrics | null>(null);
  const [recentSessions, setRecentSessions] = useState<FreezingSession[]>([]);
  const [protocols, setProtocols] = useState<FreezingProtocol[]>([]);
  const [storageLayouts, setStorageLayouts] = useState<StorageLayout[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  // ===== LIFECYCLE HOOKS =====
  useEffect(() => {
    loadDashboardData();
  }, []);

  // ===== DATA LOADING =====
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [
        biobankStats,
        protocolsResponse,
        layoutsResponse,
        temperatureAlerts
      ] = await Promise.all([
        biobankIntegrationService.getBiobankStats(),
        freezingProtocolService.getProtocols({ isActive: true, page: 1, pageSize: 5 }),
        storageLayoutService.getStorageLayouts({ isActive: true, page: 1, pageSize: 5 }),
        biobankIntegrationService.getTemperatureAlerts()
      ]);

      // Convert biobank stats to summary metrics
      setSummaryMetrics({
        totalFreezingSessions: 0, // Would come from actual freezing sessions API
        totalUnitsGenerated: biobankStats.totalSamplesStored,
        totalUnitsUsed: Math.floor(biobankStats.totalSamplesStored * 0.35),
        totalUnitsRemaining: Math.floor(biobankStats.totalSamplesStored * 0.65),
        averageSessionSize: 45,
        averageQualityScore: 8.2,
        overallSuccessRate: 87.5,
        storageUtilizationRate: biobankStats.capacityUtilization,
        costPerUnit: 12.50,
        costPerSuccessfulOutcome: 14.30
      });

      setProtocols(protocolsResponse.data);
      setStorageLayouts(layoutsResponse.data);
      setAlerts(temperatureAlerts);

      // Generate mock recent sessions
      setRecentSessions(generateMockRecentSessions());

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // ===== MOCK DATA GENERATION =====
  const generateMockRecentSessions = (): FreezingSession[] => {
    return [
      {
        id: '1',
        sessionId: 'FS-2025-0001',
        sessionDate: '2025-01-25',
        technicianId: 'dr-smith',
        technicianName: 'Dr. Smith',
        sampleType: 'semen',
        protocolId: '1',
        protocolName: 'Standard Bovine Semen Freezing',
        batchSize: 50,
        parentAnimalIds: ['RT-A-2001'],
        parentAnimalNames: ['Bull Alpha'],
        collectionDate: '2025-01-25',
        collectionMethod: 'Artificial Vagina',
        storageLocationId: '1',
        storageLocationName: 'LN2-001 Standard Layout',
        status: 'completed',
        qualityScores: {
          preFreezing: 8.5,
          postFreezing: 8.2,
          overall: 8.3
        },
        freezingDetails: {
          volumeCollected: 5.0,
          dilutionRatio: '1:1',
          finalVolume: 5.0,
          cryoprotectant: 'Glycerol',
          extender: 'Egg Yolk Extender',
          finalConcentration: 100000000,
          freezingMethod: 'controlled_rate',
          coolingRate: '-1°C/min',
          finalTemperature: -196
        },
        containerDetails: {
          containerType: 'straw_0.25ml',
          volumePerUnit: 0.25,
          unitsToFreeze: 50,
          batchCount: 1
        },
        unitsGenerated: [],
        qrCodesGenerated: true,
        labelsGenerated: true,
        notes: 'High quality bull semen from breeding program',
        createdAt: '2025-01-25T10:30:00Z',
        updatedAt: '2025-01-25T14:45:00Z'
      },
      {
        id: '2',
        sessionId: 'FS-2025-0002',
        sessionDate: '2025-01-24',
        technicianId: 'dr-jones',
        technicianName: 'Dr. Jones',
        sampleType: 'oocyte',
        protocolId: '2',
        protocolName: 'Oocyte Vitrification Protocol',
        batchSize: 25,
        parentAnimalIds: ['RT-A-2005'],
        parentAnimalNames: ['Cow Beta'],
        collectionDate: '2025-01-24',
        collectionMethod: 'OPU',
        storageLocationId: '1',
        storageLocationName: 'LN2-001 Standard Layout',
        status: 'completed',
        qualityScores: {
          preFreezing: 8.0,
          postFreezing: 7.8,
          overall: 7.9
        },
        freezingDetails: {
          volumeCollected: 0.5,
          dilutionRatio: '1:1',
          finalVolume: 0.5,
          cryoprotectant: 'DMSO',
          extender: 'TALP Medium',
          freezingMethod: 'vitrification',
          finalTemperature: -196
        },
        containerDetails: {
          containerType: 'cryotube',
          volumePerUnit: 0.02,
          unitsToFreeze: 25,
          batchCount: 1
        },
        unitsGenerated: [],
        qrCodesGenerated: true,
        labelsGenerated: false,
        notes: 'Premium oocytes for IVF program',
        createdAt: '2025-01-24T09:15:00Z',
        updatedAt: '2025-01-24T11:30:00Z'
      }
    ];
  };

  // ===== EVENT HANDLERS =====
  const handleSessionCreated = (session: FreezingSession) => {
    setRecentSessions(prev => [session, ...prev.slice(0, 4)]);
    loadDashboardData(); // Refresh metrics
  };

  const handleRefreshData = () => {
    loadDashboardData();
  };

  // ===== RENDER COMPONENTS =====
  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium mr-3">PHASE 4</span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setShowFreezingPanel(true)}
            className="flex items-center justify-center p-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Snowflake className="h-5 w-5 mr-2" />
            New Freezing Session
          </button>
          <button 
            onClick={() => setShowThawingManager(true)}
            className="flex items-center justify-center p-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <TestTube className="h-5 w-5 mr-2" />
            Thawing Manager
          </button>
          <button 
            onClick={() => setShowUsageTracker(true)}
            className="flex items-center justify-center p-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            Usage Tracker
          </button>
          <button className="flex items-center justify-center p-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            <QrCode className="h-5 w-5 mr-2" />
            Print Labels
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      {summaryMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Units</p>
                <p className="text-2xl font-bold text-gray-900">{summaryMetrics.totalUnitsGenerated.toLocaleString()}</p>
                <p className="text-sm text-green-600">+12% this month</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-gray-900">{summaryMetrics.overallSuccessRate.toFixed(1)}%</p>
                <p className="text-sm text-green-600">+2.3% vs target</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Storage Utilization</p>
                <p className="text-2xl font-bold text-gray-900">{summaryMetrics.storageUtilizationRate.toFixed(1)}%</p>
                <p className="text-sm text-yellow-600">Near capacity</p>
              </div>
              <MapPin className="h-8 w-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Quality Score</p>
                <p className="text-2xl font-bold text-gray-900">{summaryMetrics.averageQualityScore.toFixed(1)}/10</p>
                <p className="text-sm text-green-600">Excellent</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
            Active Alerts ({alerts.length})
          </h3>
          <div className="space-y-3">
            {alerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border ${
                  alert.severity === 'CRITICAL'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : alert.severity === 'WARNING'
                    ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                    : 'bg-blue-50 border-blue-200 text-blue-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{alert.alertType.replace('_', ' ')}</p>
                    <p className="text-sm">{alert.message}</p>
                    <p className="text-xs mt-1">Tank: {alert.tankNumber}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    alert.severity === 'CRITICAL' ? 'bg-red-100' :
                    alert.severity === 'WARNING' ? 'bg-yellow-100' : 'bg-blue-100'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Sessions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Freezing Sessions</h3>
          <button
            onClick={() => setActiveTab('sessions')}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Session ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Units
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quality
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentSessions.map((session) => (
                <tr key={session.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Snowflake className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="font-medium text-gray-900">{session.sessionId}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="capitalize text-gray-900">{session.sampleType}</span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-gray-900">
                    {session.batchSize}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="font-medium text-gray-900">
                      {session.qualityScores.overall.toFixed(1)}/10
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      session.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : session.status === 'active'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {session.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-gray-500">
                    {new Date(session.sessionDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Protocol Performance */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Protocol Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {protocols.slice(0, 3).map((protocol) => (
            <div key={protocol.id} className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">{protocol.protocolName}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-medium">{protocol.actualPerformance.averageSurvivalRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quality Score:</span>
                  <span className="font-medium">{protocol.actualPerformance.averageQualityScore.toFixed(1)}/10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Usage Count:</span>
                  <span className="font-medium">{protocol.actualPerformance.usageCount}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSessions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Freezing Sessions</h3>
          <div className="flex items-center space-x-3">
            <button className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </button>
            <button
              onClick={() => setShowFreezingPanel(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Session
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {recentSessions.map((session) => (
            <div key={session.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <Snowflake className="h-5 w-5 text-blue-600" />
                  <h4 className="font-medium text-gray-900">{session.sessionId}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    session.status === 'completed'
                      ? 'bg-green-100 text-green-700'
                      : session.status === 'active'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {session.status}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Sample Type:</span>
                  <span className="ml-2 font-medium capitalize">{session.sampleType}</span>
                </div>
                <div>
                  <span className="text-gray-600">Units:</span>
                  <span className="ml-2 font-medium">{session.batchSize}</span>
                </div>
                <div>
                  <span className="text-gray-600">Quality:</span>
                  <span className="ml-2 font-medium">{session.qualityScores.overall.toFixed(1)}/10</span>
                </div>
                <div>
                  <span className="text-gray-600">Technician:</span>
                  <span className="ml-2 font-medium">{session.technicianName}</span>
                </div>
              </div>

              {session.notes && (
                <div className="mt-3 text-sm text-gray-600">
                  <span className="font-medium">Notes:</span> {session.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderProtocols = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Freezing Protocols</h3>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Protocol
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {protocols.map((protocol) => (
            <div key={protocol.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{protocol.protocolName}</h4>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  v{protocol.version}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4">{protocol.description}</p>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sample Types:</span>
                  <span className="font-medium">{protocol.sampleTypes.join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-medium">{protocol.actualPerformance.averageSurvivalRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quality Score:</span>
                  <span className="font-medium">{protocol.actualPerformance.averageQualityScore.toFixed(1)}/10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Usage Count:</span>
                  <span className="font-medium">{protocol.actualPerformance.usageCount}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center space-x-2">
                <button className="flex-1 text-xs bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200">
                  View Details
                </button>
                <button className="flex-1 text-xs bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200">
                  Use Protocol
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStorage = () => (
    <div className="space-y-6">
      {/* Storage Layout Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Storage Layout Management</h3>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowLayoutDesigner(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Layout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {storageLayouts.map((layout) => (
            <div key={layout.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{layout.layoutName}</h4>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    layout.currentOccupancy.utilizationPercentage >= 90 ? 'bg-red-100 text-red-700' :
                    layout.currentOccupancy.utilizationPercentage >= 70 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {layout.currentOccupancy.utilizationPercentage.toFixed(1)}%
                  </span>
                  <MapPin className="h-4 w-4 text-gray-400" />
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4">{layout.facilityLocation}</p>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tank:</span>
                  <span className="font-medium">{layout.tankId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Capacity:</span>
                  <span className="font-medium">{layout.capacityPerLevel.totalCapacity.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Canisters:</span>
                  <span className="font-medium">{layout.capacityPerLevel.canistersPerTank}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Available:</span>
                  <span className="font-medium">{layout.currentOccupancy.availablePositions.toLocaleString()}</span>
                </div>
              </div>

              <div className="mt-4">
                <div className="bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      layout.currentOccupancy.utilizationPercentage >= 90 ? 'bg-red-500' :
                      layout.currentOccupancy.utilizationPercentage >= 70 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${layout.currentOccupancy.utilizationPercentage}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center space-x-2">
                <button
                  onClick={() => setSelectedLayout(layout)}
                  className="flex-1 text-xs bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200 flex items-center justify-center"
                >
                  <Eye className="h-3 w-3 mr-1" />
                  View Map
                </button>
                <button
                  onClick={() => {
                    setEditingLayout(layout);
                    setShowLayoutDesigner(true);
                  }}
                  className="flex-1 text-xs bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center"
                >
                  <Settings className="h-3 w-3 mr-1" />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Storage Map */}
      {selectedLayout && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-blue-600" />
              Storage Visualizer: {selectedLayout.layoutName}
            </h3>
            <button
              onClick={() => setSelectedLayout(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <StorageVisualizerMap
            layout={selectedLayout}
            onSampleClick={(sample) => {
              // Handle sample click - could open sample details modal
              console.log('Sample clicked:', sample);
            }}
            onPositionClick={(position) => {
              // Handle position click - could show position details
              console.log('Position clicked:', position);
            }}
            viewMode="overview"
          />
        </div>
      )}

      {/* Storage Statistics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Storage Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {storageLayouts.length}
            </div>
            <div className="text-sm text-gray-600">Total Layouts</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {storageLayouts.reduce((sum, layout) => sum + layout.capacityPerLevel.totalCapacity, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Capacity</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {storageLayouts.reduce((sum, layout) => sum + layout.currentOccupancy.occupiedPositions, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Occupied Positions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {storageLayouts.length > 0 ? 
                (storageLayouts.reduce((sum, layout) => sum + layout.currentOccupancy.utilizationPercentage, 0) / storageLayouts.length).toFixed(1) : 
                '0.0'
              }%
            </div>
            <div className="text-sm text-gray-600">Avg. Utilization</div>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: Activity },
    { id: 'sessions', name: 'Freezing Sessions', icon: Snowflake },
    { id: 'protocols', name: 'Protocols', icon: FileText },
    { id: 'storage', name: 'Storage Layouts', icon: MapPin },
    { id: 'integration', name: 'Tank Management', icon: Thermometer }
  ];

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
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Snowflake className="h-7 w-7 mr-3 text-blue-600" />
              Biobank Management
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive freezing, storage, and sample management system
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleRefreshData}
              disabled={loading}
              className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setShowFreezingPanel(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Freezing Session
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 flex items-center">
          <AlertCircle className="h-4 w-4 mr-2" />
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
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

      {/* Tab Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'sessions' && renderSessions()}
      {activeTab === 'protocols' && renderProtocols()}
      {activeTab === 'storage' && renderStorage()}
      {activeTab === 'integration' && (
        <div className="space-y-6">
          {/* Integration Overview Header */}
          <div className="bg-gradient-to-r from-cyan-500 to-teal-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">LN₂ Tank Management Hub</h2>
                <p className="text-cyan-100 mt-1">Real-time monitoring and biological sample tracking</p>
              </div>
              <div className="flex space-x-2">
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">PHASE 4</span>
                <span className="bg-green-500 px-3 py-1 rounded-full text-sm font-medium">ACTIVE</span>
              </div>
            </div>
          </div>

                  {/* Integrated BiobankIntegration Component */}
        <div className="bg-white rounded-lg p-8 border border-gray-200">
          <div className="text-center">
            <Package className="h-16 w-16 text-cyan-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Biobank Integration</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              The biobank integration system has been enhanced and moved to the Inventory Module 
              for better cross-module functionality and streamlined operations.
            </p>
            
            <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-center mb-4">
                <Package className="h-8 w-8 text-cyan-600 mr-3" />
                <span className="text-lg font-semibold text-cyan-900">Enhanced Biobank Management</span>
              </div>
              <p className="text-cyan-800 text-sm">
                Access biobank integration, sample tracking, and LN₂ tank management through the 
                Inventory Module's "Biobank Integration" tab.
              </p>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={() => window.location.href = '/inventory'}
                className="bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 flex items-center space-x-2"
              >
                <ExternalLink className="h-5 w-5" />
                <span>Go to Inventory Module</span>
              </button>
              
              <button
                onClick={() => window.location.href = '/inventory?tab=biobank-integration'}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <ArrowRight className="h-5 w-5" />
                <span>Open Biobank Integration</span>
              </button>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Freezing Intake Panel */}
      <FreezingIntakePanel
        isOpen={showFreezingPanel}
        onClose={() => setShowFreezingPanel(false)}
        onSessionCreated={handleSessionCreated}
      />

      {/* Storage Layout Designer */}
      <StorageLayoutDesigner
        isOpen={showLayoutDesigner}
        onClose={() => {
          setShowLayoutDesigner(false);
          setEditingLayout(null);
        }}
        onLayoutSaved={(layout) => {
          setStorageLayouts(prev => 
            editingLayout 
              ? prev.map(l => l.id === editingLayout.id ? layout : l)
              : [layout, ...prev]
          );
          setShowLayoutDesigner(false);
          setEditingLayout(null);
        }}
        editingLayout={editingLayout}
      />

      {/* Thawing Workflow Manager */}
      <ThawingWorkflowManager
        isOpen={showThawingManager}
        onClose={() => setShowThawingManager(false)}
        onSessionCreated={(session) => {
          console.log('Thawing session created:', session);
          setShowThawingManager(false);
        }}
      />

      {/* Sample Usage Tracker */}
      <SampleUsageTracker
        isOpen={showUsageTracker}
        onClose={() => setShowUsageTracker(false)}
        selectedUnit={null}
      />
    </div>
  );
}; 