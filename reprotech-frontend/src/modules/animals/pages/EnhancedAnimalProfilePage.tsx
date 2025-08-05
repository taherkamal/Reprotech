import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Edit, QrCode, Download, Share2, Copy, Clock, Calendar, 
  TestTube, Baby, Syringe, Microscope, Heart, BarChart3, FlaskConical, 
  Activity, User, Hash, MapPin, AlertTriangle, CheckCircle, XCircle,
  Camera, FileText, Workflow, Database, Info, Settings, Dna, 
  TrendingUp, Award, Shield, Bell, Link, Eye, Brain, Zap,
  Beaker, Stethoscope, FileBarChart, Users, Target, Star,
  RefreshCw, AlertCircle, ChevronRight, ChevronDown, ExternalLink, Plus
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { unifiedDataService } from '@/services/unifiedDataService';
import { 
  UnifiedAnimal, 
  ModuleDataStatus,
  AnimalWarning 
} from '@/shared/types/unifiedDataSchema';

interface EnhancedAnimalProfilePageProps {
  animalId?: string;
  onEdit?: (animal: UnifiedAnimal) => void;
  onClose?: () => void;
}

export const EnhancedAnimalProfilePage: React.FC<EnhancedAnimalProfilePageProps> = ({
  animalId: propAnimalId,
  onEdit,
  onClose
}) => {
  const { animalId: paramAnimalId } = useParams();
  const navigate = useNavigate();
  const animalId = propAnimalId || paramAnimalId;
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [animal, setAnimal] = useState<UnifiedAnimal | null>(null);
  const [moduleStatus, setModuleStatus] = useState<ModuleDataStatus[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['basic-info']));
  const [error, setError] = useState<string | null>(null);

  // Load unified animal data
  useEffect(() => {
    if (animalId) {
      loadAnimalData();
    }
  }, [animalId]);

  const loadAnimalData = async () => {
    if (!animalId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const [animalData, statusData] = await Promise.all([
        unifiedDataService.getUnifiedAnimal(animalId),
        unifiedDataService.getModuleStatus()
      ]);
      
      setAnimal(animalData);
      setModuleStatus(statusData);
    } catch (error) {
      console.error('Error loading animal data:', error);
      setError('Failed to load animal data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadAnimalData();
    setRefreshing(false);
  };

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const handleEdit = () => {
    if (animal && onEdit) {
      onEdit(animal);
    }
  };

  const handleGoBack = () => {
    if (onClose) {
      onClose();
    } else {
      navigate('/animals');
    }
  };

  const handleCopyAnimalID = () => {
    if (animal) {
      navigator.clipboard.writeText(animal.identifiers.animalID);
      // Show toast notification
    }
  };

  const handleDownloadQR = () => {
    // Generate and download QR code
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'ACTIVE': 'text-green-600 bg-green-100',
      'INACTIVE': 'text-gray-600 bg-gray-100',
      'RETIRED': 'text-blue-600 bg-blue-100',
      'QUARANTINED': 'text-red-600 bg-red-100',
      'DECEASED': 'text-gray-800 bg-gray-200'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getPerformanceGrade = (score: number) => {
    if (score >= 90) return { grade: 'A+', color: 'text-green-600' };
    if (score >= 85) return { grade: 'A', color: 'text-green-600' };
    if (score >= 80) return { grade: 'B+', color: 'text-blue-600' };
    if (score >= 75) return { grade: 'B', color: 'text-blue-600' };
    if (score >= 70) return { grade: 'C+', color: 'text-yellow-600' };
    if (score >= 65) return { grade: 'C', color: 'text-yellow-600' };
    return { grade: 'D', color: 'text-red-600' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
        <span className="ml-3 text-gray-600">Loading comprehensive animal profile...</span>
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Animal Data</h3>
        <p className="text-gray-600 mb-4">{error || 'Animal not found'}</p>
        <Button onClick={loadAnimalData} className="mr-2">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
        <Button variant="outline" onClick={handleGoBack}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGoBack}
              className="flex-shrink-0"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{animal.name}</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(animal.status)}`}>
                  {animal.status}
                </span>
                {animal.warningSystem?.activeWarnings?.length > 0 && (
                  <div className="flex items-center space-x-1">
                    <Bell className="h-4 w-4 text-amber-500" />
                    <span className="text-sm text-amber-600">
                      {animal.warningSystem.activeWarnings.length} alerts
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Hash className="h-4 w-4" />
                  <span className="font-mono">{animal.identifiers.animalID}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyAnimalID}
                    className="p-1"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                
                {animal.identifiers.currentInternalNumber && (
                  <div className="flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span className="font-mono">{animal.identifiers.currentInternalNumber.internalNumber}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{animal.ownership.currentLocation || 'Not specified'}</span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>Last sync: {new Date(animal.lastDataSync).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refreshData}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadQR}
            >
              <QrCode className="h-4 w-4 mr-2" />
              QR Code
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </div>
        </div>
        
        {/* Performance Overview Cards */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Overall Health</p>
                <p className={`text-2xl font-bold ${getHealthScoreColor(animal.overallHealthScore)}`}>
                  {animal.overallHealthScore}%
                </p>
              </div>
              <Stethoscope className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Reproductive Efficiency</p>
                <p className="text-2xl font-bold text-green-700">{animal.reproductiveEfficiency}%</p>
              </div>
              <Heart className="h-8 w-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Genomic Merit</p>
                <p className="text-2xl font-bold text-purple-700">{animal.genomicMerit}%</p>
              </div>
              <Dna className="h-8 w-8 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-amber-50 to-amber-100 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">Economic Value</p>
                <p className="text-2xl font-bold text-amber-700">${(animal.economicValue).toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-amber-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Module Status Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Database className="h-5 w-5 mr-2" />
          Module Integration Status
        </h3>
        <div className="grid grid-cols-6 gap-4">
          {moduleStatus.map((module) => (
            <div key={module.module} className="text-center">
              <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2 ${
                module.syncStatus === 'CURRENT' 
                  ? 'bg-green-100 text-green-600' 
                  : module.syncStatus === 'ERROR'
                  ? 'bg-red-100 text-red-600'
                  : 'bg-yellow-100 text-yellow-600'
              }`}>
                {module.syncStatus === 'CURRENT' && <CheckCircle className="h-6 w-6" />}
                {module.syncStatus === 'ERROR' && <XCircle className="h-6 w-6" />}
                {module.syncStatus === 'STALE' && <Clock className="h-6 w-6" />}
              </div>
              <p className="text-xs text-gray-600 capitalize">
                {module.module.replace('_', ' ')}
              </p>
              <p className="text-xs text-gray-500">{module.recordCount} records</p>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: Info },
              { id: 'genomics', label: 'Genomics', icon: Dna },
              { id: 'reproduction', label: 'Reproduction', icon: Heart },
              { id: 'phenotype', label: 'Phenotype', icon: Eye },
              { id: 'health', label: 'Health', icon: Stethoscope },
              { id: 'workflow', label: 'Workflows', icon: Workflow },
              { id: 'samples', label: 'Samples', icon: TestTube },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'history', label: 'History', icon: Clock }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && <OverviewTab animal={animal} />}
          {activeTab === 'genomics' && <GenomicsTab animal={animal} />}
          {activeTab === 'reproduction' && <ReproductionTab animal={animal} />}
          {activeTab === 'phenotype' && <PhenotypeTab animal={animal} />}
          {activeTab === 'health' && <HealthTab animal={animal} />}
          {activeTab === 'workflow' && <WorkflowTab animal={animal} />}
          {activeTab === 'samples' && <SamplesTab animal={animal} />}
          {activeTab === 'analytics' && <AnalyticsTab animal={animal} />}
          {activeTab === 'history' && <HistoryTab animal={animal} />}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// TAB COMPONENTS
// ============================================================================

interface TabProps {
  animal: UnifiedAnimal;
}

const OverviewTab: React.FC<TabProps> = ({ animal }) => (
  <div className="space-y-6">
    {/* Basic Information */}
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 flex items-center">
          <User className="h-4 w-4 mr-2" />
          Basic Information
        </h4>
        <div className="bg-gray-50 p-4 rounded-lg space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Species:</span>
            <span className="font-medium">{animal.species}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Sex:</span>
            <span className="font-medium">{animal.sex}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Breed:</span>
            <span className="font-medium">{animal.breed || 'Not specified'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Age:</span>
            <span className="font-medium">{animal.age || 'Unknown'} years</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Weight:</span>
            <span className="font-medium">{animal.weight || 'Not recorded'} kg</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 flex items-center">
          <Users className="h-4 w-4 mr-2" />
          Ownership & Location
        </h4>
        <div className="bg-gray-50 p-4 rounded-lg space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Customer:</span>
            <span className="font-medium">{animal.customer?.name || 'Not specified'}</span>
          </div>
          {animal.ownership.customer && (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">Customer:</span>
                <span className="font-medium">{animal.ownership.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Contact:</span>
                <span className="font-medium">{animal.ownership.customer.contactPerson}</span>
              </div>
            </>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">Location:</span>
            <span className="font-medium">{animal.ownership.currentLocation || 'Not specified'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Yard:</span>
            <span className="font-medium">{animal.ownership.yard || 'Not assigned'}</span>
          </div>
        </div>
      </div>
    </div>

    {/* Active Roles */}
    <div>
      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
        <Target className="h-4 w-4 mr-2" />
        Active Roles
      </h4>
      <div className="flex flex-wrap gap-2">
        {animal.roles.filter(role => role.isActive).map((role, index) => (
          <span
            key={index}
            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
          >
            {role.role}
          </span>
        ))}
      </div>
    </div>

    {/* Recent Activity Timeline */}
    {animal.reproductiveProfile?.performanceMetrics && (
      <div>
        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
          <Activity className="h-4 w-4 mr-2" />
          Recent Activity
        </h4>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">
            Last activity: {new Date(animal.reproductiveProfile.performanceMetrics.lastActivityDate).toLocaleDateString()}
          </p>
        </div>
      </div>
    )}

    {/* Active Warnings */}
    {animal.warningSystem?.activeWarnings && animal.warningSystem.activeWarnings.length > 0 && (
      <div>
        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
          <AlertTriangle className="h-4 w-4 mr-2 text-amber-500" />
          Active Alerts
        </h4>
        <div className="space-y-2">
          {animal.warningSystem.activeWarnings.map((warning) => (
            <div
              key={warning.id}
              className={`p-3 rounded-lg border-l-4 ${
                warning.severity === 'CRITICAL' 
                  ? 'border-red-500 bg-red-50' 
                  : warning.severity === 'WARNING'
                  ? 'border-amber-500 bg-amber-50'
                  : 'border-blue-500 bg-blue-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">{warning.message}</p>
                  {warning.description && (
                    <p className="text-sm text-gray-600 mt-1">{warning.description}</p>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(warning.triggeredAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

const GenomicsTab: React.FC<TabProps> = ({ animal }) => {
  const genomicProfile = animal.genomicProfile;
  
  if (!genomicProfile) {
    return (
      <div className="text-center py-8">
        <Dna className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Genomic Data</h3>
        <p className="text-gray-600">Genomic analysis has not been performed for this animal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* SNP Data Overview */}
      {genomicProfile.snpData && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Beaker className="h-5 w-5 mr-2" />
            SNP Analysis
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {genomicProfile.snpData.snpCount.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">SNP Markers</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {(genomicProfile.snpData.callRate * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600">Call Rate</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {(genomicProfile.snpData.qualityScore * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600">Quality Score</p>
            </div>
          </div>
        </div>
      )}

      {/* Breeding Values */}
      {genomicProfile.breedingValues && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Award className="h-5 w-5 mr-2" />
            Breeding Values
          </h4>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Total Merit Index</span>
                <span className="text-xl font-bold text-blue-600">
                  {genomicProfile.breedingValues.totalMeritIndex}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${genomicProfile.breedingValues.totalMeritIndex}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Percentile Rank</span>
                <span className="text-xl font-bold text-green-600">
                  {genomicProfile.breedingValues.percentileRank}th
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ width: `${genomicProfile.breedingValues.percentileRank}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Risk Profile */}
      {genomicProfile.riskProfile && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Genetic Risk Assessment
          </h4>
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <p className="text-lg font-bold text-green-600">{genomicProfile.riskProfile.clearCount}</p>
              <p className="text-sm text-gray-600">Clear</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-yellow-600">{genomicProfile.riskProfile.carrierCount}</p>
              <p className="text-sm text-gray-600">Carrier</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-red-600">{genomicProfile.riskProfile.affectedCount}</p>
              <p className="text-sm text-gray-600">Affected</p>
            </div>
            <div className="text-center">
              <p className={`text-lg font-bold ${
                genomicProfile.riskProfile.riskCategory === 'Low' ? 'text-green-600' :
                genomicProfile.riskProfile.riskCategory === 'Moderate' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {genomicProfile.riskProfile.riskCategory}
              </p>
              <p className="text-sm text-gray-600">Risk Level</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ReproductionTab: React.FC<TabProps> = ({ animal }) => {
  const reproProfile = animal.reproductiveProfile;
  
  if (!reproProfile) {
    return (
      <div className="text-center py-8">
        <Heart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Reproductive Data</h3>
        <p className="text-gray-600">Reproductive tracking has not been initiated for this animal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Status */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Current Status</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Reproductive Status:</span>
              <span className="font-medium">{reproProfile.currentStatus.reproductiveStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Breeding Readiness:</span>
              <span className={`font-medium ${
                reproProfile.currentStatus.breedingReadiness === 'OPTIMAL' ? 'text-green-600' :
                reproProfile.currentStatus.breedingReadiness === 'READY' ? 'text-blue-600' :
                'text-gray-600'
              }`}>
                {reproProfile.currentStatus.breedingReadiness}
              </span>
            </div>
            {reproProfile.currentStatus.pregnancyStatus && (
              <div className="flex justify-between">
                <span className="text-gray-600">Pregnancy Status:</span>
                <span className="font-medium">{reproProfile.currentStatus.pregnancyStatus}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Performance Metrics</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Success Rate:</span>
              <span className="font-medium text-green-600">
                {reproProfile.performanceMetrics.workflowSuccessRate}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Procedures:</span>
              <span className="font-medium">{reproProfile.performanceMetrics.totalProcedures}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Conception Rate:</span>
              <span className="font-medium text-blue-600">
                {reproProfile.performanceMetrics.conceptionRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reproductive History */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Reproductive History</h4>
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{reproProfile.reproductiveHistory.totalCycles}</p>
            <p className="text-sm text-gray-600">Total Cycles</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{reproProfile.reproductiveHistory.totalPregnancies}</p>
            <p className="text-sm text-gray-600">Pregnancies</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{reproProfile.reproductiveHistory.totalEmbryosCollected}</p>
            <p className="text-sm text-gray-600">Embryos Collected</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">{reproProfile.reproductiveHistory.livebirths}</p>
            <p className="text-sm text-gray-600">Live Births</p>
          </div>
        </div>
      </div>

      {/* Scheduled Events */}
      {reproProfile.scheduledEvents && reproProfile.scheduledEvents.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Scheduled Events</h4>
          <div className="space-y-3">
            {reproProfile.scheduledEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{event.eventType}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(event.scheduledDate).toLocaleDateString()} - {event.assignedVet}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  event.priority === 'URGENT' ? 'bg-red-100 text-red-800' :
                  event.priority === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {event.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const PhenotypeTab: React.FC<TabProps> = ({ animal }) => {
  const phenotypeProfile = animal.phenotypeProfile;
  
  if (!phenotypeProfile) {
    return (
      <div className="text-center py-8">
        <Eye className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Phenotype Data</h3>
        <p className="text-gray-600">Phenotypic measurements have not been recorded for this animal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Morphology Assessment */}
      {phenotypeProfile.morphology && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Morphological Assessment</h4>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{phenotypeProfile.morphology.overallScore}</p>
              <p className="text-sm text-gray-600">Overall Score</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-green-600">{phenotypeProfile.morphology.conformation}</p>
              <p className="text-sm text-gray-600">Conformation</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-blue-600">{phenotypeProfile.morphology.locomotion}</p>
              <p className="text-sm text-gray-600">Locomotion</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-purple-600">{phenotypeProfile.morphology.temperament}</p>
              <p className="text-sm text-gray-600">Temperament</p>
            </div>
          </div>
        </div>
      )}

      {/* Physical Measurements */}
      {phenotypeProfile.measurements && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Physical Measurements</h4>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(phenotypeProfile.measurements).map(([measurement, data]) => (
              <div key={measurement} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">{measurement}</span>
                  <span className="text-lg font-bold text-blue-600">
                    {data.value} {data.unit}
                  </span>
                </div>
                {data.percentile && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${data.percentile}%` }}
                    ></div>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Measured: {new Date(data.measuredDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Growth Data */}
      {phenotypeProfile.growthData && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Growth Performance</h4>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-lg font-bold text-green-600">{phenotypeProfile.growthData.currentWeight} kg</p>
              <p className="text-sm text-gray-600">Current Weight</p>
            </div>
            {phenotypeProfile.growthData.averageDailyGain && (
              <div className="text-center">
                <p className="text-lg font-bold text-blue-600">{phenotypeProfile.growthData.averageDailyGain} kg/day</p>
                <p className="text-sm text-gray-600">Avg Daily Gain</p>
              </div>
            )}
            <div className="text-center">
              <p className="text-lg font-bold text-purple-600">{phenotypeProfile.growthData.growthCurve}</p>
              <p className="text-sm text-gray-600">Growth Curve</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const HealthTab: React.FC<TabProps> = ({ animal }) => {
  const healthProfile = animal.healthProfile;
  
  if (!healthProfile) {
    return (
      <div className="text-center py-8">
        <Stethoscope className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Health Data</h3>
        <p className="text-gray-600">Health records have not been created for this animal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Health Status */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Current Health Status</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Overall Status</p>
            <p className={`text-lg font-bold ${
              healthProfile.currentHealth.overallStatus === 'EXCELLENT' ? 'text-green-600' :
              healthProfile.currentHealth.overallStatus === 'GOOD' ? 'text-blue-600' :
              healthProfile.currentHealth.overallStatus === 'FAIR' ? 'text-yellow-600' :
              'text-red-600'
            }`}>
              {healthProfile.currentHealth.overallStatus}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Last Vet Check</p>
            <p className="text-lg font-medium">
              {new Date(healthProfile.currentHealth.lastVetCheck).toLocaleDateString()}
            </p>
          </div>
        </div>
        
        {healthProfile.currentHealth.activeConditions.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Active Conditions</p>
            <div className="flex flex-wrap gap-2">
              {healthProfile.currentHealth.activeConditions.map((condition, index) => (
                <span key={index} className="px-2 py-1 bg-red-100 text-red-800 rounded text-sm">
                  {condition}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Vaccinations */}
      {healthProfile.vaccinations.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Vaccination History</h4>
          <div className="space-y-3">
            {healthProfile.vaccinations.map((vaccination) => (
              <div key={vaccination.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{vaccination.vaccine}</p>
                  <p className="text-sm text-gray-600">
                    Administered: {new Date(vaccination.administeredDate).toLocaleDateString()}
                  </p>
                </div>
                {vaccination.nextDue && (
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Next Due</p>
                    <p className="font-medium">{new Date(vaccination.nextDue).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vital Signs */}
      {healthProfile.vitalSigns && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Latest Vital Signs</h4>
          <div className="grid grid-cols-3 gap-4">
            {healthProfile.vitalSigns.temperature && (
              <div className="text-center">
                <p className="text-lg font-bold text-red-500">{healthProfile.vitalSigns.temperature}°C</p>
                <p className="text-sm text-gray-600">Temperature</p>
              </div>
            )}
            {healthProfile.vitalSigns.heartRate && (
              <div className="text-center">
                <p className="text-lg font-bold text-pink-500">{healthProfile.vitalSigns.heartRate} bpm</p>
                <p className="text-sm text-gray-600">Heart Rate</p>
              </div>
            )}
            {healthProfile.vitalSigns.respiratoryRate && (
              <div className="text-center">
                <p className="text-lg font-bold text-blue-500">{healthProfile.vitalSigns.respiratoryRate} rpm</p>
                <p className="text-sm text-gray-600">Respiratory Rate</p>
              </div>
            )}
          </div>
          <p className="text-xs text-gray-500 text-center mt-3">
            Last recorded: {new Date(healthProfile.vitalSigns.lastRecorded).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
};

const WorkflowTab: React.FC<TabProps> = ({ animal }) => {
  const workflowProfile = animal.workflowProfile;
  
  if (!workflowProfile) {
    return (
      <div className="text-center py-8">
        <Workflow className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Workflow Data</h3>
        <p className="text-gray-600">No workflows have been assigned to this animal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Active Workflows */}
      {workflowProfile.activeWorkflows.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Active Workflows</h4>
          <div className="space-y-4">
            {workflowProfile.activeWorkflows.map((workflow) => (
              <div key={workflow.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h5 className="font-medium text-gray-900">{workflow.templateName}</h5>
                    <p className="text-sm text-gray-600">Step {workflow.stepNumber} of {workflow.totalSteps}: {workflow.currentStep}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    workflow.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                    workflow.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {workflow.status}
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${workflow.progress}%` }}
                  ></div>
                </div>
                
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Started: {new Date(workflow.startedDate).toLocaleDateString()}</span>
                  {workflow.expectedCompletionDate && (
                    <span>Expected: {new Date(workflow.expectedCompletionDate).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Metrics */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Workflow Performance</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{workflowProfile.workflowPerformance.successRate}%</p>
            <p className="text-sm text-gray-600">Success Rate</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{workflowProfile.workflowPerformance.totalWorkflowsCompleted}</p>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{workflowProfile.workflowPerformance.onTimeCompletion}%</p>
            <p className="text-sm text-gray-600">On Time</p>
          </div>
        </div>
      </div>

      {/* Module Integration Status */}
      {workflowProfile.moduleIntegration && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Module Integration</h4>
          <div className="grid grid-cols-5 gap-4">
            <div className="text-center">
              <p className="text-lg font-bold text-blue-600">{workflowProfile.moduleIntegration.crossModuleLinks.embryoManagement}</p>
              <p className="text-sm text-gray-600">Embryo Records</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-green-600">{workflowProfile.moduleIntegration.crossModuleLinks.semenManagement}</p>
              <p className="text-sm text-gray-600">Semen Records</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-purple-600">{workflowProfile.moduleIntegration.crossModuleLinks.labResults}</p>
              <p className="text-sm text-gray-600">Lab Results</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-red-600">{workflowProfile.moduleIntegration.crossModuleLinks.healthRecords}</p>
              <p className="text-sm text-gray-600">Health Records</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-amber-600">{workflowProfile.moduleIntegration.crossModuleLinks.genomicData}</p>
              <p className="text-sm text-gray-600">Genomic Data</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SamplesTab: React.FC<TabProps> = ({ animal }) => {
  const sampleProfile = animal.sampleProfile;
  
  if (!sampleProfile) {
    return (
      <div className="text-center py-8">
        <TestTube className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Sample Data</h3>
        <p className="text-gray-600">No biological samples have been collected from this animal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sample Statistics */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Sample Overview</h4>
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{sampleProfile.sampleStatistics.totalSamples}</p>
            <p className="text-sm text-gray-600">Total Samples</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{sampleProfile.sampleStatistics.embryoCount}</p>
            <p className="text-sm text-gray-600">Embryos</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{sampleProfile.sampleStatistics.semenDoses}</p>
            <p className="text-sm text-gray-600">Semen Doses</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">{sampleProfile.sampleStatistics.tissueCount}</p>
            <p className="text-sm text-gray-600">Tissue Samples</p>
          </div>
        </div>
      </div>

      {/* Embryo Samples */}
      {sampleProfile.embryoSamples.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Embryo Samples</h4>
          <div className="space-y-3">
            {sampleProfile.embryoSamples.map((embryo) => (
              <div key={embryo.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{embryo.embryoID}</p>
                  <p className="text-sm text-gray-600">
                    Stage: {embryo.currentStage} | Grade: {embryo.qualityGrade} | Quality: {embryo.morphologyScore}/10
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    embryo.status === 'IN_CULTURE' ? 'bg-blue-100 text-blue-800' :
                    embryo.status === 'FROZEN' ? 'bg-gray-100 text-gray-800' :
                    embryo.status === 'TRANSFERRED' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {embryo.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{embryo.storageLocation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Semen Samples */}
      {sampleProfile.semenSamples.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Semen Samples</h4>
          <div className="space-y-3">
            {sampleProfile.semenSamples.map((semen) => (
              <div key={semen.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Collection: {new Date(semen.collectionDate).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-600">
                    Volume: {semen.volume}ml | Motility: {semen.motility}% | Concentration: {semen.concentration}M/ml
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    semen.status === 'FRESH' ? 'bg-green-100 text-green-800' :
                    semen.status === 'FROZEN' ? 'bg-blue-100 text-blue-800' :
                    semen.status === 'USED' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {semen.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{semen.storageLocation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const AnalyticsTab: React.FC<TabProps> = ({ animal }) => (
  <div className="space-y-6">
    {/* Performance Scores */}
    <div className="grid grid-cols-2 gap-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Performance Scores</h4>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-gray-600">Overall Health</span>
              <span className={`font-bold ${getHealthScoreColor(animal.overallHealthScore)}`}>
                {animal.overallHealthScore}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${animal.overallHealthScore}%` }}
              ></div>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-gray-600">Reproductive Efficiency</span>
              <span className="font-bold text-green-600">{animal.reproductiveEfficiency}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${animal.reproductiveEfficiency}%` }}
              ></div>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-gray-600">Genomic Merit</span>
              <span className="font-bold text-purple-600">{animal.genomicMerit}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-purple-600 h-2 rounded-full" 
                style={{ width: `${animal.genomicMerit}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Economic Analysis</h4>
        <div className="text-center">
          <p className="text-3xl font-bold text-green-600 mb-2">
            ${animal.economicValue.toLocaleString()}
          </p>
          <p className="text-gray-600 mb-4">Estimated Economic Value</p>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Reproductive Value:</span>
              <span className="font-medium">45%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Genetic Value:</span>
              <span className="font-medium">35%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Health Value:</span>
              <span className="font-medium">20%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Data Quality Assessment */}
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h4 className="font-medium text-gray-900 mb-4">Data Quality Assessment</h4>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">
            {animal.syncStatus === 'SUCCESS' ? '100' : animal.syncStatus === 'PARTIAL' ? '75' : '25'}%
          </p>
          <p className="text-sm text-gray-600">Data Completeness</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">
            {Object.keys(animal.moduleVersions).length}
          </p>
          <p className="text-sm text-gray-600">Connected Modules</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-purple-600">
            {new Date(animal.lastDataSync).toLocaleDateString()}
          </p>
          <p className="text-sm text-gray-600">Last Update</p>
        </div>
      </div>
    </div>

    {/* Cross-Module Links */}
    {animal.crossModuleLinks && (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Cross-Module Relationships</h4>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h5 className="font-medium text-gray-700 mb-3">Related Animals</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Offspring:</span>
                <span className="font-medium">{animal.crossModuleLinks.relatedAnimals.offspring.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Parents:</span>
                <span className="font-medium">{animal.crossModuleLinks.relatedAnimals.parents.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Siblings:</span>
                <span className="font-medium">{animal.crossModuleLinks.relatedAnimals.siblings.length}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h5 className="font-medium text-gray-700 mb-3">Material Links</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Embryos:</span>
                <span className="font-medium">{animal.crossModuleLinks.materialLinks.embryos.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Semen:</span>
                <span className="font-medium">{animal.crossModuleLinks.materialLinks.semen.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tissues:</span>
                <span className="font-medium">{animal.crossModuleLinks.materialLinks.tissues.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);

const HistoryTab: React.FC<TabProps> = ({ animal }) => {
  // Combine all history records
  const allHistory = [
    // Internal number history
    ...(animal.internalNumberHistory || []).map(record => ({
      type: 'internal_number',
      date: record.assignedAt,
      user: record.assignedBy,
      action: record.isActive ? 'Assigned' : 'Removed',
      details: `Internal Number: ${record.internalNumber}`,
      reason: record.reason,
      endedAt: record.endedAt,
      endedBy: record.endedBy
    })),
    // Role history
    ...(animal.roles || []).map(role => ({
      type: 'role',
      date: role.assignedAt,
      user: role.assignedBy || 'System',
      action: role.isActive ? 'Assigned' : 'Removed',
      details: `Role: ${role.role}`,
      reason: role.notes || 'Role management',
      endedAt: role.revokedAt,
      endedBy: 'System'
    })),
    // Basic animal events
    {
      type: 'creation',
      date: animal.createdAt,
      user: 'System',
      action: 'Created',
      details: 'Animal record created',
      reason: 'Initial registration'
    },
    {
      type: 'update',
      date: animal.updatedAt,
      user: 'System',
      action: 'Updated',
      details: 'Record modified',
      reason: 'Data update'
    }
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'internal_number': return Hash;
      case 'role': return User;
      case 'creation': return Plus;
      case 'update': return Edit;
      default: return Activity;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'internal_number': return 'text-blue-600 bg-blue-100';
      case 'role': return 'text-green-600 bg-green-100';
      case 'creation': return 'text-purple-600 bg-purple-100';
      case 'update': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* History Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Clock className="h-5 w-5 mr-2" />
          Edit History & Timeline
        </h4>
        
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {allHistory.filter(h => h.type === 'internal_number').length}
            </p>
            <p className="text-sm text-gray-600">Internal Number Changes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {allHistory.filter(h => h.type === 'role').length}
            </p>
            <p className="text-sm text-gray-600">Role Changes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {allHistory.filter(h => h.type === 'update').length}
            </p>
            <p className="text-sm text-gray-600">Record Updates</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600">
              {new Date(allHistory[0]?.date || animal.createdAt).toLocaleDateString()}
            </p>
            <p className="text-sm text-gray-600">Last Activity</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-4">
          <h5 className="font-medium text-gray-700 mb-3">Complete Timeline</h5>
          {allHistory.length > 0 ? (
            <div className="space-y-3">
              {allHistory.map((event, index) => {
                const Icon = getEventIcon(event.type);
                return (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`p-2 rounded-full ${getEventColor(event.type)}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h6 className="font-medium text-gray-900">{event.action}</h6>
                        <span className="text-sm text-gray-500">
                          {new Date(event.date).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{event.details}</p>
                      {event.reason && (
                        <p className="text-xs text-gray-500 mt-1">Reason: {event.reason}</p>
                      )}
                      {event.endedAt && (
                        <div className="text-xs text-gray-500 mt-1">
                          Ended: {new Date(event.endedAt).toLocaleString()}
                          {event.endedBy && ` by ${event.endedBy}`}
                        </div>
                      )}
                      <div className="text-xs text-gray-400 mt-1">
                        User: {event.user}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No history records found for this animal.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper function moved outside component to avoid re-declaration
const getHealthScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-600';
  if (score >= 75) return 'text-yellow-600';
  if (score >= 60) return 'text-orange-600';
  return 'text-red-600';
};

export default EnhancedAnimalProfilePage; 
