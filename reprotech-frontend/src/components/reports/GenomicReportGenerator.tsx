import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Download, 
  BarChart3, 
  PieChart, 
  LineChart, 
  TrendingUp,
  Calendar,
  Filter,
  Settings,
  Eye,
  Printer,
  Share2,
  Save,
  Plus,
  Edit,
  Trash2,
  Copy,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronUp,
  Zap,
  Brain,
  Dna,
  Target,
  Users,
  Activity,
  Database,
  Sparkles,
  Clock,
  CheckCircle,
  AlertTriangle,
  Info,
  Grid,
  List,
  X,
  ArrowRight,
  MapPin,
  Tag,
  Star,
  Building,
  Layers,
  Shield,
  Award,
  TrendingDown,
  Hash,
  Microscope,
  FlaskConical,
  TestTube,
  Beaker
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useNotifications } from '@/hooks/useNotifications';
import { genomicService } from '@/services/genomics/genomicService';
import { globalSearchService } from '@/services/globalSearchService';

// Report Types
export interface GenomicReport {
  id: string;
  title: string;
  description: string;
  type: ReportType;
  template: ReportTemplate;
  parameters: ReportParameters;
  data: any[];
  metadata: ReportMetadata;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  status: ReportStatus;
  schedule?: ReportSchedule;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: ReportCategory;
  sections: ReportSection[];
  charts: ChartConfiguration[];
  filters: FilterConfiguration[];
  exportFormats: ExportFormat[];
}

export interface ReportSection {
  id: string;
  title: string;
  type: SectionType;
  content: any;
  order: number;
  visible: boolean;
  configuration?: any;
}

export interface ChartConfiguration {
  id: string;
  type: ChartType;
  title: string;
  dataSource: string;
  xAxis: string;
  yAxis: string;
  groupBy?: string;
  filters?: any;
  styling?: ChartStyling;
}

export interface FilterConfiguration {
  id: string;
  field: string;
  label: string;
  type: FilterType;
  options?: any[];
  defaultValue?: any;
  required: boolean;
}

export interface ReportParameters {
  species?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  animals?: string[];
  panels?: string[];
  traits?: string[];
  analysisTypes?: string[];
  qualityThresholds?: {
    callRate?: number;
    maf?: number;
    hwe?: number;
  };
  includeGraphics?: boolean;
  includeStatistics?: boolean;
  includeRawData?: boolean;
  groupBy?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
}

export interface ReportMetadata {
  totalRecords: number;
  generationTime: number;
  dataQuality: number;
  lastDataUpdate: string;
  version: string;
  tags: string[];
  permissions: string[];
  fileSize?: number;
  pageCount?: number;
}

export type ReportType = 'genomic_analysis' | 'kinship_analysis' | 'phenotype_analysis' | 'breeding_report' | 'quality_control' | 'population_genetics' | 'trait_association' | 'custom';
export type ReportCategory = 'genomics' | 'breeding' | 'quality' | 'population' | 'trait' | 'kinship' | 'custom';
export type SectionType = 'summary' | 'table' | 'chart' | 'text' | 'image' | 'raw_data' | 'statistics';
export type ChartType = 'bar' | 'line' | 'pie' | 'scatter' | 'heatmap' | 'histogram' | 'box' | 'violin';
export type FilterType = 'text' | 'select' | 'multiselect' | 'date' | 'number' | 'range' | 'boolean';
export type ExportFormat = 'PDF' | 'Excel' | 'CSV' | 'JSON' | 'HTML' | 'PowerPoint';
export type ReportStatus = 'draft' | 'generating' | 'completed' | 'failed' | 'scheduled';

export interface ReportSchedule {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  time: string;
  recipients: string[];
  nextRun?: string;
}

export interface ChartStyling {
  colors: string[];
  width?: number;
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  showAxes?: boolean;
  fontSize?: number;
}

interface GenomicReportGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  initialTemplate?: string;
  initialParameters?: ReportParameters;
  className?: string;
}

// Pre-defined report templates
const GENOMIC_REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'genomic_overview',
    name: 'Genomic Overview Report',
    description: 'Comprehensive overview of genomic data including SNP statistics, quality metrics, and population structure',
    category: 'genomics',
    sections: [
      {
        id: 'summary',
        title: 'Executive Summary',
        type: 'summary',
        content: null,
        order: 1,
        visible: true
      },
      {
        id: 'quality_metrics',
        title: 'Quality Control Metrics',
        type: 'table',
        content: null,
        order: 2,
        visible: true
      },
      {
        id: 'population_structure',
        title: 'Population Structure',
        type: 'chart',
        content: null,
        order: 3,
        visible: true
      },
      {
        id: 'snp_statistics',
        title: 'SNP Statistics',
        type: 'statistics',
        content: null,
        order: 4,
        visible: true
      }
    ],
    charts: [
      {
        id: 'call_rate_distribution',
        type: 'histogram',
        title: 'Call Rate Distribution',
        dataSource: 'genotypes',
        xAxis: 'callRate',
        yAxis: 'count',
        styling: {
          colors: ['#3B82F6'],
          showLegend: false,
          showGrid: true
        }
      },
      {
        id: 'maf_spectrum',
        type: 'bar',
        title: 'Minor Allele Frequency Spectrum',
        dataSource: 'snps',
        xAxis: 'mafBin',
        yAxis: 'count',
        styling: {
          colors: ['#10B981'],
          showLegend: false,
          showGrid: true
        }
      }
    ],
    filters: [
      {
        id: 'species',
        field: 'species',
        label: 'Species',
        type: 'multiselect',
        options: ['BOVINE', 'EQUINE', 'CAMEL', 'OVINE', 'CAPRINE'],
        required: false
      },
      {
        id: 'date_range',
        field: 'dateRange',
        label: 'Date Range',
        type: 'date',
        required: false
      },
      {
        id: 'quality_threshold',
        field: 'qualityThresholds.callRate',
        label: 'Minimum Call Rate',
        type: 'number',
        defaultValue: 0.9,
        required: false
      }
    ],
    exportFormats: ['PDF', 'Excel', 'HTML']
  },
  {
    id: 'kinship_analysis',
    name: 'Kinship Analysis Report',
    description: 'Detailed kinship analysis with relationship matrices, family trees, and inbreeding coefficients',
    category: 'kinship',
    sections: [
      {
        id: 'kinship_matrix',
        title: 'Kinship Matrix',
        type: 'chart',
        content: null,
        order: 1,
        visible: true
      },
      {
        id: 'relationship_summary',
        title: 'Relationship Summary',
        type: 'table',
        content: null,
        order: 2,
        visible: true
      },
      {
        id: 'inbreeding_analysis',
        title: 'Inbreeding Analysis',
        type: 'statistics',
        content: null,
        order: 3,
        visible: true
      }
    ],
    charts: [
      {
        id: 'kinship_heatmap',
        type: 'heatmap',
        title: 'Kinship Coefficient Heatmap',
        dataSource: 'kinship',
        xAxis: 'animal1',
        yAxis: 'animal2',
        styling: {
          colors: ['#FEF3C7', '#F59E0B', '#D97706'],
          showLegend: true,
          showGrid: false
        }
      },
      {
        id: 'inbreeding_distribution',
        type: 'violin',
        title: 'Inbreeding Coefficient Distribution',
        dataSource: 'inbreeding',
        xAxis: 'species',
        yAxis: 'coefficient',
        styling: {
          colors: ['#EF4444'],
          showLegend: false,
          showGrid: true
        }
      }
    ],
    filters: [
      {
        id: 'animals',
        field: 'animals',
        label: 'Select Animals',
        type: 'multiselect',
        required: true
      },
      {
        id: 'kinship_threshold',
        field: 'kinshipThreshold',
        label: 'Kinship Threshold',
        type: 'number',
        defaultValue: 0.1,
        required: false
      }
    ],
    exportFormats: ['PDF', 'Excel', 'PowerPoint']
  },
  {
    id: 'breeding_report',
    name: 'Breeding Value Report',
    description: 'Estimated breeding values, genetic trends, and breeding recommendations',
    category: 'breeding',
    sections: [
      {
        id: 'breeding_values',
        title: 'Estimated Breeding Values',
        type: 'table',
        content: null,
        order: 1,
        visible: true
      },
      {
        id: 'genetic_trends',
        title: 'Genetic Trends',
        type: 'chart',
        content: null,
        order: 2,
        visible: true
      },
      {
        id: 'breeding_recommendations',
        title: 'Breeding Recommendations',
        type: 'text',
        content: null,
        order: 3,
        visible: true
      }
    ],
    charts: [
      {
        id: 'breeding_trend',
        type: 'line',
        title: 'Genetic Trend Over Time',
        dataSource: 'breeding_values',
        xAxis: 'year',
        yAxis: 'value',
        groupBy: 'trait',
        styling: {
          colors: ['#8B5CF6', '#06B6D4', '#10B981'],
          showLegend: true,
          showGrid: true
        }
      },
      {
        id: 'breeding_value_distribution',
        type: 'box',
        title: 'Breeding Value Distribution by Trait',
        dataSource: 'breeding_values',
        xAxis: 'trait',
        yAxis: 'value',
        styling: {
          colors: ['#F59E0B'],
          showLegend: false,
          showGrid: true
        }
      }
    ],
    filters: [
      {
        id: 'traits',
        field: 'traits',
        label: 'Traits',
        type: 'multiselect',
        options: ['milk_yield', 'growth_rate', 'fertility', 'disease_resistance'],
        required: true
      },
      {
        id: 'generation',
        field: 'generation',
        label: 'Generation',
        type: 'range',
        required: false
      }
    ],
    exportFormats: ['PDF', 'Excel', 'CSV']
  },
  {
    id: 'quality_control',
    name: 'Quality Control Report',
    description: 'Comprehensive quality control analysis including sample QC, SNP QC, and data validation',
    category: 'quality',
    sections: [
      {
        id: 'sample_qc',
        title: 'Sample Quality Control',
        type: 'table',
        content: null,
        order: 1,
        visible: true
      },
      {
        id: 'snp_qc',
        title: 'SNP Quality Control',
        type: 'chart',
        content: null,
        order: 2,
        visible: true
      },
      {
        id: 'validation_results',
        title: 'Validation Results',
        type: 'statistics',
        content: null,
        order: 3,
        visible: true
      }
    ],
    charts: [
      {
        id: 'call_rate_by_sample',
        type: 'scatter',
        title: 'Call Rate by Sample',
        dataSource: 'samples',
        xAxis: 'sampleId',
        yAxis: 'callRate',
        styling: {
          colors: ['#3B82F6'],
          showLegend: false,
          showGrid: true
        }
      },
      {
        id: 'maf_hwe_plot',
        type: 'scatter',
        title: 'MAF vs HWE p-value',
        dataSource: 'snps',
        xAxis: 'maf',
        yAxis: 'hwe_pvalue',
        styling: {
          colors: ['#EF4444'],
          showLegend: false,
          showGrid: true
        }
      }
    ],
    filters: [
      {
        id: 'min_call_rate',
        field: 'qualityThresholds.callRate',
        label: 'Minimum Call Rate',
        type: 'number',
        defaultValue: 0.85,
        required: false
      },
      {
        id: 'min_maf',
        field: 'qualityThresholds.maf',
        label: 'Minimum MAF',
        type: 'number',
        defaultValue: 0.01,
        required: false
      },
      {
        id: 'hwe_threshold',
        field: 'qualityThresholds.hwe',
        label: 'HWE p-value Threshold',
        type: 'number',
        defaultValue: 0.001,
        required: false
      }
    ],
    exportFormats: ['PDF', 'Excel', 'HTML']
  },
  {
    id: 'population_genetics',
    name: 'Population Genetics Report',
    description: 'Population structure analysis, genetic diversity metrics, and phylogenetic relationships',
    category: 'population',
    sections: [
      {
        id: 'population_structure',
        title: 'Population Structure',
        type: 'chart',
        content: null,
        order: 1,
        visible: true
      },
      {
        id: 'diversity_metrics',
        title: 'Genetic Diversity Metrics',
        type: 'statistics',
        content: null,
        order: 2,
        visible: true
      },
      {
        id: 'phylogenetic_analysis',
        title: 'Phylogenetic Analysis',
        type: 'chart',
        content: null,
        order: 3,
        visible: true
      }
    ],
    charts: [
      {
        id: 'pca_plot',
        type: 'scatter',
        title: 'Principal Component Analysis',
        dataSource: 'pca',
        xAxis: 'PC1',
        yAxis: 'PC2',
        groupBy: 'population',
        styling: {
          colors: ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B'],
          showLegend: true,
          showGrid: true
        }
      },
      {
        id: 'admixture_plot',
        type: 'bar',
        title: 'Population Admixture',
        dataSource: 'admixture',
        xAxis: 'sample',
        yAxis: 'proportion',
        groupBy: 'population',
        styling: {
          colors: ['#EF4444', '#3B82F6', '#10B981'],
          showLegend: true,
          showGrid: false
        }
      }
    ],
    filters: [
      {
        id: 'populations',
        field: 'populations',
        label: 'Populations',
        type: 'multiselect',
        required: false
      },
      {
        id: 'analysis_type',
        field: 'analysisTypes',
        label: 'Analysis Type',
        type: 'multiselect',
        options: ['PCA', 'ADMIXTURE', 'FST', 'STRUCTURE'],
        required: true
      }
    ],
    exportFormats: ['PDF', 'PowerPoint', 'HTML']
  }
];

export const GenomicReportGenerator: React.FC<GenomicReportGeneratorProps> = ({
  isOpen,
  onClose,
  initialTemplate,
  initialParameters,
  className = ''
}) => {
  const { showSuccess, showError, showInfo } = useNotifications();
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [parameters, setParameters] = useState<ReportParameters>(initialParameters || {});
  const [generatedReport, setGeneratedReport] = useState<GenomicReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<'template' | 'parameters' | 'preview' | 'export'>('template');
  const [savedReports, setSavedReports] = useState<GenomicReport[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterText, setFilterText] = useState('');
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

  // Load saved reports on component mount
  useEffect(() => {
    loadSavedReports();
    if (initialTemplate) {
      const template = GENOMIC_REPORT_TEMPLATES.find(t => t.id === initialTemplate);
      if (template) {
        setSelectedTemplate(template);
        setCurrentStep('parameters');
      }
    }
  }, [initialTemplate]);

  // Load saved reports from localStorage
  const loadSavedReports = () => {
    const saved = localStorage.getItem('reprotech_genomic_reports');
    if (saved) {
      setSavedReports(JSON.parse(saved));
    }
  };

  // Save report to localStorage
  const saveReport = (report: GenomicReport) => {
    const updated = [...savedReports, report];
    setSavedReports(updated);
    localStorage.setItem('reprotech_genomic_reports', JSON.stringify(updated));
  };

  // Generate report
  const generateReport = async () => {
    if (!selectedTemplate) return;

    setIsGenerating(true);
    setCurrentStep('preview');

    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate mock data based on template
      const mockData = await generateMockData(selectedTemplate, parameters);
      
      const report: GenomicReport = {
        id: `report_${Date.now()}`,
        title: `${selectedTemplate.name} - ${new Date().toLocaleDateString()}`,
        description: selectedTemplate.description,
        type: 'genomic_analysis',
        template: selectedTemplate,
        parameters,
        data: mockData,
        metadata: {
          totalRecords: mockData.length,
          generationTime: 2000,
          dataQuality: 94.5,
          lastDataUpdate: new Date().toISOString(),
          version: '1.0.0',
          tags: ['genomics', selectedTemplate.category],
          permissions: ['view', 'export'],
          pageCount: Math.ceil(mockData.length / 20)
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'current_user',
        status: 'completed'
      };

      setGeneratedReport(report);
      showSuccess('Report generated successfully!');

    } catch (error) {
      console.error('Error generating report:', error);
      showError('Failed to generate report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate mock data for report
  const generateMockData = async (template: ReportTemplate, params: ReportParameters) => {
    const mockData = [];
    
    // Generate different types of data based on template
    switch (template.id) {
      case 'genomic_overview':
        for (let i = 0; i < 100; i++) {
          mockData.push({
            animalId: `AN-${String(i + 1).padStart(4, '0')}`,
            species: params.species?.[0] || 'BOVINE',
            callRate: 0.85 + Math.random() * 0.15,
            snpCount: Math.floor(Math.random() * 50000) + 20000,
            qualityScore: Math.floor(Math.random() * 20) + 80,
            maf: Math.random() * 0.5,
            hwe: Math.random()
          });
        }
        break;
        
      case 'kinship_analysis':
        for (let i = 0; i < 50; i++) {
          for (let j = i + 1; j < 50; j++) {
            mockData.push({
              animal1: `AN-${String(i + 1).padStart(4, '0')}`,
              animal2: `AN-${String(j + 1).padStart(4, '0')}`,
              kinshipCoefficient: Math.random() * 0.5,
              relationship: Math.random() > 0.8 ? 'related' : 'unrelated',
              confidence: Math.random() * 0.4 + 0.6
            });
          }
        }
        break;
        
      case 'breeding_report':
        const traits = params.traits || ['milk_yield', 'growth_rate', 'fertility'];
        for (let i = 0; i < 75; i++) {
          for (const trait of traits) {
            mockData.push({
              animalId: `AN-${String(i + 1).padStart(4, '0')}`,
              trait,
              breedingValue: Math.random() * 200 - 100,
              reliability: Math.random() * 0.5 + 0.5,
              rank: Math.floor(Math.random() * 75) + 1,
              year: 2020 + Math.floor(Math.random() * 5)
            });
          }
        }
        break;
        
      case 'quality_control':
        for (let i = 0; i < 200; i++) {
          mockData.push({
            sampleId: `S-${String(i + 1).padStart(5, '0')}`,
            callRate: Math.random() * 0.3 + 0.7,
            missingRate: Math.random() * 0.3,
            heterozygosity: Math.random() * 0.4 + 0.3,
            contamination: Math.random() * 0.05,
            qcStatus: Math.random() > 0.1 ? 'PASS' : 'FAIL'
          });
        }
        break;
        
      case 'population_genetics':
        for (let i = 0; i < 150; i++) {
          mockData.push({
            sampleId: `S-${String(i + 1).padStart(5, '0')}`,
            PC1: Math.random() * 40 - 20,
            PC2: Math.random() * 40 - 20,
            PC3: Math.random() * 40 - 20,
            population: ['Pop1', 'Pop2', 'Pop3', 'Pop4'][Math.floor(Math.random() * 4)],
            ancestry: {
              Pop1: Math.random(),
              Pop2: Math.random(),
              Pop3: Math.random()
            }
          });
        }
        break;
        
      default:
        // Generic genomic data
        for (let i = 0; i < 100; i++) {
          mockData.push({
            id: `item_${i}`,
            value: Math.random() * 100,
            category: ['A', 'B', 'C'][Math.floor(Math.random() * 3)],
            timestamp: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
          });
        }
    }
    
    return mockData;
  };

  // Export report
  const exportReport = async (format: ExportFormat) => {
    if (!generatedReport) return;

    try {
      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const filename = `${generatedReport.title.replace(/\s+/g, '_')}.${format.toLowerCase()}`;
      showSuccess(`Report exported as ${filename}`);
      
      // Save to saved reports
      saveReport(generatedReport);
      
    } catch (error) {
      console.error('Export error:', error);
      showError(`Failed to export report as ${format}`);
    }
  };

  // Filter templates
  const filteredTemplates = GENOMIC_REPORT_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(filterText.toLowerCase()) ||
    template.description.toLowerCase().includes(filterText.toLowerCase()) ||
    template.category.toLowerCase().includes(filterText.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm ${className}`}>
      <div className="flex items-start justify-center min-h-screen p-4 pt-12">
        <div className="w-full max-w-7xl bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[95vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-purple-50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <FileText className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Genomic Report Generator</h2>
                <p className="text-sm text-gray-600">Generate comprehensive genomic analysis reports</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {/* Step Indicator */}
              <div className="hidden sm:flex items-center space-x-2">
                {['template', 'parameters', 'preview', 'export'].map((step, index) => (
                  <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      currentStep === step
                        ? 'bg-indigo-500 text-white'
                        : index < ['template', 'parameters', 'preview', 'export'].indexOf(currentStep)
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    {index < 3 && (
                      <div className={`w-8 h-0.5 mx-1 ${
                        index < ['template', 'parameters', 'preview', 'export'].indexOf(currentStep)
                          ? 'bg-green-500'
                          : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
              
              <Button onClick={onClose} variant="outline" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Step 1: Template Selection */}
            {currentStep === 'template' && (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Choose Report Template</h3>
                  <p className="text-gray-600">Select a pre-built template or create a custom report</p>
                </div>

                {/* Search and View Controls */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex-1 max-w-md">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search templates..."
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => setViewMode('grid')}
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => setViewMode('list')}
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Templates Grid/List */}
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                  {filteredTemplates.map(template => (
                    <Card 
                      key={template.id} 
                      className={`cursor-pointer hover:shadow-lg transition-all ${
                        selectedTemplate?.id === template.id ? 'ring-2 ring-indigo-500' : ''
                      }`}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                              <FileText className="h-5 w-5 text-indigo-600" />
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {template.category}
                            </Badge>
                          </div>
                          {selectedTemplate?.id === template.id && (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          )}
                        </div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                        
                        <div className="space-y-2">
                          <div className="flex items-center text-xs text-gray-500">
                            <Layers className="h-3 w-3 mr-1" />
                            {template.sections.length} sections
                          </div>
                          <div className="flex items-center text-xs text-gray-500">
                            <BarChart3 className="h-3 w-3 mr-1" />
                            {template.charts.length} charts
                          </div>
                          <div className="flex items-center text-xs text-gray-500">
                            <Download className="h-3 w-3 mr-1" />
                            {template.exportFormats.join(', ')}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Continue Button */}
                <div className="flex justify-end mt-6">
                  <Button
                    onClick={() => setCurrentStep('parameters')}
                    disabled={!selectedTemplate}
                  >
                    Continue to Parameters
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Parameters */}
            {currentStep === 'parameters' && selectedTemplate && (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Configure Parameters</h3>
                  <p className="text-gray-600">Set parameters for {selectedTemplate.name}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Basic Parameters */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Basic Parameters</h4>
                    <div className="space-y-4">
                      {selectedTemplate.filters.map(filter => (
                        <div key={filter.id}>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            {filter.label}
                            {filter.required && <span className="text-red-500 ml-1">*</span>}
                          </label>
                          
                          {filter.type === 'multiselect' && (
                            <select
                              multiple
                              value={parameters[filter.field as keyof ReportParameters] as string[] || []}
                              onChange={(e) => setParameters({
                                ...parameters,
                                [filter.field]: Array.from(e.target.selectedOptions, option => option.value)
                              })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              {filter.options?.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          )}
                          
                          {filter.type === 'date' && (
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="date"
                                value={parameters.dateRange?.start || ''}
                                onChange={(e) => setParameters({
                                  ...parameters,
                                  dateRange: { ...parameters.dateRange, start: e.target.value }
                                })}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              />
                              <input
                                type="date"
                                value={parameters.dateRange?.end || ''}
                                onChange={(e) => setParameters({
                                  ...parameters,
                                  dateRange: { ...parameters.dateRange, end: e.target.value }
                                })}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              />
                            </div>
                          )}
                          
                          {filter.type === 'number' && (
                            <input
                              type="number"
                              step="0.01"
                              value={parameters[filter.field as keyof ReportParameters] as number || filter.defaultValue || ''}
                              onChange={(e) => setParameters({
                                ...parameters,
                                [filter.field]: parseFloat(e.target.value) || 0
                              })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Advanced Options */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Advanced Options</h4>
                      <Button
                        onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                        variant="ghost"
                        size="sm"
                      >
                        {showAdvancedOptions ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                    
                    {showAdvancedOptions && (
                      <div className="space-y-4">
                        <div>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={parameters.includeGraphics !== false}
                              onChange={(e) => setParameters({
                                ...parameters,
                                includeGraphics: e.target.checked
                              })}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">Include Graphics</span>
                          </label>
                        </div>
                        
                        <div>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={parameters.includeStatistics !== false}
                              onChange={(e) => setParameters({
                                ...parameters,
                                includeStatistics: e.target.checked
                              })}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">Include Statistics</span>
                          </label>
                        </div>
                        
                        <div>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={parameters.includeRawData === true}
                              onChange={(e) => setParameters({
                                ...parameters,
                                includeRawData: e.target.checked
                              })}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">Include Raw Data</span>
                          </label>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Record Limit
                          </label>
                          <input
                            type="number"
                            value={parameters.limit || 1000}
                            onChange={(e) => setParameters({
                              ...parameters,
                              limit: parseInt(e.target.value) || 1000
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                  <Button
                    onClick={() => setCurrentStep('template')}
                    variant="outline"
                  >
                    Back to Templates
                  </Button>
                  <Button
                    onClick={generateReport}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate Report
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Preview */}
            {currentStep === 'preview' && generatedReport && (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Report Preview</h3>
                  <p className="text-gray-600">{generatedReport.title}</p>
                </div>

                {/* Report Metadata */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {generatedReport.metadata.totalRecords.toLocaleString()}
                    </div>
                    <div className="text-sm text-blue-600">Total Records</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {generatedReport.metadata.dataQuality}%
                    </div>
                    <div className="text-sm text-green-600">Data Quality</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {generatedReport.metadata.generationTime}ms
                    </div>
                    <div className="text-sm text-purple-600">Generation Time</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {generatedReport.metadata.pageCount}
                    </div>
                    <div className="text-sm text-orange-600">Pages</div>
                  </div>
                </div>

                {/* Data Preview */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-medium text-gray-900 mb-4">Data Preview</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          {generatedReport.data.length > 0 && Object.keys(generatedReport.data[0]).map(key => (
                            <th key={key} className="text-left py-2 px-4 font-medium text-gray-900">
                              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {generatedReport.data.slice(0, 10).map((row, index) => (
                          <tr key={index} className="border-b border-gray-100">
                            {Object.values(row).map((value, cellIndex) => (
                              <td key={cellIndex} className="py-2 px-4 text-gray-600">
                                {typeof value === 'number' ? value.toFixed(3) : String(value)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {generatedReport.data.length > 10 && (
                    <div className="mt-4 text-sm text-gray-500 text-center">
                      Showing 10 of {generatedReport.data.length} records
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                  <Button
                    onClick={() => setCurrentStep('parameters')}
                    variant="outline"
                  >
                    Back to Parameters
                  </Button>
                  <Button
                    onClick={() => setCurrentStep('export')}
                  >
                    Export Report
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Export */}
            {currentStep === 'export' && generatedReport && (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Export Report</h3>
                  <p className="text-gray-600">Choose export format and download your report</p>
                </div>

                {/* Export Options */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {selectedTemplate?.exportFormats.map(format => (
                    <Card key={format} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                              <Download className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{format}</div>
                              <div className="text-sm text-gray-500">
                                {format === 'PDF' && 'Portable Document Format'}
                                {format === 'Excel' && 'Microsoft Excel Spreadsheet'}
                                {format === 'CSV' && 'Comma Separated Values'}
                                {format === 'JSON' && 'JavaScript Object Notation'}
                                {format === 'HTML' && 'HyperText Markup Language'}
                                {format === 'PowerPoint' && 'Microsoft PowerPoint'}
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={() => exportReport(format)}
                            variant="outline"
                            size="sm"
                          >
                            Export
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Report Summary */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div className="font-medium text-green-800">Report Generated Successfully</div>
                  </div>
                  <div className="text-sm text-green-700">
                    Your {generatedReport.template.name} is ready for export. The report contains {generatedReport.metadata.totalRecords} records with {generatedReport.metadata.dataQuality}% data quality.
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between">
                  <Button
                    onClick={() => setCurrentStep('preview')}
                    variant="outline"
                  >
                    Back to Preview
                  </Button>
                  <Button
                    onClick={() => {
                      setCurrentStep('template');
                      setSelectedTemplate(null);
                      setGeneratedReport(null);
                      setParameters({});
                    }}
                    variant="outline"
                  >
                    Generate Another Report
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 