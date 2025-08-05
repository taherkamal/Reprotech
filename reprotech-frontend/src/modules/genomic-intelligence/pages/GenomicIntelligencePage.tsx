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
import { GenomicProvider } from '@/context/GenomicContext';

// Import components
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
import SNPPanelDatasets from '../../genomics/pages/SNPPanelDatasets';
import PopulationPCA from '../../genomics/pages/PopulationPCA';
import GWASAnalysis from '../../genomics/pages/GWASAnalysis';
import GenomicPrediction from '../../genomics/pages/GenomicPrediction';
import BreedingOptimization from '../../genomics/pages/BreedingOptimization';
import InbreedingAnalysis from '../../genomics/pages/InbreedingAnalysis';
import AIGenomicModel from '../../genomics/pages/AIGenomicModel';

interface TabConfig {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  description: string;
  status: 'Available' | 'Beta' | 'Coming Soon';
  color: string;
  features: string[];
}

const GenomicIntelligencePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs: TabConfig[] = [
    {
      id: 'overview',
      name: 'Overview',
      icon: Activity,
      description: 'Genomic Intelligence platform overview and quick access',
      status: 'Available',
      color: 'blue',
      features: ['Platform overview', 'Quick navigation', 'Feature summary']
    },
    {
      id: 'breeding-index',
      name: 'Breeding Index Dashboard',
      icon: Award,
      description: 'Central decision-making dashboard with genomic breeding scores and AI recommendations',
      status: 'Available',
      color: 'purple',
      features: ['Animal genomic summaries', 'AI breeding roles', 'Breeding index calculation', 'Sire/donor matching matrix', 'AI optimization plans']
    },
    {
      id: 'phenotype-genotype',
      name: 'Phenotype-Genotype Explorer',
      icon: TrendingUp,
      description: 'Advanced GWAS analysis with AI-powered interpretation and SNP-trait correlation exploration',
      status: 'Available',
      color: 'rose',
      features: ['GWAS visualization', 'Manhattan plots', 'SNP-trait correlations', 'AI-assisted interpretation', 'Interactive SNP explorer', 'Advanced filtering']
    },
    {
      id: 'genomic-traceability',
      name: 'Genomic Traceability',
      icon: Dna,
      description: 'Carrier risk matrix and genetic health management for breeding programs',
      status: 'Available',
      color: 'purple',
      features: ['Carrier risk matrix', 'Genetic health monitoring', 'AI risk advisor', 'Family lineage visualization', 'Breeding risk assessment', 'Panel management']
    },
    {
      id: 'genetic-merit-builder',
      name: 'Genetic Merit Builder',
      icon: Calculator,
      description: 'SNP-based health indices and merit scoring system for ranking animals by genetic potential',
      status: 'Available',
      color: 'indigo',
      features: ['Merit index builder', 'SNP marker weighting', 'Animal scoring engine', 'Visualization dashboard', 'AI breeding insights', 'Template management', 'Export capabilities']
    },
    {
      id: 'genomic-phenotype-concordance',
      name: 'Genomic-Phenotypic Concordance',
      icon: Target,
      description: 'Statistical concordance analysis comparing genomic predictions to observed traits with heritability estimation',
      status: 'Available',
      color: 'teal',
      features: ['Trait concordance analysis', 'Heritability estimation', 'Statistical visualizations', 'AI insights generation', 'SNP panel feedback', 'Model improvement suggestions', 'Export capabilities']
    },
    {
      id: 'snp-panel-optimizer',
      name: 'Dynamic SNP Panel Optimizer',
      icon: Settings,
      description: 'Dynamically optimize SNP panels by evaluating contributions, pruning weak markers, and suggesting high-impact additions',
      status: 'Available',
      color: 'blue',
      features: ['SNP impact analysis', 'Smart pruning algorithms', 'High-impact marker suggestions', 'Cost-benefit optimization', 'AI-powered recommendations', 'Panel versioning', 'Export capabilities']
    },
    {
      id: 'genetic-trend-dashboard',
      name: 'Genetic Trend Dashboard',
      icon: TrendingUp,
      description: 'Monitor genetic improvement and variation over time for traits under selection with AI commentary',
      status: 'Available',
      color: 'green',
      features: ['Trend visualizations', 'AI commentary engine', 'Population analysis', 'Lineage tracking', 'Variance components', 'Future projections', 'Export tools']
    },
    {
      id: 'genomic-diversity-matrix',
      name: 'Genomic Diversity Matrix',
      icon: Network,
      description: 'Population genomic diversity visualization and inbreeding coefficient estimation with AI-powered breeding guidance',
      status: 'Available',
      color: 'purple',
      features: ['Genetic distance matrix', 'Inbreeding coefficient calculator', 'ROH analysis', 'Population metrics', 'AI breeding recommendations', 'Export capabilities']
    },
    {
      id: 'trait-explorer',
      name: 'Trait Explorer',
      icon: GitBranch,
      description: 'Comprehensive trait-focused genomic analysis with SNP associations, effect visualization, and AI-powered breeding insights',
      status: 'Available',
      color: 'purple',
      features: ['Multi-trait selection', 'SNP-trait associations', 'Effect visualization', 'Cross-trait correlations', 'AI biological insights', 'Research recommendations', 'Validation planning']
    },
    {
      id: 'marker-effect-simulator',
      name: 'Marker Effect Simulator',
      icon: Beaker,
      description: 'Interactive simulation tool to model genetic effects of specific SNPs on phenotypes with virtual breeding scenarios',
      status: 'Available',
      color: 'purple',
      features: ['SNP effect modeling', 'Genotype scenario builder', 'Virtual mating simulation', 'AI insights & recommendations', 'Breeding optimization', 'Export capabilities']
    },
    {
      id: 'snp-panel',
      name: 'SNP Panel Builder',
      icon: Database,
      description: 'Build custom SNP panels for genomic analysis with advanced filtering',
      status: 'Available',
      color: 'green',
      features: ['SNP filtering pipeline', 'Quality control', 'Panel optimization', 'Export functionality']
    },
    {
      id: 'parent-finder',
      name: 'Parent Finder',
      icon: Search,
      description: 'AI-powered parentage assignment using genomic data',
      status: 'Available',
      color: 'orange',
      features: ['Genomic parentage analysis', 'Confidence scoring', 'Relationship assignment', 'Data validation']
    },
    {
      id: 'kinship-analysis',
      name: 'Kinship Analysis',
      icon: Users,
      description: 'Comprehensive relationship analysis with genomic kinship matrices',
      status: 'Available',
      color: 'indigo',
      features: ['Multi-species support', 'SNP panel integration', 'Algorithm selection', 'Relationship visualization']
    },
    {
      id: 'family-tree',
      name: 'Family Tree Visualization',
      icon: TreePine,
      description: 'AI-enhanced family trees with genomic ancestry tracing and trait inheritance',
      status: 'Available',
      color: 'emerald',
      features: ['Interactive tree visualization', 'Genomic ancestry tracing', 'Trait inheritance flow', 'AI breeding insights', 'Inbreeding analysis']
    },
    {
      id: 'quality-control',
      name: 'Quality Control',
      icon: Shield,
      description: 'Comprehensive QC pipeline for genomic data validation and filtering',
      status: 'Available',
      color: 'red',
      features: ['Sample-level QC metrics', 'SNP-level quality control', 'Interactive filtering', 'AI-powered recommendations', 'Validation summaries', 'Export clean datasets']
    },
    {
      id: 'grm-builder',
      name: 'GRM Builder',
      icon: Grid3X3,
      description: 'Compute and visualize Genomic Relationship Matrix using VanRaden method',
      status: 'Available',
      color: 'indigo',
      features: ['VanRaden method computation', 'Matrix visualization with heatmaps', 'Duplicate animal detection', 'Hierarchical clustering', 'AI-powered insights', 'Multiple export formats']
    },
    {
      id: 'phenotype-catalog',
      name: 'Phenotype Catalog',
      icon: Atom,
      description: 'Comprehensive phenotypic trait management and GWAS analysis platform',
      status: 'Available',
      color: 'emerald',
      features: ['Trait browser & management', 'Measurement recording', 'GWAS analysis pipeline', 'Breeding value estimation', 'Statistical correlations', 'Quality control metrics', 'Export capabilities']
    },
    {
      id: 'heritability-estimator',
      name: 'Heritability Estimator',
      icon: Calculator,
      description: 'SNP-based heritability estimation using REML analysis with GRM and phenotype integration',
      status: 'Available',
      color: 'emerald',
      features: ['REML heritability estimation', 'Variance component analysis', 'AI-powered interpretation', 'Batch trait analysis', 'Model diagnostics', 'Breeding recommendations', 'Export reports']
    },
    {
      id: 'diversity-dashboard',
      name: 'Diversity Dashboard',
      icon: PieChart,
      description: 'Comprehensive genetic diversity analysis with population structure, inbreeding assessment, and AI-powered breeding guidance',
      status: 'Available',
      color: 'teal',
      features: ['Heterozygosity analysis', 'Population structure PCA', 'Inbreeding risk assessment', 'MAF spectrum analysis', 'AI bottleneck detection', 'Breeding recommendations', 'Export capabilities']
    },
    {
      id: 'snp-datasets',
      name: 'SNP Panel Datasets',
      icon: FileText,
      description: 'Manage and analyze large-scale SNP datasets with cloud integration',
      status: 'Available',
      color: 'cyan',
      features: ['Dataset management', 'Cloud storage', 'Batch processing', 'Quality metrics']
    },
    {
      id: 'population-pca',
      name: 'Population PCA',
      icon: BarChart3,
      description: 'Principal component analysis for population structure visualization',
      status: 'Available',
      color: 'pink',
      features: ['PCA analysis', 'Population clustering', 'Ancestry inference', 'Interactive plots']
    },
    {
      id: 'gwas-analysis',
      name: 'GWAS Analysis',
      icon: Target,
      description: 'Genome-wide association studies for trait mapping',
      status: 'Available',
      color: 'yellow',
      features: ['GWAS pipeline', 'Manhattan plots', 'QQ plots', 'Candidate genes']
    },
    {
      id: 'genomic-prediction',
      name: 'Genomic Prediction',
      icon: Brain,
      description: 'Machine learning models for genomic breeding value prediction',
      status: 'Available',
      color: 'violet',
      features: ['ML model training', 'Cross-validation', 'Prediction accuracy', 'Model comparison']
    },
    {
      id: 'breeding-optimization',
      name: 'Breeding Optimization',
      icon: Zap,
      description: 'AI-powered breeding strategies and mate selection optimization',
      status: 'Available',
      color: 'amber',
      features: ['Optimal mate selection', 'Breeding strategies', 'Genetic gain prediction', 'Inbreeding management']
    },
    {
      id: 'inbreeding-analysis',
      name: 'Inbreeding Analysis',
      icon: GitBranch,
      description: 'Comprehensive inbreeding assessment and management tools',
      status: 'Available',
      color: 'slate',
      features: ['Inbreeding coefficients', 'ROH analysis', 'Demographic history', 'Management recommendations']
    },
    {
      id: 'ai-genomic-model',
      name: 'AI Genomic Model',
      icon: Lightbulb,
      description: 'Advanced AI models for genomic analysis and prediction',
      status: 'Available',
      color: 'teal',
      features: ['Deep learning models', 'Multi-trait prediction', 'Model interpretability', 'Automated insights']
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-8">
              <div className="flex items-center space-x-4 mb-4">
                <div className="p-3 bg-blue-600 rounded-lg">
                  <Activity className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Genomic Intelligence Platform</h1>
                  <p className="text-gray-600 text-lg">Advanced genomic analysis and breeding optimization tools</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <Database className="h-8 w-8 text-blue-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">SNP Analysis</h3>
                  <p className="text-sm text-gray-600">Advanced SNP panel building and analysis</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-purple-200">
                  <Brain className="h-8 w-8 text-purple-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">AI Insights</h3>
                  <p className="text-sm text-gray-600">Machine learning-powered breeding recommendations</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-green-200">
                  <TrendingUp className="h-8 w-8 text-green-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Genomic Trends</h3>
                  <p className="text-sm text-gray-600">Monitor genetic progress over time</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-orange-200">
                  <Users className="h-8 w-8 text-orange-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Relationship Analysis</h3>
                  <p className="text-sm text-gray-600">Comprehensive kinship and parentage analysis</p>
                </div>
              </div>
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tabs.filter(tab => tab.id !== 'overview').map(tab => (
                <div 
                  key={tab.id}
                  className={`bg-white rounded-xl p-6 border-2 border-${tab.color}-100 hover:border-${tab.color}-200 transition-all duration-200 cursor-pointer`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <div className="flex items-center justify-between mb-4">
                    <tab.icon className={`h-8 w-8 text-${tab.color}-600`} />
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      tab.status === 'Available' ? 'bg-green-100 text-green-800' :
                      tab.status === 'Beta' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {tab.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{tab.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{tab.description}</p>
                  <div className="space-y-1">
                    {tab.features.slice(0, 3).map((feature, index) => (
                      <div key={index} className="flex items-center text-xs text-gray-500">
                        <div className={`w-1 h-1 rounded-full bg-${tab.color}-400 mr-2`}></div>
                        {feature}
                      </div>
                    ))}
                    {tab.features.length > 3 && (
                      <div className="text-xs text-gray-400">
                        +{tab.features.length - 3} more features
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'breeding-index':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Breeding Index Dashboard</h2>
              <p className="text-gray-600 mt-1">
                Central decision-making hub with genomic breeding scores and AI-powered recommendations
              </p>
            </div>
            <BreedingIndexDashboard />
          </div>
        );

      case 'phenotype-genotype':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Phenotype-Genotype Explorer</h2>
              <p className="text-gray-600 mt-1">
                Advanced GWAS analysis with AI-powered interpretation and SNP-trait correlation exploration
              </p>
            </div>
            <PhenotypeGenotypeExplorer />
          </div>
        );

      case 'genomic-traceability':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic Traceability & Carrier Risk Matrix</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive carrier detection and genetic health management for breeding programs
              </p>
            </div>
            <GenomicTraceability />
          </div>
        );

      case 'genetic-merit-builder':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">SNP Health Index Builder & Genetic Merit Scorer</h2>
              <p className="text-gray-600 mt-1">
                Design custom genetic indices and calculate merit scores to rank animals by genetic potential
              </p>
            </div>
            <GeneticMeritBuilder />
          </div>
        );

      case 'genomic-phenotype-concordance':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic-Phenotypic Concordance Analyzer</h2>
              <p className="text-gray-600 mt-1">
                Statistical analysis comparing genomic predictions to observed traits with heritability estimation and model improvement suggestions
              </p>
            </div>
            <GenomicPhenotypeConcordance />
          </div>
        );

      case 'snp-panel-optimizer':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Dynamic SNP Panel Optimizer</h2>
              <p className="text-gray-600 mt-1">
                Dynamically optimize SNP panels by evaluating contributions, pruning weak markers, and suggesting high-impact additions
              </p>
            </div>
            <SNPPanelOptimizer />
          </div>
        );

      case 'genetic-trend-dashboard':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genetic Trend Dashboard</h2>
              <p className="text-gray-600 mt-1">
                Monitor genetic improvement and variation over time for traits under selection with AI commentary and insights
              </p>
            </div>
            <GeneticTrendDashboard />
          </div>
        );

      case 'genomic-diversity-matrix':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic Diversity Matrix & Inbreeding Estimator</h2>
              <p className="text-gray-600 mt-1">
                Population genomic diversity visualization, inbreeding coefficient estimation, and AI-powered breeding guidance
              </p>
            </div>
            <GenomicDiversityMatrix />
          </div>
        );

      case 'trait-explorer':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic Trait Explorer</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive trait-focused genomic analysis with SNP associations, effect visualization, and AI-powered breeding insights
              </p>
            </div>
            <GenomicTraitExplorer />
          </div>
        );

      case 'marker-effect-simulator':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Marker Effect Simulator</h2>
              <p className="text-gray-600 mt-1">
                Interactive simulation tool to model genetic effects of specific SNPs on phenotypes with virtual breeding scenarios
              </p>
            </div>
            <MarkerEffectSimulator userRole="researcher" />
          </div>
        );

      case 'snp-panel':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">SNP Panel Builder</h2>
              <p className="text-gray-600 mt-1">
                Build and optimize custom SNP panels for genomic analysis
              </p>
            </div>
            <SNPPanelBuilderWrapper />
          </div>
        );

      case 'parent-finder':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Parent Finder</h2>
              <p className="text-gray-600 mt-1">
                AI-powered parentage assignment using genomic relationship analysis
              </p>
            </div>
            <ParentFinder />
          </div>
        );

      case 'kinship-analysis':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Kinship Analysis</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive genomic relationship analysis with multiple algorithms
              </p>
            </div>
            <KinshipAnalysis />
          </div>
        );

      case 'family-tree':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Family Tree Visualization</h2>
              <p className="text-gray-600 mt-1">
                AI-enhanced family trees with genomic ancestry tracing and breeding insights
              </p>
            </div>
            <FamilyTreeVisualization />
          </div>
        );

      case 'quality-control':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Quality Control Dashboard</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive QC pipeline for genomic data validation and filtering
              </p>
            </div>
            <QualityControlDashboard />
          </div>
        );

      case 'grm-builder':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic Relationship Matrix Builder</h2>
              <p className="text-gray-600 mt-1">
                Compute and visualize genomic relationships using the VanRaden method
              </p>
            </div>
            <GRMBuilder />
          </div>
        );

      case 'phenotype-catalog':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Phenotype Catalog & GWAS Analysis</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive phenotypic trait management, measurement recording, and genome-wide association studies
              </p>
            </div>
            <PhenotypeCatalog />
          </div>
        );

      case 'heritability-estimator':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Heritability Estimator</h2>
              <p className="text-gray-600 mt-1">
                SNP-based heritability estimation using REML analysis with GRM and phenotype integration
              </p>
            </div>
            <HeritabilityEstimator />
          </div>
        );

      case 'diversity-dashboard':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic Diversity Dashboard</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive genetic diversity analysis with population structure, inbreeding assessment, and AI-powered breeding guidance
              </p>
            </div>
            <GenomicDiversityDashboard />
          </div>
        );

      case 'snp-datasets':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">SNP Panel Datasets</h2>
              <p className="text-gray-600 mt-1">
                Manage and analyze large-scale SNP datasets with cloud integration and batch processing
              </p>
            </div>
            <SNPPanelDatasets />
          </div>
        );

      case 'population-pca':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Population PCA Analysis</h2>
              <p className="text-gray-600 mt-1">
                Principal component analysis for population structure visualization and ancestry inference
              </p>
            </div>
            <PopulationPCA />
          </div>
        );

      case 'gwas-analysis':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">GWAS Analysis</h2>
              <p className="text-gray-600 mt-1">
                Genome-wide association studies for trait mapping with Manhattan plots and candidate gene identification
              </p>
            </div>
            <GWASAnalysis />
          </div>
        );

      case 'genomic-prediction':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Genomic Prediction</h2>
              <p className="text-gray-600 mt-1">
                Machine learning models for genomic breeding value prediction with cross-validation and accuracy metrics
              </p>
            </div>
            <GenomicPrediction />
          </div>
        );

      case 'breeding-optimization':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Breeding Optimization</h2>
              <p className="text-gray-600 mt-1">
                AI-powered breeding strategies and optimal mate selection for maximizing genetic gain
              </p>
            </div>
            <BreedingOptimization />
          </div>
        );

      case 'inbreeding-analysis':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">Inbreeding Analysis</h2>
              <p className="text-gray-600 mt-1">
                Comprehensive inbreeding assessment with ROH analysis and management recommendations
              </p>
            </div>
            <InbreedingAnalysis />
          </div>
        );

      case 'ai-genomic-model':
        return (
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-2xl font-bold text-gray-900">AI Genomic Models</h2>
              <p className="text-gray-600 mt-1">
                Advanced AI models for genomic analysis with deep learning, multi-trait prediction, and model interpretability
              </p>
            </div>
            <AIGenomicModel />
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <div className="p-4 bg-gray-100 rounded-full inline-block mb-4">
              <Lightbulb className="h-12 w-12 text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Feature Coming Soon</h3>
            <p className="text-gray-600 mb-4">
              This advanced genomic analysis feature is currently under development.
            </p>
            <p className="text-sm text-gray-500">
              Expected availability: Q2 2025
            </p>
          </div>
        );
    }
  };

  return (
    <GenomicProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center space-x-6 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? `bg-${tab.color}-100 text-${tab.color}-700`
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span className="font-medium">{tab.name}</span>
                  {tab.status !== 'Available' && (
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      tab.status === 'Beta' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {tab.status}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-8">
          {renderTabContent()}
        </div>
      </div>
    </GenomicProvider>
  );
};

export default GenomicIntelligencePage; 