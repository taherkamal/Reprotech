import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  FileText, 
  Settings,
  Users,
  Brain,
  TreePine,
  Shield,
  BarChart3,
  Activity,
  Dna,
  CheckCircle,
  AlertTriangle,
  Info,
  Star,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Building,
  Award,
  Target,
  Zap,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Copy,
  Share2,
  Lock,
  Unlock,
  QrCode,
  Image,
  Palette,
  Save,
  Upload,
  Clock,
  User,
  HardDrive,
  Cpu,
  Database,
  Network,
  Gauge,
  TrendingUp,
  TrendingDown,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  AlertCircle,
  Loader2,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  FilePlus,
  FileCheck,
  Bookmark,
  Tag,
  Flag,
  Hash,
  Grid,
  List,
  Layout,
  Maximize2,
  Minimize2,
  RotateCcw,
  Navigation,
  Compass,
  Map,
  Globe,
  Layers,
  Focus,
  Crosshair,
  ScanLine,
  Radar,
  Satellite,
  Wifi,
  Signal,
  Bluetooth,
  Radio,
  Smartphone,
  Monitor,
  Printer,
  Camera,
  Video,
  Mic,
  Volume2,
  Play,
  Pause,
  Stop,
  SkipForward,
  SkipBack,
  FastForward,
  Rewind
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useGenomics } from '@/context/GenomicContext';
import { 
  AnimalGenomicProfile,
  SNPProfileSummary,
  KinshipProfile,
  ParentageProfile,
  GenomicPredictionProfile,
  QualityControlProfile,
  FamilyTreeNode,
  AIGenomicSummary,
  GenomicReportContent,
  ReportGenerationOptions,
  ReportGenerationRequest,
  ReportGenerationResult,
  ReportTemplate,
  ReportAnalytics
} from '@/shared/types/genomics';

interface GenomicReportGeneratorProps {
  className?: string;
}

const GenomicReportGenerator: React.FC<GenomicReportGeneratorProps> = ({ className = '' }) => {
  const { 
    selectedAnimals,
    genotypeData,
    phenotypeData,
    availableTraits,
    gwasResults,
    loading,
    errors 
  } = useGenomics();

  // State management
  const [selectedAnimalIds, setSelectedAnimalIds] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState<'single' | 'multiple'>('single');
  const [activeTab, setActiveTab] = useState<'selection' | 'content' | 'customization' | 'preview' | 'templates'>('selection');

  // Animal selection filters
  const [animalFilters, setAnimalFilters] = useState({
    species: 'all',
    birthYear: 'all',
    genotypeAvailable: true,
    panelInclusion: 'all',
    animalType: 'all',
    searchTerm: ''
  });

  // Report content options
  const [reportSections, setReportSections] = useState({
    animalInfo: true,
    snpSummary: true,
    kinshipAnalysis: true,
    parentageAnalysis: true,
    snpPanelResults: true,
    genomicPredictions: true,
    familyTree: true,
    qualityControl: true,
    aiSummary: false
  });

  // Report customization options
  const [customizationOptions, setCustomizationOptions] = useState({
    includeLogo: true,
    includeQRCode: true,
    colorTheme: 'blue' as 'blue' | 'green' | 'purple' | 'professional',
    reportTitle: '',
    footer: '',
    watermark: ''
  });

  // Privacy and distribution options
  const [privacyOptions, setPrivacyOptions] = useState({
    anonymizeData: false,
    excludeSensitiveInfo: false,
    redactOwnerInfo: false
  });

  const [distributionOptions, setDistributionOptions] = useState({
    emailRecipients: [] as string[],
    generateShareLink: false,
    expirationDate: ''
  });

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationResults, setGenerationResults] = useState<ReportGenerationResult[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>(['pdf']);

  // Templates state
  const [availableTemplates, setAvailableTemplates] = useState<ReportTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [templateMode, setTemplateMode] = useState<'create' | 'edit' | 'use'>('use');

  // Mock data for demonstration
  const mockAnimals: AnimalGenomicProfile[] = useMemo(() => [
    {
      animalId: 'AN-001',
      internalNumber: 'RT-001',
      name: 'Elite Donor A',
      species: 'BOVINE',
      sex: 'Female',
      breed: 'Holstein',
      dateOfBirth: '2019-03-15',
      animalType: 'Donor',
      ownerInfo: {
        name: 'Premium Genetics Farm',
        contact: '+1-555-0123',
        farm: 'Elite Dairy Ranch'
      },
      registrationNumber: 'HOL-2019-001',
      microchipId: 'ISO-11784-001'
    },
    {
      animalId: 'AN-002',
      internalNumber: 'RT-002',
      name: 'Champion Bull B',
      species: 'BOVINE',
      sex: 'Male',
      breed: 'Angus',
      dateOfBirth: '2018-08-22',
      animalType: 'Breeding',
      ownerInfo: {
        name: 'Superior Breeding Co.',
        contact: '+1-555-0124',
        farm: 'Excellence Beef Farm'
      },
      registrationNumber: 'ANG-2018-002',
      microchipId: 'ISO-11784-002'
    },
    {
      animalId: 'AN-003',
      internalNumber: 'RT-003',
      name: 'Research Subject C',
      species: 'BOVINE',
      sex: 'Female',
      breed: 'Jersey',
      dateOfBirth: '2020-01-10',
      animalType: 'Research',
      ownerInfo: {
        name: 'University Research Center',
        contact: '+1-555-0125',
        farm: 'Academic Research Facility'
      },
      registrationNumber: 'JER-2020-003',
      microchipId: 'ISO-11784-003'
    }
  ], []);

  const mockTemplates: ReportTemplate[] = useMemo(() => [
    {
      id: 'template_001',
      name: 'Standard Breeding Report',
      description: 'Comprehensive report for breeding decisions with all genomic analyses',
      sections: ['animalInfo', 'snpSummary', 'kinshipAnalysis', 'parentageAnalysis', 'genomicPredictions'],
      defaultOptions: {
        format: 'pdf',
        sections: {
          animalInfo: true,
          snpSummary: true,
          kinshipAnalysis: true,
          parentageAnalysis: true,
          snpPanelResults: false,
          genomicPredictions: true,
          familyTree: true,
          qualityControl: false,
          aiSummary: true
        },
        customization: {
          includeLogo: true,
          includeQRCode: true,
          colorTheme: 'blue',
          reportTitle: 'Breeding Genomic Analysis Report',
          footer: 'Confidential - For Breeding Purposes Only'
        },
        privacy: {
          anonymizeData: false,
          excludeSensitiveInfo: false,
          redactOwnerInfo: false
        },
        distribution: {
          emailRecipients: [],
          generateShareLink: false
        }
      },
      category: 'breeding',
      isPublic: true,
      createdBy: 'system',
      createdAt: '2024-01-01T00:00:00Z',
      usageCount: 247
    },
    {
      id: 'template_002',
      name: 'Research Analysis Report',
      description: 'Detailed scientific report for research publications and studies',
      sections: ['animalInfo', 'snpSummary', 'qualityControl', 'kinshipAnalysis', 'familyTree'],
      defaultOptions: {
        format: 'pdf',
        sections: {
          animalInfo: true,
          snpSummary: true,
          kinshipAnalysis: true,
          parentageAnalysis: true,
          snpPanelResults: true,
          genomicPredictions: false,
          familyTree: true,
          qualityControl: true,
          aiSummary: false
        },
        customization: {
          includeLogo: false,
          includeQRCode: false,
          colorTheme: 'professional',
          reportTitle: 'Scientific Genomic Analysis',
          footer: 'For Research Use Only'
        },
        privacy: {
          anonymizeData: true,
          excludeSensitiveInfo: true,
          redactOwnerInfo: true
        },
        distribution: {
          emailRecipients: [],
          generateShareLink: false
        }
      },
      category: 'research',
      isPublic: true,
      createdBy: 'research_team',
      createdAt: '2024-01-15T00:00:00Z',
      usageCount: 89
    },
    {
      id: 'template_003',
      name: 'Health Assessment Report',
      description: 'Focus on health traits and genetic risk factors',
      sections: ['animalInfo', 'genomicPredictions', 'qualityControl', 'aiSummary'],
      defaultOptions: {
        format: 'pdf',
        sections: {
          animalInfo: true,
          snpSummary: false,
          kinshipAnalysis: false,
          parentageAnalysis: false,
          snpPanelResults: true,
          genomicPredictions: true,
          familyTree: false,
          qualityControl: true,
          aiSummary: true
        },
        customization: {
          includeLogo: true,
          includeQRCode: true,
          colorTheme: 'green',
          reportTitle: 'Genetic Health Assessment',
          footer: 'For Veterinary and Management Use'
        },
        privacy: {
          anonymizeData: false,
          excludeSensitiveInfo: false,
          redactOwnerInfo: false
        },
        distribution: {
          emailRecipients: [],
          generateShareLink: true
        }
      },
      category: 'health',
      isPublic: true,
      createdBy: 'vet_team',
      createdAt: '2024-02-01T00:00:00Z',
      usageCount: 156
    }
  ], []);

  // Filter animals based on criteria
  const filteredAnimals = useMemo(() => {
    return mockAnimals.filter(animal => {
      if (animalFilters.species !== 'all' && animal.species !== animalFilters.species) return false;
      if (animalFilters.animalType !== 'all' && animal.animalType !== animalFilters.animalType) return false;
      if (animalFilters.searchTerm && !animal.name.toLowerCase().includes(animalFilters.searchTerm.toLowerCase()) &&
          !animal.internalNumber.toLowerCase().includes(animalFilters.searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [mockAnimals, animalFilters]);

  // Handle animal selection
  const handleAnimalToggle = useCallback((animalId: string) => {
    setSelectedAnimalIds(prev => {
      const newSet = new Set(prev);
      if (selectionMode === 'single') {
        newSet.clear();
        newSet.add(animalId);
      } else {
        if (newSet.has(animalId)) {
          newSet.delete(animalId);
        } else {
          newSet.add(animalId);
        }
      }
      return newSet;
    });
  }, [selectionMode]);

  // Handle section toggle
  const handleSectionToggle = useCallback((section: keyof typeof reportSections) => {
    setReportSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  // Handle format toggle
  const handleFormatToggle = useCallback((format: string) => {
    setSelectedFormats(prev => {
      if (prev.includes(format)) {
        return prev.filter(f => f !== format);
      } else {
        return [...prev, format];
      }
    });
  }, []);

  // Generate mock report content
  const generateMockReportContent = useCallback((animalId: string): GenomicReportContent => {
    const animal = mockAnimals.find(a => a.animalId === animalId);
    if (!animal) throw new Error(`Animal ${animalId} not found`);

    const snpSummary: SNPProfileSummary = {
      totalSNPs: 45000 + Math.floor(Math.random() * 10000),
      passedQC: 42500 + Math.floor(Math.random() * 5000),
      failedQC: 2500 + Math.floor(Math.random() * 1000),
      biallelicPercent: 95.2 + Math.random() * 3,
      callRate: 0.96 + Math.random() * 0.03,
      heterozygosityRate: 0.32 + Math.random() * 0.08,
      majorAlleleFrequency: 0.68 + Math.random() * 0.15,
      platform: 'Illumina BovineSNP50',
      analysisDate: '2024-07-13',
      qualityGrade: ['Excellent', 'Good', 'Acceptable'][Math.floor(Math.random() * 3)] as any,
      panels: [
        { panelName: 'Fertility Panel', snpCount: 1250, hitRate: 98.4, predictionScore: 87.6 },
        { panelName: 'Health Panel', snpCount: 890, hitRate: 96.8, predictionScore: 92.1 },
        { panelName: 'Production Panel', snpCount: 2100, hitRate: 97.9, predictionScore: 89.3 }
      ]
    };

    const kinshipProfile: KinshipProfile = {
      closestMatches: [
        { animalId: 'AN-004', animalName: 'Related Animal D', relationship: 'Half-sibling', kinshipCoefficient: 0.25, ibdScore: 0.73, confidence: 0.95 },
        { animalId: 'AN-005', animalName: 'Related Animal E', relationship: 'Cousin', kinshipCoefficient: 0.125, ibdScore: 0.41, confidence: 0.87 },
        { animalId: 'AN-006', animalName: 'Related Animal F', relationship: 'Second Cousin', kinshipCoefficient: 0.0625, ibdScore: 0.28, confidence: 0.76 }
      ],
      clusterGroup: 'Holstein Cluster A',
      populationStructure: [
        { group: 'European Holstein', probability: 0.85 },
        { group: 'North American Holstein', probability: 0.12 },
        { group: 'Mixed Origin', probability: 0.03 }
      ],
      inbreedingCoefficient: 0.045,
      averageKinship: 0.156
    };

    const parentageProfile: ParentageProfile = {
      assignedSire: {
        animalId: 'AN-SIRE-001',
        animalName: 'Champion Sire Alpha',
        confidence: 0.98,
        method: 'SNP'
      },
      assignedDam: {
        animalId: 'AN-DAM-001',
        animalName: 'Elite Dam Beta',
        confidence: 0.96,
        method: 'Combined'
      },
      conflicts: [
        {
          type: 'sire_mismatch',
          description: 'Pedigree record conflicts with SNP-based assignment',
          severity: 'warning'
        }
      ],
      alternativeCandidates: [
        { animalId: 'AN-ALT-001', animalName: 'Alternative Sire Gamma', relationship: 'potential_sire', likelihood: 0.23 }
      ]
    };

    const genomicPredictions: GenomicPredictionProfile = {
      traitPredictions: [
        { traitName: 'Milk Yield', predictedValue: 12450, reliability: 0.89, unit: 'kg/lactation', percentile: 85, breedAverage: 10200, genomicAccuracy: 0.76 },
        { traitName: 'Fat %', predictedValue: 3.85, reliability: 0.82, unit: '%', percentile: 78, breedAverage: 3.60, genomicAccuracy: 0.71 },
        { traitName: 'Protein %', predictedValue: 3.42, reliability: 0.79, unit: '%', percentile: 72, breedAverage: 3.20, genomicAccuracy: 0.68 },
        { traitName: 'SCS', predictedValue: 2.45, reliability: 0.75, unit: 'score', percentile: 82, breedAverage: 2.80, genomicAccuracy: 0.65 }
      ],
      riskScores: [
        { condition: 'Mastitis Susceptibility', riskLevel: 'Low', probability: 0.15, carrierStatus: 'Clear', recommendations: ['Monitor udder health', 'Standard prevention protocol'] },
        { condition: 'Fertility Issues', riskLevel: 'Medium', probability: 0.35, recommendations: ['Enhanced reproductive monitoring', 'Nutritional support during breeding'] }
      ],
      breedingValue: {
        totalMeritIndex: 2847,
        rank: 156,
        percentile: 92,
        components: [
          { trait: 'Milk', contribution: 1240, weight: 0.35 },
          { trait: 'Fat', contribution: 487, weight: 0.20 },
          { trait: 'Protein', contribution: 623, weight: 0.25 },
          { trait: 'Health', contribution: 497, weight: 0.20 }
        ]
      }
    };

    const qualityControl: QualityControlProfile = {
      failedLoci: [
        { snpId: 'rs110123456', chromosome: '1', position: 12345678, reason: 'low_call_rate', severity: 'exclude' },
        { snpId: 'rs110234567', chromosome: '3', position: 23456789, reason: 'hardy_weinberg', severity: 'flag' }
      ],
      duplicateRecords: [],
      populationOutliers: [
        { metric: 'Heterozygosity Rate', value: 0.45, populationMean: 0.32, zScore: 2.8, severity: 'warning' }
      ],
      technicalFlags: [
        { flag: 'Platform Migration', description: 'Data migrated from older platform', impact: 'low', recommendation: 'Verify critical SNPs' }
      ]
    };

    const familyTree: FamilyTreeNode[] = [
      { animalId: animal.animalId, animalName: animal.name, internalNumber: animal.internalNumber, generation: 0, relationship: 'self', sex: animal.sex, hasGenotype: true },
      { animalId: 'AN-SIRE-001', animalName: 'Champion Sire Alpha', internalNumber: 'RT-SIRE-001', generation: -1, relationship: 'sire', sex: 'Male', hasGenotype: true, kinshipCoefficient: 0.5 },
      { animalId: 'AN-DAM-001', animalName: 'Elite Dam Beta', internalNumber: 'RT-DAM-001', generation: -1, relationship: 'dam', sex: 'Female', hasGenotype: true, kinshipCoefficient: 0.5 },
      { animalId: 'AN-OFF-001', animalName: 'Offspring Delta', internalNumber: 'RT-OFF-001', generation: 1, relationship: 'offspring', sex: 'Female', hasGenotype: false }
    ];

    const aiSummary: AIGenomicSummary = {
      overallAssessment: {
        geneticHealth: 'Good',
        breedingPotential: 'High',
        riskFactors: ['Moderate fertility risk', 'Minor inbreeding concern'],
        strengths: ['Superior milk production genetics', 'Excellent disease resistance', 'Strong reproductive traits'],
        recommendations: ['Ideal for milk production breeding', 'Monitor reproductive performance', 'Consider outcrossing to reduce inbreeding']
      },
      traitAnalysis: {
        productionTraits: {
          summary: 'Exceptional milk production genetics with above-average protein content',
          keyFindings: ['Top 15% for milk yield', '78th percentile for protein percentage', 'Consistent fat quality'],
          breedingAdvice: 'Highly recommended for production-focused breeding programs'
        },
        healthTraits: {
          summary: 'Generally healthy with low disease susceptibility',
          concerns: ['Moderate mastitis risk requires monitoring'],
          preventiveActions: ['Enhanced udder health protocols', 'Regular health screening']
        },
        reproductiveTraits: {
          summary: 'Good fertility potential with minor genetic risk factors',
          fertilityOutlook: 'Above average conception rates expected',
          managementTips: ['Optimize nutrition during breeding season', 'Monitor heat detection accuracy']
        }
      },
      genomicInsights: {
        uniqueVariants: [
          { variant: 'DGAT1 K232A', impact: 'Increased fat content', frequency: 0.45, significance: 'Positive for dairy production' },
          { variant: 'ABCG2 Y581S', impact: 'Protein composition', frequency: 0.23, significance: 'Enhanced protein quality' }
        ],
        populationComparison: 'This animal represents superior genetics within the Holstein population, ranking in the top 15% for production traits.',
        evolutionaryContext: 'Carries several favorable alleles that have been positively selected in modern dairy breeding programs.'
      },
      breedingRecommendations: {
        idealMates: [
          { criteria: 'High fertility bulls with complementary health traits', expectedOutcome: 'Balanced offspring with production and fertility' },
          { criteria: 'Bulls with strong udder health genetics', expectedOutcome: 'Reduced mastitis risk in daughters' }
        ],
        matingsToAvoid: [
          { criteria: 'High inbreeding coefficient partners', risk: 'Increased homozygosity and potential fertility issues' },
          { criteria: 'Bulls with poor health ratings', risk: 'Compromised disease resistance in offspring' }
        ],
        strategicAdvice: 'Focus on breeding decisions that maintain production excellence while improving health and fertility traits for long-term sustainability.'
      },
      confidence: 0.87,
      analysisDate: '2024-07-13T12:00:00Z',
      modelVersion: 'GenomicAI v3.2.1'
    };

    return {
      animalProfile: animal,
      snpSummary,
      kinshipProfile,
      parentageProfile,
      genomicPredictions,
      qualityControl,
      familyTree,
      aiSummary: reportSections.aiSummary ? aiSummary : undefined,
      reportMetadata: {
        reportId: `REP-${Date.now()}-${animalId}`,
        generatedBy: 'Genomic Report Generator v2.1',
        generatedAt: new Date().toISOString(),
        version: '2.1.0',
        sections: Object.entries(reportSections).filter(([_, enabled]) => enabled).map(([section, _]) => section),
        format: selectedFormats[0] as any,
        includedAnimals: [animalId],
        requestedBy: 'current_user',
        purpose: 'Genomic analysis and breeding decision support'
      }
    };
  }, [mockAnimals, reportSections, selectedFormats]);

  // Generate report
  const generateReport = useCallback(async () => {
    if (selectedAnimalIds.size === 0) return;

    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      const animalIds = Array.from(selectedAnimalIds);
      const results: ReportGenerationResult[] = [];

      for (let i = 0; i < animalIds.length; i++) {
        const animalId = animalIds[i];
        
        // Simulate generation progress
        setGenerationProgress((i / animalIds.length) * 100);
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Generate mock report content
        const reportContent = generateMockReportContent(animalId);
        
        // Mock file generation
        const result: ReportGenerationResult = {
          reportId: reportContent.reportMetadata.reportId,
          status: 'completed',
          progress: 100,
          downloadUrl: `/api/reports/${reportContent.reportMetadata.reportId}/download`,
          shareUrl: distributionOptions.generateShareLink ? `/share/report/${reportContent.reportMetadata.reportId}` : undefined,
          fileSize: 2048 + Math.floor(Math.random() * 1024), // KB
          generatedAt: new Date().toISOString(),
          expiresAt: distributionOptions.expirationDate || undefined,
          warnings: reportContent.qualityControl.technicalFlags.map(flag => flag.description),
          auditLog: [
            { timestamp: new Date().toISOString(), action: 'report_generated', user: 'current_user', details: `Generated for animal ${animalId}` },
            { timestamp: new Date().toISOString(), action: 'content_validated', user: 'system', details: 'All sections validated successfully' }
          ]
        };

        results.push(result);
      }

      setGenerationProgress(100);
      setGenerationResults(results);
      
    } catch (error) {
      console.error('Report generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [selectedAnimalIds, generateMockReportContent, distributionOptions]);

  // Load template
  const loadTemplate = useCallback((templateId: string) => {
    const template = availableTemplates.find(t => t.id === templateId);
    if (!template) return;

    setReportSections(template.defaultOptions.sections);
    setCustomizationOptions(template.defaultOptions.customization);
    setPrivacyOptions(template.defaultOptions.privacy);
    setDistributionOptions(template.defaultOptions.distribution);
    setSelectedFormats([template.defaultOptions.format]);
    setSelectedTemplate(templateId);
  }, [availableTemplates]);

  // Initialize templates
  useEffect(() => {
    setAvailableTemplates(mockTemplates);
  }, [mockTemplates]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Genomic Report Generator</h2>
              <p className="text-gray-600">Generate comprehensive genomic reports for animals with AI-powered insights</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-blue-50 text-blue-700">
              {selectedAnimalIds.size} Selected
            </Badge>
            <Badge variant="outline" className="bg-green-50 text-green-700">
              {Object.values(reportSections).filter(Boolean).length} Sections
            </Badge>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center border-b border-gray-200">
          {[
            { id: 'selection', name: 'Animal Selection', icon: Users, color: 'blue' },
            { id: 'content', name: 'Report Content', icon: FileText, color: 'green' },
            { id: 'customization', name: 'Customization', icon: Settings, color: 'purple' },
            { id: 'preview', name: 'Preview & Generate', icon: Eye, color: 'orange' },
            { id: 'templates', name: 'Templates', icon: Bookmark, color: 'teal' }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50`
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Animal Selection Tab */}
          {activeTab === 'selection' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Select Animals for Report Generation</h3>
                <div className="flex items-center space-x-2">
                  <select
                    value={selectionMode}
                    onChange={(e) => setSelectionMode(e.target.value as 'single' | 'multiple')}
                    className="text-sm border border-gray-300 rounded px-3 py-1"
                  >
                    <option value="single">Single Animal</option>
                    <option value="multiple">Multiple Animals</option>
                  </select>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Filter Options</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Species</label>
                    <select
                      value={animalFilters.species}
                      onChange={(e) => setAnimalFilters(prev => ({ ...prev, species: e.target.value }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="all">All Species</option>
                      <option value="BOVINE">Bovine</option>
                      <option value="OVINE">Ovine</option>
                      <option value="CAPRINE">Caprine</option>
                      <option value="EQUINE">Equine</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Animal Type</label>
                    <select
                      value={animalFilters.animalType}
                      onChange={(e) => setAnimalFilters(prev => ({ ...prev, animalType: e.target.value }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="all">All Types</option>
                      <option value="Donor">Donor</option>
                      <option value="Recipient">Recipient</option>
                      <option value="Breeding">Breeding</option>
                      <option value="Research">Research</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Birth Year</label>
                    <select
                      value={animalFilters.birthYear}
                      onChange={(e) => setAnimalFilters(prev => ({ ...prev, birthYear: e.target.value }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="all">All Years</option>
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                      <option value="2022">2022</option>
                      <option value="2021">2021</option>
                      <option value="2020">2020</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search animals..."
                        value={animalFilters.searchTerm}
                        onChange={(e) => setAnimalFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center">
                  <input
                    type="checkbox"
                    id="genotypeRequired"
                    checked={animalFilters.genotypeAvailable}
                    onChange={(e) => setAnimalFilters(prev => ({ ...prev, genotypeAvailable: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                  />
                  <label htmlFor="genotypeRequired" className="ml-2 text-sm text-gray-700">
                    Only show animals with genotype data available
                  </label>
                </div>
              </div>

              {/* Animal Selection Table */}
              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">Available Animals ({filteredAnimals.length})</h4>
                    {selectionMode === 'multiple' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedAnimalIds.size === filteredAnimals.length) {
                            setSelectedAnimalIds(new Set());
                          } else {
                            setSelectedAnimalIds(new Set(filteredAnimals.map(a => a.animalId)));
                          }
                        }}
                      >
                        {selectedAnimalIds.size === filteredAnimals.length ? 'Deselect All' : 'Select All'}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Animal</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Species</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Birth Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAnimals.map((animal, index) => (
                        <tr key={animal.animalId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3">
                            <input
                              type={selectionMode === 'single' ? 'radio' : 'checkbox'}
                              name={selectionMode === 'single' ? 'selectedAnimal' : undefined}
                              checked={selectedAnimalIds.has(animal.animalId)}
                              onChange={() => handleAnimalToggle(animal.animalId)}
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div>
                              <div className="font-medium text-gray-900">{animal.name}</div>
                              <div className="text-sm text-gray-600">{animal.internalNumber}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                              {animal.species}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="bg-green-50 text-green-700">
                              {animal.animalType}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {animal.dateOfBirth || 'N/A'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm">
                              <div className="text-gray-900">{animal.ownerInfo?.name}</div>
                              <div className="text-gray-600">{animal.ownerInfo?.farm}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                              <span className="text-sm text-green-600">Genotyped</span>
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

          {/* Report Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Select Report Sections</h3>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const allEnabled = Object.values(reportSections).every(Boolean);
                      const newSections = Object.keys(reportSections).reduce((acc, key) => {
                        acc[key as keyof typeof reportSections] = !allEnabled;
                        return acc;
                      }, {} as typeof reportSections);
                      setReportSections(newSections);
                    }}
                  >
                    {Object.values(reportSections).every(Boolean) ? 'Deselect All' : 'Select All'}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { 
                    key: 'animalInfo' as keyof typeof reportSections, 
                    name: 'Animal Information', 
                    icon: Users, 
                    description: 'Basic animal details, registration, and owner information',
                    color: 'blue',
                    essential: true
                  },
                  { 
                    key: 'snpSummary' as keyof typeof reportSections, 
                    name: 'SNP Profile Summary', 
                    icon: Dna, 
                    description: 'Total SNPs, QC results, call rates, and platform details',
                    color: 'green',
                    essential: true
                  },
                  { 
                    key: 'kinshipAnalysis' as keyof typeof reportSections, 
                    name: 'Kinship Analysis', 
                    icon: Activity, 
                    description: 'Closest genetic matches, population structure, and relationships',
                    color: 'purple',
                    essential: false
                  },
                  { 
                    key: 'parentageAnalysis' as keyof typeof reportSections, 
                    name: 'Parentage Analysis', 
                    icon: TreePine, 
                    description: 'Sire/dam assignments, confidence levels, and conflicts',
                    color: 'orange',
                    essential: false
                  },
                  { 
                    key: 'snpPanelResults' as keyof typeof reportSections, 
                    name: 'SNP Panel Results', 
                    icon: Target, 
                    description: 'Panel-specific hit rates and prediction scores',
                    color: 'indigo',
                    essential: false
                  },
                  { 
                    key: 'genomicPredictions' as keyof typeof reportSections, 
                    name: 'Genomic Predictions', 
                    icon: BarChart3, 
                    description: 'Trait predictions, breeding values, and risk assessments',
                    color: 'teal',
                    essential: true
                  },
                  { 
                    key: 'familyTree' as keyof typeof reportSections, 
                    name: 'Family Tree', 
                    icon: TreePine, 
                    description: 'Pedigree visualization with genotype availability',
                    color: 'green',
                    essential: false
                  },
                  { 
                    key: 'qualityControl' as keyof typeof reportSections, 
                    name: 'Quality Control', 
                    icon: Shield, 
                    description: 'Failed loci, technical flags, and data quality metrics',
                    color: 'red',
                    essential: false
                  },
                  { 
                    key: 'aiSummary' as keyof typeof reportSections, 
                    name: 'AI Summary & Insights', 
                    icon: Brain, 
                    description: 'AI-generated interpretations and breeding recommendations',
                    color: 'purple',
                    essential: false
                  }
                ].map((section) => {
                  const Icon = section.icon;
                  const isEnabled = reportSections[section.key];
                  
                  return (
                    <div
                      key={section.key}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        isEnabled
                          ? `border-${section.color}-500 bg-${section.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleSectionToggle(section.key)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`p-2 rounded-lg ${
                          isEnabled ? `bg-${section.color}-500` : 'bg-gray-400'
                        }`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex items-center space-x-2">
                          {section.essential && (
                            <Badge className="bg-yellow-100 text-yellow-800">Essential</Badge>
                          )}
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={() => handleSectionToggle(section.key)}
                            className={`h-4 w-4 text-${section.color}-600 border-gray-300 rounded`}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">{section.name}</h4>
                        <p className="text-sm text-gray-600">{section.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Export Format Selection */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Export Formats</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { format: 'pdf', name: 'PDF Report', icon: FileText, description: 'Formatted document' },
                    { format: 'csv', name: 'CSV Data', icon: FileSpreadsheet, description: 'Raw data export' },
                    { format: 'json', name: 'JSON', icon: Database, description: 'Structured data' },
                    { format: 'excel', name: 'Excel', icon: FileSpreadsheet, description: 'Spreadsheet format' }
                  ].map((format) => {
                    const Icon = format.icon;
                    const isSelected = selectedFormats.includes(format.format);
                    
                    return (
                      <div
                        key={format.format}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                        }`}
                        onClick={() => handleFormatToggle(format.format)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Icon className={`h-5 w-5 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleFormatToggle(format.format)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                          />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{format.name}</div>
                          <div className="text-xs text-gray-600">{format.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Customization Tab */}
          {activeTab === 'customization' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Report Customization Options</h3>

              {/* Visual Customization */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Visual Customization</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Color Theme</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { theme: 'blue', name: 'Professional Blue', class: 'bg-blue-500' },
                        { theme: 'green', name: 'Natural Green', class: 'bg-green-500' },
                        { theme: 'purple', name: 'Research Purple', class: 'bg-purple-500' },
                        { theme: 'professional', name: 'Grayscale', class: 'bg-gray-500' }
                      ].map((theme) => (
                        <div
                          key={theme.theme}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            customizationOptions.colorTheme === theme.theme
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                          onClick={() => setCustomizationOptions(prev => ({ ...prev, colorTheme: theme.theme as any }))}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`w-4 h-4 rounded ${theme.class}`}></div>
                            <span className="text-sm text-gray-900">{theme.name}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="includeLogo"
                        checked={customizationOptions.includeLogo}
                        onChange={(e) => setCustomizationOptions(prev => ({ ...prev, includeLogo: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                      />
                      <label htmlFor="includeLogo" className="ml-2 text-sm text-gray-700">Include company logo</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="includeQRCode"
                        checked={customizationOptions.includeQRCode}
                        onChange={(e) => setCustomizationOptions(prev => ({ ...prev, includeQRCode: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                      />
                      <label htmlFor="includeQRCode" className="ml-2 text-sm text-gray-700">Include QR code for online access</label>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Custom Report Title</label>
                    <input
                      type="text"
                      value={customizationOptions.reportTitle}
                      onChange={(e) => setCustomizationOptions(prev => ({ ...prev, reportTitle: e.target.value }))}
                      placeholder="Enter custom title (optional)"
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Footer Text</label>
                    <input
                      type="text"
                      value={customizationOptions.footer}
                      onChange={(e) => setCustomizationOptions(prev => ({ ...prev, footer: e.target.value }))}
                      placeholder="Enter footer text (optional)"
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Watermark</label>
                    <input
                      type="text"
                      value={customizationOptions.watermark}
                      onChange={(e) => setCustomizationOptions(prev => ({ ...prev, watermark: e.target.value }))}
                      placeholder="Enter watermark text (optional)"
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Privacy Settings */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Privacy & Security Settings</h4>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="anonymizeData"
                      checked={privacyOptions.anonymizeData}
                      onChange={(e) => setPrivacyOptions(prev => ({ ...prev, anonymizeData: e.target.checked }))}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="anonymizeData" className="ml-2 text-sm text-gray-700">
                      Anonymize animal identifiers and names
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="excludeSensitive"
                      checked={privacyOptions.excludeSensitiveInfo}
                      onChange={(e) => setPrivacyOptions(prev => ({ ...prev, excludeSensitiveInfo: e.target.checked }))}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="excludeSensitive" className="ml-2 text-sm text-gray-700">
                      Exclude sensitive breeding information
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="redactOwner"
                      checked={privacyOptions.redactOwnerInfo}
                      onChange={(e) => setPrivacyOptions(prev => ({ ...prev, redactOwnerInfo: e.target.checked }))}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="redactOwner" className="ml-2 text-sm text-gray-700">
                      Redact owner contact information
                    </label>
                  </div>
                </div>
              </div>

              {/* Distribution Settings */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Distribution & Sharing</h4>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="generateShare"
                      checked={distributionOptions.generateShareLink}
                      onChange={(e) => setDistributionOptions(prev => ({ ...prev, generateShareLink: e.target.checked }))}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="generateShare" className="ml-2 text-sm text-gray-700">
                      Generate shareable link
                    </label>
                  </div>

                  {distributionOptions.generateShareLink && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Link Expiration Date</label>
                      <input
                        type="date"
                        value={distributionOptions.expirationDate}
                        onChange={(e) => setDistributionOptions(prev => ({ ...prev, expirationDate: e.target.value }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Recipients</label>
                    <input
                      type="text"
                      value={distributionOptions.emailRecipients.join(', ')}
                      onChange={(e) => setDistributionOptions(prev => ({ 
                        ...prev, 
                        emailRecipients: e.target.value.split(',').map(email => email.trim()).filter(email => email.length > 0)
                      }))}
                      placeholder="Enter email addresses separated by commas"
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preview & Generate Tab */}
          {activeTab === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Preview & Generate Reports</h3>
                <Button
                  onClick={generateReport}
                  disabled={selectedAnimalIds.size === 0 || isGenerating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Generate Reports
                    </>
                  )}
                </Button>
              </div>

              {/* Generation Progress */}
              {isGenerating && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-900">Generating Reports...</span>
                    <span className="text-sm text-blue-600">{generationProgress.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${generationProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Report Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <Users className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-gray-900">Selected Animals</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-900">{selectedAnimalIds.size}</div>
                  <div className="text-sm text-gray-600">
                    {selectionMode === 'single' ? 'Single animal report' : 'Multiple animal reports'}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <FileText className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-gray-900">Report Sections</span>
                  </div>
                  <div className="text-2xl font-bold text-green-900">
                    {Object.values(reportSections).filter(Boolean).length}
                  </div>
                  <div className="text-sm text-gray-600">
                    of {Object.keys(reportSections).length} available sections
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <Download className="h-5 w-5 text-purple-600" />
                    <span className="font-medium text-gray-900">Export Formats</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-900">{selectedFormats.length}</div>
                  <div className="text-sm text-gray-600">
                    {selectedFormats.join(', ').toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Selected Animals Preview */}
              {selectedAnimalIds.size > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">Selected Animals for Report Generation</h4>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from(selectedAnimalIds).map(animalId => {
                        const animal = filteredAnimals.find(a => a.animalId === animalId);
                        if (!animal) return null;

                        return (
                          <div key={animalId} className="p-3 border border-gray-200 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-medium text-gray-900">{animal.name}</div>
                              <button
                                onClick={() => handleAnimalToggle(animalId)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="text-sm text-gray-600">{animal.internalNumber}</div>
                            <div className="flex items-center space-x-2 mt-2">
                              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                {animal.species}
                              </Badge>
                              <Badge variant="outline" className="bg-green-50 text-green-700">
                                {animal.animalType}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Generation Results */}
              {generationResults.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">Generated Reports</h4>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {generationResults.map((result, index) => (
                        <div key={result.reportId} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <div>
                              <div className="font-medium text-green-900">Report #{index + 1}</div>
                              <div className="text-sm text-green-600">
                                Generated at {new Date(result.generatedAt!).toLocaleTimeString()} • {result.fileSize}KB
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {result.shareUrl && (
                              <Button size="sm" variant="outline">
                                <Share2 className="h-4 w-4 mr-1" />
                                Share
                              </Button>
                            )}
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              <Download className="h-4 w-4 mr-1" />
                              Download
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Report Templates</h3>
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Template
                  </Button>
                  <Button size="sm" variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Template
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableTemplates.map((template) => (
                  <div
                    key={template.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all hover:border-blue-300 ${
                      selectedTemplate === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                    onClick={() => loadTemplate(template.id)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-medium text-gray-900">{template.name}</div>
                      <Badge 
                        variant="outline" 
                        className={`${
                          template.category === 'breeding' ? 'bg-blue-50 text-blue-700' :
                          template.category === 'research' ? 'bg-purple-50 text-purple-700' :
                          template.category === 'health' ? 'bg-green-50 text-green-700' :
                          'bg-gray-50 text-gray-700'
                        }`}
                      >
                        {template.category}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                    
                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">
                        Sections: {template.sections.length}
                      </div>
                      <div className="text-xs text-gray-500">
                        Used: {template.usageCount} times
                      </div>
                      <div className="text-xs text-gray-500">
                        Created: {new Date(template.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        {template.isPublic && (
                          <Globe className="h-3 w-3 text-green-500" />
                        )}
                        <span className="text-xs text-gray-500">
                          {template.isPublic ? 'Public' : 'Private'}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadTemplate(template.id);
                        }}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Use Template
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenomicReportGenerator; 