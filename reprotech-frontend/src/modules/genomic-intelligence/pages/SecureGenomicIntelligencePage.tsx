// Security-Enhanced Genomic Intelligence Page with RBAC Integration
import React, { useState } from 'react';
import { 
  BarChart3, 
  Brain, 
  GitBranch, 
  Lightbulb, 
  Search, 
  Database, 
  TrendingUp, 
  Users, 
  Target, 
  Zap, 
  TreePine, 
  Activity,
  Atom,
  FileText,
  Settings,
  Award,
  Dna,
  Shield,
  Calculator,
  Network,
  Grid3X3,
  PieChart,
  Beaker,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  Info
} from 'lucide-react';

// Import security components
import SecurityWrapper from '../../../components/security/SecurityWrapper';
import { useUserPermission, useAuditLogger } from '../../../hooks/useUserPermission';
import { GenomicModule } from '../../../shared/types/rbac';

// Import genomic components
import SNPPanelBuilderWrapper from '../components/SNPPanelBuilderWrapper';
import ParentFinder from '../components/ParentFinder';
import KinshipAnalysis from '../components/KinshipAnalysis';
import FamilyTreeVisualization from '../../genomics/components/FamilyTreeVisualization';
import BreedingIndexDashboard from '../../genomics/pages/BreedingIndexDashboard';
import PhenotypeGenotypeExplorer from '../../genomics/pages/PhenotypeGenotypeExplorer';
import GenomicPhenotypeConcordance from '../../genomics/pages/GenomicPhenotypeConcordance';
import SNPPanelOptimizer from '../../genomics/pages/SNPPanelOptimizer';
import GeneticTrendDashboard from '../../genomics/pages/GeneticTrendDashboard';
import GenomicTraceability from '../../genomics/pages/GenomicTraceability';
import GeneticMeritBuilder from '../../genomics/pages/GeneticMeritBuilder';
import GenomicDiversityMatrix from '../../genomics/pages/GenomicDiversityMatrix';
import QualityControlDashboard from '../../genomics/pages/QualityControlDashboard';
import GRMBuilder from '../../genomics/pages/GRMBuilder';
import PhenotypeCatalog from '../../genomics/pages/PhenotypeCatalog';
import HeritabilityEstimator from '../../genomics/pages/HeritabilityEstimator';
import GenomicDiversityDashboard from '../../genomics/pages/GenomicDiversityDashboard';
import GenomicTraitExplorer from '../../genomics/pages/GenomicTraitExplorer';
import MarkerEffectSimulator from '../../genomics/pages/MarkerEffectSimulator';

interface TabConfig {
  id: string;
  title: string;
  icon: React.ComponentType<any>;
  description: string;
  status: 'Available' | 'Beta' | 'Coming Soon';
  color: string;
  features: string[];
  module: GenomicModule;
  requiredPermission: 'view' | 'edit' | 'analyze' | 'export' | 'upload';
}

const SecureGenomicIntelligencePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('gwas');
  const { role, isAdmin, isResearcher, checkPermission } = useUserPermission('gwas_analysis');
  const { logAction } = useAuditLogger();

  // Security-aware tab configuration
  const tabs: TabConfig[] = [
    {
      id: 'gwas',
      title: 'GWAS Analysis',
      icon: BarChart3,
      description: 'Genome-wide association studies with advanced statistical analysis',
      status: 'Available',
      color: 'blue',
      features: ['Manhattan plots', 'Q-Q plots', 'Population stratification', 'Heritability estimation'],
      module: 'gwas_analysis',
      requiredPermission: 'view'
    },
    {
      id: 'snp-panel',
      title: 'SNP Panel Builder',
      icon: Dna,
      description: 'Custom SNP panel creation with LD pruning and MAF filtering',
      status: 'Available',
      color: 'green',
      features: ['LD pruning', 'MAF filtering', 'Custom panels', 'Validation'],
      module: 'snp_panel_builder',
      requiredPermission: 'view'
    },
    {
      id: 'kinship',
      title: 'Kinship Analysis',
      icon: GitBranch,
      description: 'Relationship matrix calculation and family structure analysis',
      status: 'Available',
      color: 'purple',
      features: ['Kinship matrix', 'IBD analysis', 'Family clustering', 'Inbreeding coefficients'],
      module: 'kinship_analysis',
      requiredPermission: 'view'
    },
    {
      id: 'parentage',
      title: 'Parent Finder',
      icon: Search,
      description: 'Genomic parentage assignment with likelihood scoring',
      status: 'Available',
      color: 'orange',
      features: ['Likelihood scoring', 'Candidate ranking', 'Exclusion analysis', 'Confidence intervals'],
      module: 'parent_finder',
      requiredPermission: 'view'
    },
    {
      id: 'pca',
      title: 'Population PCA',
      icon: Grid3X3,
      description: 'Principal component analysis for population structure',
      status: 'Available',
      color: 'indigo',
      features: ['Population structure', 'Ancestry inference', 'Outlier detection', 'Dimensionality reduction'],
      module: 'population_pca',
      requiredPermission: 'view'
    },
    {
      id: 'quality',
      title: 'Quality Control',
      icon: Shield,
      description: 'SNP and sample quality control with filtering recommendations',
      status: 'Available',
      color: 'red',
      features: ['Call rate analysis', 'Hardy-Weinberg equilibrium', 'Allele frequency', 'Missing data patterns'],
      module: 'quality_control',
      requiredPermission: 'view'
    },
    {
      id: 'prediction',
      title: 'Genomic Prediction',
      icon: TrendingUp,
      description: 'Breeding value prediction using genomic selection methods',
      status: 'Available',
      color: 'emerald',
      features: ['GBLUP', 'Bayesian methods', 'Cross-validation', 'Accuracy assessment'],
      module: 'genomic_prediction',
      requiredPermission: 'analyze'
    },
    {
      id: 'tree',
      title: 'Family Tree',
      icon: TreePine,
      description: 'Interactive family tree visualization and pedigree analysis',
      status: 'Available',
      color: 'amber',
      features: ['Interactive trees', 'Pedigree validation', 'Ancestor tracing', 'Descendant analysis'],
      module: 'family_tree',
      requiredPermission: 'view'
    },
    {
      id: 'inbreeding',
      title: 'Inbreeding Analysis',
      icon: Activity,
      description: 'Inbreeding coefficient calculation and diversity assessment',
      status: 'Available',
      color: 'pink',
      features: ['Inbreeding coefficients', 'Diversity metrics', 'Bottleneck analysis', 'Effective population size'],
      module: 'inbreeding_analysis',
      requiredPermission: 'view'
    },
    {
      id: 'breeding',
      title: 'Breeding Optimization',
      icon: Target,
      description: 'Optimal mating strategies and genetic gain prediction',
      status: 'Available',
      color: 'cyan',
      features: ['Mating strategies', 'Genetic gain', 'Diversity conservation', 'Selection index'],
      module: 'breeding_optimization',
      requiredPermission: 'analyze'
    },
    {
      id: 'ai-model',
      title: 'AI Genomic Model',
      icon: Brain,
      description: 'Machine learning models for genomic prediction and classification',
      status: 'Beta',
      color: 'violet',
      features: ['Deep learning', 'Feature selection', 'Model validation', 'Hyperparameter tuning'],
      module: 'ai_genomic_model',
      requiredPermission: 'analyze'
    },
    {
      id: 'marker-simulator',
      title: 'Marker Effect Simulator',
      icon: Beaker,
      description: 'Interactive simulation tool to model genetic effects of specific SNPs on phenotypes',
      status: 'Available',
      color: 'purple',
      features: ['Marker selection', 'Effect simulation', 'Virtual mating', 'AI insights'],
      module: 'marker_effect_simulator',
      requiredPermission: 'analyze'
    }
  ];

  // Filter tabs based on user permissions
  const accessibleTabs = tabs.filter(tab => {
    const permissionCheck = checkPermission(tab.requiredPermission);
    return permissionCheck.allowed;
  });

  const handleTabClick = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
      logAction(`VIEW_${tab.module.toUpperCase()}`, tab.module, tabId, 'tab_access');
    }
    setActiveTab(tabId);
  };

  const getTabSecurityIndicator = (tab: TabConfig) => {
    const permissionCheck = checkPermission(tab.requiredPermission);
    
    if (!permissionCheck.allowed) {
      return (
        <div className="flex items-center space-x-1 text-red-500">
          <Lock className="w-3 h-3" />
          <span className="text-xs">Restricted</span>
        </div>
      );
    }

    if (permissionCheck.maskedFields && permissionCheck.maskedFields.length > 0) {
      return (
        <div className="flex items-center space-x-1 text-amber-500">
          <EyeOff className="w-3 h-3" />
          <span className="text-xs">Masked</span>
        </div>
      );
    }

    return (
      <div className="flex items-center space-x-1 text-green-500">
        <Eye className="w-3 h-3" />
        <span className="text-xs">Full Access</span>
      </div>
    );
  };

  const renderTabContent = () => {
    const activeTabConfig = tabs.find(tab => tab.id === activeTab);
    
    if (!activeTabConfig) {
      return <div>Tab not found</div>;
    }

    const TabComponent = () => {
      switch (activeTab) {
        case 'gwas':
          return (
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">GWAS Analysis Dashboard</h2>
              <p className="text-gray-600 mb-4">
                Comprehensive genome-wide association study analysis with advanced statistical methods.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-2">Manhattan Plot</h3>
                  <p className="text-gray-600 text-sm">Visualize genome-wide association results</p>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-2">Q-Q Plot</h3>
                  <p className="text-gray-600 text-sm">Assess test statistic distribution</p>
                </div>
              </div>
            </div>
          );
        case 'snp-panel':
          return <SNPPanelBuilderWrapper />;
        case 'kinship':
          return <KinshipAnalysis />;
        case 'parentage':
          return <ParentFinder />;
        case 'pca':
          return <PhenotypeGenotypeExplorer />;
        case 'quality':
          return <QualityControlDashboard />;
        case 'prediction':
          return <GenomicPhenotypeConcordance />;
        case 'tree':
          return <FamilyTreeVisualization />;
        case 'inbreeding':
          return <GenomicDiversityMatrix />;
        case 'breeding':
          return <BreedingIndexDashboard />;
        case 'ai-model':
          return <GeneticMeritBuilder />;
        case 'marker-simulator':
          return <MarkerEffectSimulator />;
        default:
          return (
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">Module Not Available</h2>
              <p className="text-gray-600">This module is currently under development.</p>
            </div>
          );
      }
    };

    return (
      <SecurityWrapper
        module={activeTabConfig.module}
        requiredPermission={activeTabConfig.requiredPermission}
        showPermissionIndicators={true}
      >
        <TabComponent />
      </SecurityWrapper>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Security Information */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Brain className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Genomic Intelligence Platform</h1>
                <p className="text-gray-600 mt-1">Advanced genomic analysis with role-based security</p>
              </div>
            </div>
            
            {/* Security Status */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-gray-700">
                  Role: {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Info className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-gray-600">
                  {accessibleTabs.length}/{tabs.length} modules accessible
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8 overflow-x-auto pb-2">
            {tabs.map((tab) => {
              const isAccessible = accessibleTabs.some(at => at.id === tab.id);
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => isAccessible && handleTabClick(tab.id)}
                  disabled={!isAccessible}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border-2 border-blue-300'
                      : isAccessible
                      ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      : 'text-gray-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.title}</span>
                  {tab.status === 'Beta' && (
                    <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                      Beta
                    </span>
                  )}
                  {tab.status === 'Coming Soon' && (
                    <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                      Soon
                    </span>
                  )}
                  {!isAccessible && (
                    <Lock className="w-4 h-4 text-red-500" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Security Notice for Restricted Users */}
        {(!isAdmin && !isResearcher) && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  Limited Access Mode
                </p>
                <p className="text-sm text-yellow-700">
                  Some features and data may be restricted based on your current role. 
                  Contact your administrator for full access.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {renderTabContent()}
        </div>

        {/* Module Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Security Features</h3>
                <p className="text-sm text-gray-600">Role-based access control</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li>• Field-level data masking</li>
              <li>• Audit logging</li>
              <li>• Permission-based UI</li>
              <li>• Access restrictions</li>
            </ul>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <Database className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Data Protection</h3>
                <p className="text-sm text-gray-600">Advanced encryption</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li>• AES-256 encryption</li>
              <li>• Sensitive field masking</li>
              <li>• Secure data transfer</li>
              <li>• Backup protection</li>
            </ul>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <Activity className="w-8 h-8 text-purple-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Compliance</h3>
                <p className="text-sm text-gray-600">Regulatory standards</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li>• GDPR compliant</li>
              <li>• SOC 2 Type II</li>
              <li>• ISO 27001</li>
              <li>• HIPAA ready</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecureGenomicIntelligencePage; 