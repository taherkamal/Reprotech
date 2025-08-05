import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Upload, 
  Download, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp, 
  Brain, 
  BarChart3, 
  Atom, 
  Eye, 
  FileText, 
  AlertTriangle, 
  Target, 
  Activity, 
  Settings,
  Beaker,
  Users,
  Link
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  PhenotypeTrait, 
  AnimalPhenotypeScore, 
  GenotypeLinkage, 
  TraitCorrelation,
  HeritabilityAnalysis,
  AITraitInsights,
  ManhattanPlotData,
  PhenotypeReport
} from '@/shared/types/phenotypeCatalog';
import { phenotypeCatalogService } from '@/services/phenotypeCatalogService';

interface PhenotypeCatalogProps {
  className?: string;
}

const PhenotypeCatalog: React.FC<PhenotypeCatalogProps> = ({ className = '' }) => {
  // State management
  const [activeTab, setActiveTab] = useState<'registry' | 'scoring' | 'linkage' | 'analytics' | 'reports'>('registry');
  const [traits, setTraits] = useState<PhenotypeTrait[]>([]);
  const [animalScores, setAnimalScores] = useState<AnimalPhenotypeScore[]>([]);
  const [genotypeLinkages, setGenotypeLinkages] = useState<GenotypeLinkage[]>([]);
  const [correlations, setCorrelations] = useState<TraitCorrelation[]>([]);
  const [heritabilityAnalyses, setHeritabilityAnalyses] = useState<HeritabilityAnalysis[]>([]);
  const [manhattanData, setManhattanData] = useState<ManhattanPlotData | null>(null);
  
  // Loading states
  const [loading, setLoading] = useState(true);
  const [processingAI, setProcessingAI] = useState(false);
  const [computingMetrics, setComputingMetrics] = useState(false);
  const [uploadingData, setUploadingData] = useState(false);
  
  // UI states
  const [selectedTrait, setSelectedTrait] = useState<PhenotypeTrait | null>(null);
  const [showTraitForm, setShowTraitForm] = useState(false);
  const [showScoreForm, setShowScoreForm] = useState(false);
  const [showLinkageForm, setShowLinkageForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    functionalDomain: 'all',
    scoringMethod: 'all'
  });

  // Form states
  const [traitForm, setTraitForm] = useState({
    name: '',
    nameArabic: '',
    description: '',
    descriptionArabic: '',
    scoringMethod: 'continuous' as const,
    scoringOptions: [''],
    scoringRange: { min: 0, max: 100, unit: '' },
    organSystem: '',
    functionalDomain: 'production' as const,
    ontologyTerm: '',
    photos: [] as string[],
    diagrams: [] as string[]
  });

  const [scoreForm, setScoreForm] = useState({
    animalId: '',
    traitId: '',
    value: '',
    notes: ''
  });

  const [linkageForm, setLinkageForm] = useState({
    traitId: '',
    snpId: '',
    chromosome: '',
    position: 0,
    pValue: 0,
    effectSize: 0,
    confidence: 0,
    source: 'manual' as const,
    studyReference: ''
  });

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [traitsData, scoresData, linkagesData, correlationsData] = await Promise.all([
        phenotypeCatalogService.getTraits(),
        phenotypeCatalogService.getAnimalScores(),
        phenotypeCatalogService.getGenotypeLinkages(),
        phenotypeCatalogService.getTraitCorrelations()
      ]);
      
      setTraits(traitsData);
      setAnimalScores(scoresData);
      setGenotypeLinkages(linkagesData);
      setCorrelations(correlationsData);
    } catch (error) {
      console.error('Error loading phenotype catalog data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Trait management functions
  const handleCreateTrait = async () => {
    try {
      const newTrait = await phenotypeCatalogService.createTrait({
        ...traitForm,
        createdBy: 'current_user'
      });
      setTraits([...traits, newTrait]);
      setShowTraitForm(false);
      resetTraitForm();
    } catch (error) {
      console.error('Error creating trait:', error);
    }
  };

  const handleUpdateTrait = async (trait: PhenotypeTrait) => {
    try {
      const updatedTrait = await phenotypeCatalogService.updateTrait(trait.id, trait);
      setTraits(traits.map(t => t.id === trait.id ? updatedTrait : t));
    } catch (error) {
      console.error('Error updating trait:', error);
    }
  };

  const handleDeleteTrait = async (traitId: string) => {
    try {
      await phenotypeCatalogService.deleteTrait(traitId);
      setTraits(traits.filter(t => t.id !== traitId));
    } catch (error) {
      console.error('Error deleting trait:', error);
    }
  };

  const handleApproveTrait = async (traitId: string) => {
    try {
      await phenotypeCatalogService.approveTrait(traitId);
      setTraits(traits.map(t => t.id === traitId ? { ...t, status: 'confirmed' } : t));
    } catch (error) {
      console.error('Error approving trait:', error);
    }
  };

  const handleGenerateAIInsights = async (traitId: string) => {
    try {
      setProcessingAI(true);
      const insights = await phenotypeCatalogService.generateAIInsights(traitId);
      setTraits(traits.map(t => t.id === traitId ? { ...t, aiInsights: insights } : t));
    } catch (error) {
      console.error('Error generating AI insights:', error);
    } finally {
      setProcessingAI(false);
    }
  };

  // Animal scoring functions
  const handleScoreAnimal = async () => {
    try {
      const newScore = await phenotypeCatalogService.scoreAnimal(
        scoreForm.animalId,
        scoreForm.traitId,
        scoreForm.value,
        scoreForm.notes
      );
      setAnimalScores([...animalScores, newScore]);
      setShowScoreForm(false);
      resetScoreForm();
    } catch (error) {
      console.error('Error scoring animal:', error);
    }
  };

  const handleValidateScore = async (scoreId: string) => {
    try {
      await phenotypeCatalogService.validateScore(scoreId);
      setAnimalScores(animalScores.map(s => 
        s.id === scoreId ? { ...s, isValidated: true, validatedBy: 'current_user', validatedAt: new Date() } : s
      ));
    } catch (error) {
      console.error('Error validating score:', error);
    }
  };

  // Genotype linkage functions
  const handleCreateLinkage = async () => {
    try {
      const newLinkage = await phenotypeCatalogService.linkSNPToTrait(
        linkageForm.traitId,
        linkageForm.snpId,
        {
          chromosome: linkageForm.chromosome,
          position: linkageForm.position,
          pValue: linkageForm.pValue,
          effectSize: linkageForm.effectSize,
          confidence: linkageForm.confidence,
          source: linkageForm.source,
          studyReference: linkageForm.studyReference,
          isValidated: false
        }
      );
      setGenotypeLinkages([...genotypeLinkages, newLinkage]);
      setShowLinkageForm(false);
      resetLinkageForm();
    } catch (error) {
      console.error('Error creating linkage:', error);
    }
  };

  const handleRemoveLinkage = async (linkageId: string) => {
    try {
      await phenotypeCatalogService.removeLinkage(linkageId);
      setGenotypeLinkages(genotypeLinkages.filter(l => l.id !== linkageId));
    } catch (error) {
      console.error('Error removing linkage:', error);
    }
  };

  // Analytics functions
  const handleComputeHeritability = async (traitId: string) => {
    try {
      setComputingMetrics(true);
      const analysis = await phenotypeCatalogService.computeHeritability(traitId);
      setHeritabilityAnalyses([...heritabilityAnalyses, analysis]);
    } catch (error) {
      console.error('Error computing heritability:', error);
    } finally {
      setComputingMetrics(false);
    }
  };

  const handleLoadManhattanPlot = async (traitId: string) => {
    try {
      const data = await phenotypeCatalogService.getManhattanPlotData(traitId);
      setManhattanData(data);
    } catch (error) {
      console.error('Error loading Manhattan plot data:', error);
    }
  };

  // Form reset functions
  const resetTraitForm = () => {
    setTraitForm({
      name: '',
      nameArabic: '',
      description: '',
      descriptionArabic: '',
      scoringMethod: 'continuous',
      scoringOptions: [''],
      scoringRange: { min: 0, max: 100, unit: '' },
      organSystem: '',
      functionalDomain: 'production',
      ontologyTerm: '',
      photos: [],
      diagrams: []
    });
  };

  const resetScoreForm = () => {
    setScoreForm({
      animalId: '',
      traitId: '',
      value: '',
      notes: ''
    });
  };

  const resetLinkageForm = () => {
    setLinkageForm({
      traitId: '',
      snpId: '',
      chromosome: '',
      position: 0,
      pValue: 0,
      effectSize: 0,
      confidence: 0,
      source: 'manual',
      studyReference: ''
    });
  };

  // Filter functions
  const filteredTraits = traits.filter(trait => {
    const matchesSearch = trait.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         trait.nameArabic.includes(searchTerm) ||
                         trait.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filters.status === 'all' || trait.status === filters.status;
    const matchesDomain = filters.functionalDomain === 'all' || trait.functionalDomain === filters.functionalDomain;
    const matchesMethod = filters.scoringMethod === 'all' || trait.scoringMethod === filters.scoringMethod;
    
    return matchesSearch && matchesStatus && matchesDomain && matchesMethod;
  });

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-50';
      case 'experimental': return 'text-yellow-600 bg-yellow-50';
      case 'legacy': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'include': return 'text-green-600 bg-green-50';
      case 'monitor': return 'text-yellow-600 bg-yellow-50';
      case 'discard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatPValue = (pValue: number) => {
    if (pValue < 0.001) return pValue.toExponential(2);
    return pValue.toFixed(4);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading phenotype catalog...</span>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Atom className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Phenotype Catalog</h2>
              <p className="text-sm text-gray-600">Trait registry and genomic linkage management</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Step 3.15</span>
            <div className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
              GENOMIC LINKAGE
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <div className="px-6">
          <nav className="flex space-x-8">
            {[
              { id: 'registry', label: 'Trait Registry', icon: FileText },
              { id: 'scoring', label: 'Animal Scoring', icon: Users },
              { id: 'linkage', label: 'Genotype Linkage', icon: Link },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'reports', label: 'Reports', icon: Download }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Registry Tab */}
        {activeTab === 'registry' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search traits..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="experimental">Experimental</option>
                  <option value="legacy">Legacy</option>
                </select>
                
                <select
                  value={filters.functionalDomain}
                  onChange={(e) => setFilters({...filters, functionalDomain: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="all">All Domains</option>
                  <option value="production">Production</option>
                  <option value="fertility">Fertility</option>
                  <option value="disease_resistance">Disease Resistance</option>
                  <option value="morphology">Morphology</option>
                  <option value="behavior">Behavior</option>
                </select>
                
                <Button
                  onClick={() => setShowTraitForm(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Trait
                </Button>
              </div>
            </div>

            {/* Traits Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTraits.map(trait => (
                <div key={trait.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{trait.name}</h3>
                      <p className="text-sm text-gray-600">{trait.nameArabic}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(trait.status)}`}>
                        {trait.status}
                      </span>
                      <span className="text-xs text-gray-500">v{trait.version}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{trait.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Scoring Method:</span>
                      <span className="font-medium">{trait.scoringMethod}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Organ System:</span>
                      <span className="font-medium">{trait.organSystem}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Domain:</span>
                      <span className="font-medium">{trait.functionalDomain}</span>
                    </div>
                    {trait.heritability && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Heritability:</span>
                        <span className="font-medium">{trait.heritability.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                  
                  {trait.aiInsights && (
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                      <div className="flex items-start space-x-2">
                        <Brain className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs text-blue-800 font-medium mb-1">AI Insights</p>
                          <p className="text-xs text-blue-700">{trait.aiInsights.geneticRelevance}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRecommendationColor(trait.aiInsights.breedingRecommendation)}`}>
                              {trait.aiInsights.breedingRecommendation}
                            </span>
                            <span className="text-xs text-blue-600">
                              {Math.round(trait.aiInsights.confidenceScore * 100)}% confidence
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTrait(trait)}
                        className="text-purple-600 border-purple-600 hover:bg-purple-50"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleGenerateAIInsights(trait.id)}
                        disabled={processingAI}
                        className="text-blue-600 border-blue-600 hover:bg-blue-50"
                      >
                        <Brain className="h-3 w-3 mr-1" />
                        AI
                      </Button>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setTraitForm({
                            name: trait.name,
                            nameArabic: trait.nameArabic,
                            description: trait.description,
                            descriptionArabic: trait.descriptionArabic,
                            scoringMethod: trait.scoringMethod,
                            scoringOptions: trait.scoringOptions || [''],
                            scoringRange: trait.scoringRange || { min: 0, max: 100, unit: '' },
                            organSystem: trait.organSystem,
                            functionalDomain: trait.functionalDomain,
                            ontologyTerm: trait.ontologyTerm || '',
                            photos: trait.photos || [],
                            diagrams: trait.diagrams || []
                          });
                          setShowTraitForm(true);
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      {trait.status === 'experimental' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleApproveTrait(trait.id)}
                          className="text-green-600 border-green-600 hover:bg-green-50"
                        >
                          <CheckCircle className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteTrait(trait.id)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scoring Tab */}
        {activeTab === 'scoring' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Animal Trait Scoring</h3>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setUploadingData(true)}
                  disabled={uploadingData}
                  className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Bulk Upload
                </Button>
                <Button
                  onClick={() => setShowScoreForm(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Score Animal
                </Button>
              </div>
            </div>

            {/* Animal Scores Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Animal ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trait
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Scored By
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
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
                  {animalScores.map(score => {
                    const trait = traits.find(t => t.id === score.traitId);
                    return (
                      <tr key={score.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {score.animalId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {trait?.name || 'Unknown Trait'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {score.value}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {score.scoredBy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {score.scoredAt.toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {score.isValidated ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Validated
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              <Clock className="h-3 w-3 mr-1" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {!score.isValidated && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleValidateScore(score.id)}
                              className="text-green-600 border-green-600 hover:bg-green-50"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Validate
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Linkage Tab */}
        {activeTab === 'linkage' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Genotype Linkage</h3>
              <Button
                onClick={() => setShowLinkageForm(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Linkage
              </Button>
            </div>

            {/* Trait Selection for Manhattan Plot */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Manhattan Plot Viewer</h4>
              <div className="flex items-center space-x-4">
                <select
                  onChange={(e) => e.target.value && handleLoadManhattanPlot(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select trait for Manhattan plot</option>
                  {traits.map(trait => (
                    <option key={trait.id} value={trait.id}>{trait.name}</option>
                  ))}
                </select>
                {manhattanData && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span>Showing {manhattanData.snpData.length} SNPs</span>
                    <span>•</span>
                    <span>{manhattanData.snpData.filter(s => s.isSignificant).length} significant</span>
                  </div>
                )}
              </div>
            </div>

            {/* Manhattan Plot Visualization */}
            {manhattanData && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Manhattan Plot - {traits.find(t => t.id === manhattanData.traitId)?.name}</h4>
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Manhattan plot visualization would be rendered here</p>
                    <p className="text-xs text-gray-500">Showing {manhattanData.snpData.length} SNPs across chromosomes</p>
                  </div>
                </div>
              </div>
            )}

            {/* Linkages Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trait
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      SNP ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Chromosome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      P-Value
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Effect Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Source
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
                  {genotypeLinkages.map(linkage => {
                    const trait = traits.find(t => t.id === linkage.traitId);
                    return (
                      <tr key={linkage.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {trait?.name || 'Unknown Trait'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {linkage.snpId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {linkage.chromosome}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatPValue(linkage.pValue)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {linkage.effectSize.toFixed(3)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            linkage.source === 'gwas' ? 'bg-blue-100 text-blue-800' :
                            linkage.source === 'ai_prediction' ? 'bg-purple-100 text-purple-800' :
                            linkage.source === 'literature' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {linkage.source}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {linkage.isValidated ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Validated
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Unvalidated
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRemoveLinkage(linkage.id)}
                            className="text-red-600 border-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Remove
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Heritability & Correlation Analytics</h3>
            
            {/* Heritability Analysis */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="font-medium text-gray-900 mb-4">Heritability Analysis</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {traits.map(trait => (
                  <div key={trait.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{trait.name}</h5>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleComputeHeritability(trait.id)}
                        disabled={computingMetrics}
                        className="text-purple-600 border-purple-600 hover:bg-purple-50"
                      >
                        <TrendingUp className="h-3 w-3 mr-1" />
                        Compute
                      </Button>
                    </div>
                    {trait.heritability && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Heritability:</span>
                          <span className="font-medium">{trait.heritability.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Variance:</span>
                          <span className="font-medium">{trait.variance?.toFixed(2) || 'N/A'}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Predictive Value:</span>
                          <span className="font-medium">{trait.predictiveValue?.toFixed(2) || 'N/A'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Correlation Matrix */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="font-medium text-gray-900 mb-4">Trait Correlations</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trait 1
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trait 2
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Correlation
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        P-Value
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sample Size
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {correlations.map((correlation, index) => {
                      const trait1 = traits.find(t => t.id === correlation.trait1Id);
                      const trait2 = traits.find(t => t.id === correlation.trait2Id);
                      return (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {trait1?.name || 'Unknown'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {trait2?.name || 'Unknown'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`font-medium ${
                              correlation.correlation > 0.3 ? 'text-green-600' :
                              correlation.correlation < -0.3 ? 'text-red-600' :
                              'text-gray-900'
                            }`}>
                              {correlation.correlation.toFixed(3)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatPValue(correlation.pValue)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {correlation.sampleSize}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Export & Reports</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Trait Summary Report */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">Trait Summary Report</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Comprehensive report of all traits with their classifications, scoring methods, and current status.
                </p>
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => phenotypeCatalogService.generateReport({
                    type: 'trait',
                    filters: {},
                    format: 'pdf',
                    includeGenomicData: true,
                    includeAIInsights: true
                  })}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>

              {/* Animal Phenotype Report */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Users className="h-5 w-5 text-green-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">Animal Phenotype Report</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Detailed phenotype profiles for individual animals or groups with scoring history.
                </p>
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => phenotypeCatalogService.generateReport({
                    type: 'animal',
                    filters: {},
                    format: 'excel',
                    includeGenomicData: true,
                    includeAIInsights: false
                  })}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>

              {/* Genomic Linkage Report */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Atom className="h-5 w-5 text-purple-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">Genomic Linkage Map</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Complete genomic linkage analysis with Manhattan plots and SNP associations.
                </p>
                <Button
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={() => phenotypeCatalogService.generateReport({
                    type: 'linkage',
                    filters: {},
                    format: 'pdf',
                    includeGenomicData: true,
                    includeAIInsights: true
                  })}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>

              {/* CSV Export Options */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Download className="h-5 w-5 text-yellow-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">Data Export</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Export raw data in CSV or Excel format for external analysis.
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full border-yellow-600 text-yellow-600 hover:bg-yellow-50"
                    onClick={() => phenotypeCatalogService.exportTraitData('all', 'csv')}
                  >
                    Export as CSV
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-yellow-600 text-yellow-600 hover:bg-yellow-50"
                    onClick={() => phenotypeCatalogService.exportTraitData('all', 'excel')}
                  >
                    Export as Excel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Trait Form Modal */}
      {showTraitForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Add New Trait</h3>
                <button
                  onClick={() => setShowTraitForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trait Name (English)
                    </label>
                    <input
                      type="text"
                      value={traitForm.name}
                      onChange={(e) => setTraitForm({...traitForm, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter trait name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trait Name (Arabic)
                    </label>
                    <input
                      type="text"
                      value={traitForm.nameArabic}
                      onChange={(e) => setTraitForm({...traitForm, nameArabic: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="أدخل اسم السمة"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description (English)
                    </label>
                    <textarea
                      value={traitForm.description}
                      onChange={(e) => setTraitForm({...traitForm, description: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter description"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description (Arabic)
                    </label>
                    <textarea
                      value={traitForm.descriptionArabic}
                      onChange={(e) => setTraitForm({...traitForm, descriptionArabic: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="أدخل الوصف"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Scoring Method
                    </label>
                    <select
                      value={traitForm.scoringMethod}
                      onChange={(e) => setTraitForm({...traitForm, scoringMethod: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="continuous">Continuous</option>
                      <option value="categorical">Categorical</option>
                      <option value="binary">Binary</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Organ System
                    </label>
                    <input
                      type="text"
                      value={traitForm.organSystem}
                      onChange={(e) => setTraitForm({...traitForm, organSystem: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="e.g., Mammary, Reproductive"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Functional Domain
                    </label>
                    <select
                      value={traitForm.functionalDomain}
                      onChange={(e) => setTraitForm({...traitForm, functionalDomain: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="production">Production</option>
                      <option value="fertility">Fertility</option>
                      <option value="disease_resistance">Disease Resistance</option>
                      <option value="morphology">Morphology</option>
                      <option value="behavior">Behavior</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                
                {traitForm.scoringMethod === 'continuous' && (
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Min Value
                      </label>
                      <input
                        type="number"
                        value={traitForm.scoringRange.min}
                        onChange={(e) => setTraitForm({
                          ...traitForm,
                          scoringRange: { ...traitForm.scoringRange, min: Number(e.target.value) }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Value
                      </label>
                      <input
                        type="number"
                        value={traitForm.scoringRange.max}
                        onChange={(e) => setTraitForm({
                          ...traitForm,
                          scoringRange: { ...traitForm.scoringRange, max: Number(e.target.value) }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={traitForm.scoringRange.unit}
                        onChange={(e) => setTraitForm({
                          ...traitForm,
                          scoringRange: { ...traitForm.scoringRange, unit: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., kg/day, %"
                      />
                    </div>
                  </div>
                )}
                
                {traitForm.scoringMethod === 'categorical' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Scoring Options (one per line)
                    </label>
                    <textarea
                      value={traitForm.scoringOptions.join('\n')}
                      onChange={(e) => setTraitForm({
                        ...traitForm,
                        scoringOptions: e.target.value.split('\n').filter(s => s.trim())
                      })}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Poor\nFair\nGood\nExcellent"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ontology Term (Optional)
                  </label>
                  <input
                    type="text"
                    value={traitForm.ontologyTerm}
                    onChange={(e) => setTraitForm({...traitForm, ontologyTerm: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., OMIA:000621"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowTraitForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTrait}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Create Trait
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Score Form Modal */}
      {showScoreForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Score Animal</h3>
                <button
                  onClick={() => setShowScoreForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Animal ID
                  </label>
                  <input
                    type="text"
                    value={scoreForm.animalId}
                    onChange={(e) => setScoreForm({...scoreForm, animalId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., RT-C-000001"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trait
                  </label>
                  <select
                    value={scoreForm.traitId}
                    onChange={(e) => setScoreForm({...scoreForm, traitId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select trait</option>
                    {traits.map(trait => (
                      <option key={trait.id} value={trait.id}>{trait.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Value
                  </label>
                  <input
                    type="text"
                    value={scoreForm.value}
                    onChange={(e) => setScoreForm({...scoreForm, value: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter value"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={scoreForm.notes}
                    onChange={(e) => setScoreForm({...scoreForm, notes: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Additional notes..."
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowScoreForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleScoreAnimal}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Save Score
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Linkage Form Modal */}
      {showLinkageForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Add SNP Linkage</h3>
                <button
                  onClick={() => setShowLinkageForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trait
                  </label>
                  <select
                    value={linkageForm.traitId}
                    onChange={(e) => setLinkageForm({...linkageForm, traitId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select trait</option>
                    {traits.map(trait => (
                      <option key={trait.id} value={trait.id}>{trait.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SNP ID
                  </label>
                  <input
                    type="text"
                    value={linkageForm.snpId}
                    onChange={(e) => setLinkageForm({...linkageForm, snpId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., rs123456"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chromosome
                    </label>
                    <input
                      type="text"
                      value={linkageForm.chromosome}
                      onChange={(e) => setLinkageForm({...linkageForm, chromosome: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="e.g., BTA1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Position
                    </label>
                    <input
                      type="number"
                      value={linkageForm.position}
                      onChange={(e) => setLinkageForm({...linkageForm, position: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Base pair position"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      P-Value
                    </label>
                    <input
                      type="number"
                      step="0.000001"
                      value={linkageForm.pValue}
                      onChange={(e) => setLinkageForm({...linkageForm, pValue: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="e.g., 0.000001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Effect Size
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={linkageForm.effectSize}
                      onChange={(e) => setLinkageForm({...linkageForm, effectSize: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="e.g., 0.45"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Source
                  </label>
                  <select
                    value={linkageForm.source}
                    onChange={(e) => setLinkageForm({...linkageForm, source: e.target.value as any})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="manual">Manual</option>
                    <option value="gwas">GWAS</option>
                    <option value="ai_prediction">AI Prediction</option>
                    <option value="literature">Literature</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Study Reference (Optional)
                  </label>
                  <input
                    type="text"
                    value={linkageForm.studyReference}
                    onChange={(e) => setLinkageForm({...linkageForm, studyReference: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Study or paper reference"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowLinkageForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateLinkage}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Add Linkage
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Indicators */}
      {(processingAI || computingMetrics || uploadingData) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
              <span className="text-gray-900">
                {processingAI ? 'Generating AI insights...' :
                 computingMetrics ? 'Computing metrics...' :
                 'Uploading data...'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhenotypeCatalog; 