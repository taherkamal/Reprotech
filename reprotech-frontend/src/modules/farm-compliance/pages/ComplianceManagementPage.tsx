// Compliance Management Dashboard
// Automated regulatory compliance tracking and reporting

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Download,
  Upload,
  Calendar,
  Target,
  BarChart3,
  Settings,
  Bell,
  Eye,
  Edit,
  Trash2,
  Plus,
  Filter,
  Search,
  RefreshCw,
  Award,
  Users,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

import { enhancedFarmManagementService } from '../../../services/enhancedFarmManagementService';
import { ComplianceRecord } from '../../../shared/types/farmManagement';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';

interface ComplianceAlert {
  id: string;
  type: 'DEADLINE' | 'VIOLATION' | 'INSPECTION' | 'CERTIFICATION' | 'RENEWAL';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  dueDate: string;
  farmId: string;
  facilityId?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'OVERDUE';
  assignedTo?: string;
  createdAt: string;
}

interface ComplianceStandard {
  id: string;
  name: string;
  authority: string;
  type: 'MILK_QUALITY' | 'MEAT_SAFETY' | 'ANIMAL_WELFARE' | 'ENVIRONMENTAL' | 'FEED_SAFETY';
  requirements: {
    parameter: string;
    standard: string;
    testFrequency: string;
    tolerance: string;
  }[];
  renewalPeriod: string;
  applicableFacilities: string[];
  isActive: boolean;
}

interface ComplianceStatistics {
  overallScore: number;
  totalRecords: number;
  compliantRecords: number;
  nonCompliantRecords: number;
  pendingInspections: number;
  upcomingDeadlines: number;
  certificationStatus: {
    active: number;
    expiring: number;
    expired: number;
  };
  trendsLastPeriod: {
    scoreChange: number;
    complianceChange: number;
  };
}

const ComplianceManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<string>('all');
  const [selectedRecordType, setSelectedRecordType] = useState<string>('all');
  
  // Data states
  const [complianceRecords, setComplianceRecords] = useState<ComplianceRecord[]>([]);
  const [complianceAlerts, setComplianceAlerts] = useState<ComplianceAlert[]>([]);
  const [complianceStandards, setComplianceStandards] = useState<ComplianceStandard[]>([]);
  const [complianceStats, setComplianceStats] = useState<ComplianceStatistics | null>(null);

  useEffect(() => {
    loadComplianceData();
  }, [selectedFarm, selectedRecordType]);

  const loadComplianceData = async () => {
    try {
      setLoading(true);
      
      // Load compliance records
      const recordsResponse = await enhancedFarmManagementService.getComplianceRecords(
        selectedFarm === 'all' ? undefined : selectedFarm
      );
      
      if (recordsResponse.success) {
        setComplianceRecords(recordsResponse.data);
      }
      
      // Load mock alerts and standards
      setComplianceAlerts(generateMockAlerts());
      setComplianceStandards(generateMockStandards());
      setComplianceStats(generateMockStatistics());
      
    } catch (error) {
      setError('Failed to load compliance data');
      console.error('Error loading compliance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAlerts = (): ComplianceAlert[] => [
    {
      id: 'alert_1',
      type: 'DEADLINE',
      severity: 'HIGH',
      title: 'Milk Quality Test Due',
      description: 'Monthly milk quality testing deadline approaching for Main Milking Parlor',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      farmId: 'farm_1',
      facilityId: 'facility_1',
      status: 'PENDING',
      assignedTo: 'Dr. Sarah Wilson',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'alert_2',
      type: 'CERTIFICATION',
      severity: 'CRITICAL',
      title: 'HACCP Certification Expiring',
      description: 'HACCP certification expires in 30 days - renewal required',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      farmId: 'farm_1',
      status: 'IN_PROGRESS',
      assignedTo: 'Quality Manager',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'alert_3',
      type: 'INSPECTION',
      severity: 'MEDIUM',
      title: 'Quarterly Animal Welfare Inspection',
      description: 'Scheduled animal welfare inspection by veterinary authority',
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      farmId: 'farm_2',
      status: 'PENDING',
      assignedTo: 'Farm Manager',
      createdAt: new Date().toISOString()
    }
  ];

  const generateMockStandards = (): ComplianceStandard[] => [
    {
      id: 'std_1',
      name: 'Milk Quality Standards',
      authority: 'Food Safety Authority',
      type: 'MILK_QUALITY',
      requirements: [
        {
          parameter: 'Somatic Cell Count',
          standard: '< 400,000 cells/ml',
          testFrequency: 'Monthly',
          tolerance: '5%'
        },
        {
          parameter: 'Bacterial Count',
          standard: '< 10,000 cfu/ml',
          testFrequency: 'Monthly',
          tolerance: '0%'
        },
        {
          parameter: 'Antibiotic Residues',
          standard: 'Not Detected',
          testFrequency: 'Weekly',
          tolerance: '0%'
        }
      ],
      renewalPeriod: '12 months',
      applicableFacilities: ['facility_1'],
      isActive: true
    },
    {
      id: 'std_2',
      name: 'Animal Welfare Standards',
      authority: 'Animal Welfare Board',
      type: 'ANIMAL_WELFARE',
      requirements: [
        {
          parameter: 'Space per Animal',
          standard: '> 4 m² per cow',
          testFrequency: 'Quarterly',
          tolerance: '10%'
        },
        {
          parameter: 'Access to Water',
          standard: '24/7 availability',
          testFrequency: 'Daily',
          tolerance: '0%'
        },
        {
          parameter: 'Veterinary Care',
          standard: 'Regular checkups',
          testFrequency: 'Monthly',
          tolerance: '5%'
        }
      ],
      renewalPeriod: '24 months',
      applicableFacilities: ['facility_1', 'facility_2'],
      isActive: true
    }
  ];

  const generateMockStatistics = (): ComplianceStatistics => ({
    overallScore: 89,
    totalRecords: 156,
    compliantRecords: 139,
    nonCompliantRecords: 17,
    pendingInspections: 3,
    upcomingDeadlines: 8,
    certificationStatus: {
      active: 12,
      expiring: 3,
      expired: 1
    },
    trendsLastPeriod: {
      scoreChange: 2.5,
      complianceChange: 1.8
    }
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLIANT': return 'text-green-600 bg-green-50';
      case 'NON_COMPLIANT': return 'text-red-600 bg-red-50';
      case 'CONDITIONAL': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return TrendingUp;
    if (change < 0) return TrendingDown;
    return Minus;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDaysUntilDue = (dueDate: string) => {
    const days = Math.ceil((new Date(dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 font-medium">{error}</p>
          <Button onClick={loadComplianceData} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <Shield className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Compliance Management</h1>
            <p className="text-gray-600 mt-1">Regulatory compliance tracking and reporting</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedFarm}
            onChange={(e) => setSelectedFarm(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Farms</option>
            <option value="farm_1">Main Farm</option>
            <option value="farm_2">Secondary Farm</option>
          </select>
          <Button onClick={loadComplianceData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          { key: 'records', label: 'Records', icon: FileText },
          { key: 'alerts', label: 'Alerts', icon: Bell },
          { key: 'standards', label: 'Standards', icon: Target }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'dashboard' && complianceStats && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Overall Score</p>
                  <p className="text-2xl font-bold text-green-600">{complianceStats.overallScore}%</p>
                </div>
                <Award className="h-8 w-8 text-green-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  {React.createElement(getTrendIcon(complianceStats.trendsLastPeriod.scoreChange), {
                    className: `h-4 w-4 mr-1 ${complianceStats.trendsLastPeriod.scoreChange > 0 ? 'text-green-600' : 'text-red-600'}`
                  })}
                  <span className={complianceStats.trendsLastPeriod.scoreChange > 0 ? 'text-green-600' : 'text-red-600'}>
                    {complianceStats.trendsLastPeriod.scoreChange > 0 ? '+' : ''}{complianceStats.trendsLastPeriod.scoreChange}% vs last period
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Compliance Rate</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {Math.round((complianceStats.compliantRecords / complianceStats.totalRecords) * 100)}%
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <span className="text-gray-600">
                    {complianceStats.compliantRecords} of {complianceStats.totalRecords} records
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Pending Issues</p>
                  <p className="text-2xl font-bold text-orange-600">{complianceStats.upcomingDeadlines}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <span className="text-gray-600">
                    {complianceStats.pendingInspections} inspections pending
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Certifications</p>
                  <p className="text-2xl font-bold text-purple-600">{complianceStats.certificationStatus.active}</p>
                </div>
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <span className="text-orange-600">
                    {complianceStats.certificationStatus.expiring} expiring soon
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Compliance Alerts</h3>
              <Button size="sm" variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                View All
              </Button>
            </div>
            <div className="space-y-3">
              {complianceAlerts.slice(0, 3).map(alert => (
                <div key={alert.id} className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-gray-900">{alert.title}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Due: {formatDate(alert.dueDate)}</span>
                        <span>Days left: {getDaysUntilDue(alert.dueDate)}</span>
                        {alert.assignedTo && <span>Assigned: {alert.assignedTo}</span>}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compliance Trends Chart Placeholder */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Trends</h3>
            <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                <p>Interactive compliance trends chart would be implemented here</p>
                <p className="text-sm">Showing compliance scores, test results, and certification status over time</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search records..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                value={selectedRecordType}
                onChange={(e) => setSelectedRecordType(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="MILK_QUALITY">Milk Quality</option>
                <option value="MEAT_SAFETY">Meat Safety</option>
                <option value="ANIMAL_WELFARE">Animal Welfare</option>
                <option value="ENVIRONMENTAL">Environmental</option>
                <option value="FEED_SAFETY">Feed Safety</option>
              </select>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Record
              </Button>
            </div>
          </div>

          {/* Records Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Record Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inspector
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {complianceRecords.map(record => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{record.recordType}</div>
                        <div className="text-sm text-gray-500">Farm {record.farmId}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(record.complianceDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.inspector}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(record.overallStatus)}`}>
                          {record.overallStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{record.score}%</div>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${record.score >= 80 ? 'bg-green-600' : record.score >= 60 ? 'bg-yellow-600' : 'bg-red-600'}`}
                            style={{ width: `${record.score}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-4">
          {complianceAlerts.map(alert => (
            <div key={alert.id} className={`border rounded-lg p-6 ${getSeverityColor(alert.severity)}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{alert.title}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                      {alert.type}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{alert.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-900">Due Date</p>
                      <p className="text-gray-600">{formatDate(alert.dueDate)}</p>
                      <p className="text-xs text-gray-500">{getDaysUntilDue(alert.dueDate)} days remaining</p>
                    </div>
                    
                    <div>
                      <p className="font-medium text-gray-900">Location</p>
                      <p className="text-gray-600">Farm {alert.farmId}</p>
                      {alert.facilityId && <p className="text-xs text-gray-500">Facility {alert.facilityId}</p>}
                    </div>
                    
                    <div>
                      <p className="font-medium text-gray-900">Assigned To</p>
                      <p className="text-gray-600">{alert.assignedTo || 'Unassigned'}</p>
                      <p className="text-xs text-gray-500">Status: {alert.status}</p>
                    </div>
                  </div>
                </div>
                
                <div className="ml-4 flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    Details
                  </Button>
                  <Button size="sm">
                    Resolve
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'standards' && (
        <div className="space-y-6">
          {complianceStandards.map(standard => (
            <div key={standard.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{standard.name}</h3>
                  <p className="text-sm text-gray-600">{standard.authority} • {standard.type}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 text-sm rounded-full ${standard.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {standard.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <Button size="sm" variant="outline">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-sm font-medium text-gray-900">Parameter</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-900">Standard</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-900">Test Frequency</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-900">Tolerance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standard.requirements.map((req, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2 text-sm text-gray-900">{req.parameter}</td>
                        <td className="py-2 text-sm text-gray-600">{req.standard}</td>
                        <td className="py-2 text-sm text-gray-600">{req.testFrequency}</td>
                        <td className="py-2 text-sm text-gray-600">{req.tolerance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                <span>Renewal Period: {standard.renewalPeriod}</span>
                <span>Applicable Facilities: {standard.applicableFacilities.length}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ComplianceManagementPage; 