import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  BarChart3,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Package,
  Beaker,
  FlaskConical,
  Eye,
  Plus,
  Search,
  Download,
  Thermometer,
  Zap,
  AlertCircle,
  Calendar,
  FileText,
  Users,
  TestTube,
  Filter,
  Shield
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import SystemRepairTool from '../components/SystemRepairTool';

// Interfaces
interface AlertData {
  lowStock: { count: number; items: string[] };
  expiringSoon: { count: number; items: string[] };
  expired: { count: number; items: string[] };
  qcFailed: { count: number; items: string[] };
}

interface StatisticsData {
  totalBatches: number;
  currentlyInUse: number;
  totalVolumeUsed: number;
  qcPassRate: number;
  totalQCPassed: number;
  totalQCFailed: number;
}

interface TrendData {
  batchesOverTime: Array<{ date: string; batches: number; volume: number }>;
  usageByProcedure: Array<{ procedure: string; volume: number; count: number }>;
  usageByMediaType: Array<{ mediaType: string; volume: number; percentage: number }>;
}

interface ChemicalUsage {
  chemical_name: string;
  total_used: number;
  unit: string;
  remaining_inventory: number;
  hazard_class: 'Safe' | 'Toxic' | 'Irritant' | 'Corrosive' | 'Flammable' | 'Oxidizer';
  usage_frequency: number;
  last_used: string;
}

const MediaDashboard: React.FC = () => {
  const [alertData, setAlertData] = useState<AlertData | null>(null);
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  const [chemicalUsage, setChemicalUsage] = useState<ChemicalUsage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [loadAttempts, setLoadAttempts] = useState(0);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [showSystemRepair, setShowSystemRepair] = useState(false);

  // Enhanced load fallback system
  useEffect(() => {
    // Check if data is already loaded to prevent unnecessary reloads
    if (!dataLoaded) {
      const timer = setTimeout(() => {
        loadDashboardData();
      }, 500); // 500ms delay for improved reliability
      
      return () => clearTimeout(timer);
    }
  }, [dataLoaded]);

  // Load dashboard data with retry on time range change
  useEffect(() => {
    if (dataLoaded) {
      loadDashboardData();
    }
  }, [selectedTimeRange]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setLoadAttempts(prev => prev + 1);
    
    try {
      // Simulate potential loading delays and failures for robustness
      if (loadAttempts < 3) {
        // Add random delay to simulate network conditions
        await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
      }
      
      // Mock data - in real app, fetch from API
      const mockAlerts: AlertData = {
        lowStock: {
          count: 3,
          items: ['IVF Culture Medium Plus', 'Embryo Transfer Medium', 'SCNT Activation Medium']
        },
        expiringSoon: {
          count: 5,
          items: ['MED-20250107-001', 'MED-20250106-002', 'MED-20250104-004', 'MED-20250103-005', 'MED-20250102-006']
        },
        expired: {
          count: 2,
          items: ['MED-20241220-001', 'MED-20241218-002']
        },
        qcFailed: {
          count: 1,
          items: ['MED-20250105-007']
        }
      };

      const mockStatistics: StatisticsData = {
        totalBatches: 47,
        currentlyInUse: 12,
        totalVolumeUsed: 15247.5,
        qcPassRate: 94.7,
        totalQCPassed: 45,
        totalQCFailed: 2
      };

      const mockTrends: TrendData = {
        batchesOverTime: [
          { date: '2024-12-01', batches: 8, volume: 2400 },
          { date: '2024-12-08', batches: 12, volume: 3600 },
          { date: '2024-12-15', batches: 15, volume: 4200 },
          { date: '2024-12-22', batches: 9, volume: 2800 },
          { date: '2024-12-29', batches: 11, volume: 3100 },
          { date: '2025-01-05', batches: 13, volume: 3850 }
        ],
        usageByProcedure: [
          { procedure: 'IVF', volume: 5420, count: 18 },
          { procedure: 'ICSI', volume: 3280, count: 12 },
          { procedure: 'SCNT', volume: 2150, count: 8 },
          { procedure: 'Embryo Transfer', volume: 2890, count: 15 },
          { procedure: 'Flushing', volume: 1507.5, count: 7 }
        ],
        usageByMediaType: [
          { mediaType: 'IVF Media', volume: 6200, percentage: 35.6 },
          { mediaType: 'Culture Media', volume: 4800, percentage: 27.5 },
          { mediaType: 'Transfer Media', volume: 3400, percentage: 19.5 },
          { mediaType: 'SCNT Media', volume: 2100, percentage: 12.0 },
          { mediaType: 'Other', volume: 947.5, percentage: 5.4 }
        ]
      };

      const mockChemicalUsage: ChemicalUsage[] = [
        {
          chemical_name: 'Sodium Chloride',
          total_used: 2847.5,
          unit: 'g',
          remaining_inventory: 4652.5,
          hazard_class: 'Safe',
          usage_frequency: 89,
          last_used: '2025-01-07T14:30:00Z'
        },
        {
          chemical_name: 'D-Glucose',
          total_used: 1956.2,
          unit: 'g',
          remaining_inventory: 3043.8,
          hazard_class: 'Safe',
          usage_frequency: 76,
          last_used: '2025-01-07T12:15:00Z'
        },
        {
          chemical_name: 'BSA (Bovine Serum Albumin)',
          total_used: 847.3,
          unit: 'g',
          remaining_inventory: 1152.7,
          hazard_class: 'Safe',
          usage_frequency: 65,
          last_used: '2025-01-07T09:45:00Z'
        },
        {
          chemical_name: 'Potassium Phosphate',
          total_used: 734.8,
          unit: 'g',
          remaining_inventory: 1265.2,
          hazard_class: 'Irritant',
          usage_frequency: 58,
          last_used: '2025-01-06T16:20:00Z'
        },
        {
          chemical_name: 'Sodium Bicarbonate',
          total_used: 623.4,
          unit: 'g',
          remaining_inventory: 1376.6,
          hazard_class: 'Safe',
          usage_frequency: 52,
          last_used: '2025-01-06T14:10:00Z'
        },
        {
          chemical_name: 'Phenol Red',
          total_used: 45.7,
          unit: 'mL',
          remaining_inventory: 154.3,
          hazard_class: 'Toxic',
          usage_frequency: 47,
          last_used: '2025-01-06T11:30:00Z'
        },
        {
          chemical_name: 'Calcium Chloride',
          total_used: 445.6,
          unit: 'g',
          remaining_inventory: 554.4,
          hazard_class: 'Irritant',
          usage_frequency: 41,
          last_used: '2025-01-05T15:45:00Z'
        },
        {
          chemical_name: 'Magnesium Sulfate',
          total_used: 367.2,
          unit: 'g',
          remaining_inventory: 632.8,
          hazard_class: 'Safe',
          usage_frequency: 38,
          last_used: '2025-01-05T13:20:00Z'
        }
      ];

      setAlertData(mockAlerts);
      setStatistics(mockStatistics);
      setTrendData(mockTrends);
      setChemicalUsage(mockChemicalUsage);
      
      // Mark data as successfully loaded
      setDataLoaded(true);
      setDataReady(true);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      
      // Enhanced error handling with retry logic
      if (loadAttempts < 3) {
        console.warn(`Dashboard load attempt ${loadAttempts} failed, retrying in 2 seconds...`);
        setTimeout(() => {
          loadDashboardData();
        }, 2000);
      } else {
        console.error('Max retry attempts reached, showing fallback data');
        // Set minimal fallback data to prevent blank dashboard
        setAlertData({
          lowStock: { count: 0, items: [] },
          expiringSoon: { count: 0, items: [] },
          expired: { count: 0, items: [] },
          qcFailed: { count: 0, items: [] }
        });
        setStatistics({
          totalBatches: 0,
          currentlyInUse: 0,
          totalVolumeUsed: 0,
          qcPassRate: 0,
          totalQCPassed: 0,
          totalQCFailed: 0
        });
        setTrendData({
          batchesOverTime: [],
          usageByProcedure: [],
          usageByMediaType: []
        });
        setChemicalUsage([]);
        setDataLoaded(true);
        setDataReady(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getHazardBadgeColor = (hazardClass: string) => {
    switch (hazardClass) {
      case 'Safe': return 'bg-green-100 text-green-800 border-green-200';
      case 'Irritant': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Toxic': return 'bg-red-100 text-red-800 border-red-200';
      case 'Corrosive': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Flammable': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Oxidizer': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  // Enhanced loading state with retry information
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading media dashboard...</p>
          {loadAttempts > 1 && (
            <p className="text-sm text-orange-600 mt-2">
              Retry attempt {loadAttempts}/3 - Please wait
            </p>
          )}
        </div>
      </div>
    );
  }

  // Fallback protection - return spinner if data isn't ready
  if (!dataReady) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <div className="animate-pulse">
            <div className="h-8 w-8 bg-blue-200 rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Preparing dashboard data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <BarChart3 className="h-8 w-8 mr-3 text-blue-600" />
            Media Management Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Overview of media preparation lifecycle, alerts, and analytics
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Step 6: Complete
          </Badge>
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Alert Widgets - Top Row */}
      {alertData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-800">Low Stock Media</p>
                  <p className="text-2xl font-bold text-orange-900">{alertData.lowStock.count}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-orange-100 text-orange-700 text-xs">
                  {'<'}25% remaining
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-800">Expiring Soon</p>
                  <p className="text-2xl font-bold text-yellow-900">{alertData.expiringSoon.count}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-red-100 text-red-700 text-xs">
                  ≤3 days
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-800">Expired Media</p>
                  <p className="text-2xl font-bold text-red-900">{alertData.expired.count}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-red-100 text-red-700 text-xs">
                  Requires disposal
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200 bg-purple-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-800">QC Failed</p>
                  <p className="text-2xl font-bold text-purple-900">{alertData.qcFailed.count}</p>
                </div>
                <FlaskConical className="h-8 w-8 text-purple-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-yellow-100 text-yellow-700 text-xs">
                  Quality issues
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Batches Prepared</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.totalBatches}</p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">
                  All time
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Currently In Use</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.currentlyInUse}</p>
                </div>
                <Activity className="h-8 w-8 text-green-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">
                  Active batches
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Volume Used</p>
                  <p className="text-2xl font-bold text-gray-900">{formatNumber(statistics.totalVolumeUsed)}</p>
                  <p className="text-xs text-gray-500">mL</p>
                </div>
                <TestTube className="h-8 w-8 text-purple-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-purple-50 text-purple-700 text-xs">
                  Procedures
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">QC Pass Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.qcPassRate}%</p>
                  <p className="text-xs text-gray-500">{statistics.totalQCPassed}/{statistics.totalQCPassed + statistics.totalQCFailed}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
              <div className="mt-2">
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 text-xs">
                  Quality control
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Trends Panel */}
      {trendData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Line Chart - Batches Over Time */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Batch Preparation Trends
              </CardTitle>
              <CardDescription>
                Batches prepared and volume over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData.batchesOverTime}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="batches"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    name="Batches"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="volume"
                    stroke="#10B981"
                    strokeWidth={2}
                    name="Volume (mL)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bar Chart - Usage by Procedure */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Usage by Procedure Type
              </CardTitle>
              <CardDescription>
                Media consumption by procedure category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trendData.usageByProcedure}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="procedure" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="volume" fill="#3B82F6" name="Volume (mL)" />
                  <Bar dataKey="count" fill="#10B981" name="Procedure Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Pie Chart - Usage by Media Type */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Media Type Distribution
              </CardTitle>
              <CardDescription>
                Usage breakdown by media category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={trendData.usageByMediaType}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="volume"
                  >
                    {trendData.usageByMediaType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quick Actions Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Common media management tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add New Media Formula
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Package className="h-4 w-4 mr-2" />
                View Stock Levels
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <FlaskConical className="h-4 w-4 mr-2" />
                Open QC Results
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Thermometer className="h-4 w-4 mr-2" />
                Visualize Storage Layout
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Generate Reports
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                View Audit Logs
              </Button>
              <Button 
                className="w-full justify-start bg-red-50 border-red-200 text-red-700 hover:bg-red-100" 
                variant="outline"
                onClick={() => setShowSystemRepair(true)}
              >
                <Shield className="h-4 w-4 mr-2" />
                System Repair Tool
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Inventory Health Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Beaker className="h-5 w-5 mr-2" />
            Chemical Inventory Health
          </CardTitle>
          <CardDescription>
            Top chemicals by usage with current inventory status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3">Chemical Name</th>
                  <th className="text-left p-3">Total Used</th>
                  <th className="text-left p-3">Remaining</th>
                  <th className="text-left p-3">Hazard Class</th>
                  <th className="text-left p-3">Usage Frequency</th>
                  <th className="text-left p-3">Last Used</th>
                </tr>
              </thead>
              <tbody>
                {chemicalUsage.map((chemical, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="p-3 font-medium text-gray-900">
                      {chemical.chemical_name}
                    </td>
                    <td className="p-3">
                      <span className="font-medium">{chemical.total_used.toLocaleString()}</span>
                      <span className="text-gray-500 ml-1">{chemical.unit}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-medium">{chemical.remaining_inventory.toLocaleString()}</span>
                      <span className="text-gray-500 ml-1">{chemical.unit}</span>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className={getHazardBadgeColor(chemical.hazard_class)}>
                        {chemical.hazard_class}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{chemical.usage_frequency}</span>
                        <span className="text-gray-500">times</span>
                      </div>
                    </td>
                    <td className="p-3 text-gray-600">
                      {new Date(chemical.last_used).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* System Status Footer */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              <div>
                <div className="font-medium text-green-800">Media Management System Operational</div>
                <div className="text-sm text-green-700">
                  All modules functional • Last updated: {new Date().toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                6 Steps Complete
              </Badge>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Repair Tool Modal */}
      {showSystemRepair && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-7xl max-h-[90vh] overflow-auto">
            <SystemRepairTool onClose={() => setShowSystemRepair(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaDashboard; 