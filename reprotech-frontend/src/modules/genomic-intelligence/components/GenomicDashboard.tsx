import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Activity, 
  Target, 
  Database, 
  Award, 
  BarChart3, 
  PieChart, 
  LineChart, 
  Grid,
  Download,
  FileText,
  FileSpreadsheet,
  Calendar,
  Filter,
  RefreshCw,
  Eye,
  Zap,
  Heart,
  Dna,
  TestTube,
  Microscope
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
         PieChart as RechartsPieChart, Pie, Cell, LineChart as RechartsLineChart, Line, 
         Area, AreaChart, Scatter, ScatterChart, ZAxis } from 'recharts';
import { Button } from '@/components/ui/Button';
import { useGenomics } from '@/context/GenomicContext';

interface GenomicDashboardProps {
  className?: string;
}

const GenomicDashboard: React.FC<GenomicDashboardProps> = ({ className = '' }) => {
  const {
    genotypeData,
    phenotypeData,
    availablePanels: snpPanels,
    kinshipMatrix,
    predictionScores,
    breedingValues,
    parentageResults,
    pcaResults,
    gwasResults,
    filters,
    loading,
    errors
  } = useGenomics();

  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedTrait, setSelectedTrait] = useState<string>('all');
  const [selectedPanel, setSelectedPanel] = useState<string>('all');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'json'>('pdf');

  // Calculate KPIs based on current data
  const kpiData = useMemo(() => {
    const totalAnimals = genotypeData?.length || 0;
    const animalsWithPhenotype = phenotypeData?.length || 0;
    const activePanels = snpPanels?.length || 0;
    const totalTraits = phenotypeData?.reduce((acc, animal) => {
      return acc + Object.keys(animal.traits || {}).length;
    }, 0) || 0;
    
    const parentageConfirmed = parentageResults?.filter(result => result.confidence > 0.9).length || 0;
    const parentageConfirmedPercent = (parentageResults?.length || 0) > 0 ? 
      (parentageConfirmed / (parentageResults?.length || 1)) * 100 : 0;
    
    const avgPredictionAccuracy = (predictionScores?.reduce((sum, score) => sum + score.accuracy, 0) || 0) / 
      (predictionScores?.length || 1);

    return {
      totalAnimals,
      animalsWithPhenotype,
      activePanels,
      totalTraits,
      parentageConfirmedPercent,
      avgPredictionAccuracy: avgPredictionAccuracy * 100
    };
  }, [genotypeData, phenotypeData, snpPanels, parentageResults, predictionScores]);

  // Species distribution data for charts
  const speciesData = useMemo(() => {
    if (!genotypeData || genotypeData.length === 0) return [];
    
    const distribution = genotypeData.reduce((acc, animal) => {
      acc[animal.species] = (acc[animal.species] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(distribution).map(([species, count]) => ({
      species,
      count,
      percentage: (count / genotypeData.length) * 100
    }));
  }, [genotypeData]);

  // Animal type distribution
  const animalTypeData = useMemo(() => {
    if (!genotypeData || genotypeData.length === 0) return [];
    
    const typeDistribution = genotypeData.reduce((acc, animal) => {
      const type = animal.animalType || animal.species || 'Other';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];
    return Object.entries(typeDistribution).map(([type, count], index) => ({
      name: type,
      value: count,
      color: colors[index % colors.length]
    }));
  }, [genotypeData]);

  // Prediction accuracy trend (mock data for demo)
  const predictionTrendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      accuracy: 85 + Math.random() * 10,
      samples: 50 + Math.random() * 100
    }));
  }, []);

  // Kinship heatmap data (top 20 animals)
  const kinshipHeatmapData = useMemo(() => {
    if (!kinshipMatrix || typeof kinshipMatrix !== 'object' || Object.keys(kinshipMatrix).length === 0) return [];
    
    const animalIds = Object.keys(kinshipMatrix);
    const top20Animals = animalIds.slice(0, 20);
    const heatmapData = [];
    
    for (let i = 0; i < top20Animals.length; i++) {
      for (let j = 0; j < top20Animals.length; j++) {
        const animal1 = top20Animals[i];
        const animal2 = top20Animals[j];
        const kinshipValue = kinshipMatrix[animal1]?.[animal2] || 0;
        
        heatmapData.push({
          x: i,
          y: j,
          value: kinshipValue,
          animal1: animal1,
          animal2: animal2
        });
      }
    }
    
    return heatmapData;
  }, [kinshipMatrix]);

  // Handle exports
  const handleExport = (type: 'summary' | 'gwas' | 'prediction' | 'parentage') => {
    const timestamp = new Date().toISOString().slice(0, 10);
    let filename = '';
    let data: any = {};

    switch (type) {
      case 'summary':
        filename = `genomic-summary-${timestamp}.${exportFormat}`;
        data = {
          kpis: kpiData,
          speciesDistribution: speciesData,
          animalTypes: animalTypeData,
          generatedAt: new Date().toISOString()
        };
        break;
      case 'gwas':
        filename = `gwas-results-${timestamp}.csv`;
        data = gwasResults;
        break;
      case 'prediction':
        filename = `prediction-matrix-${timestamp}.csv`;
        data = predictionScores;
        break;
      case 'parentage':
        filename = `parentage-assignments-${timestamp}.json`;
        data = parentageResults;
        break;
    }

    // Create and download file
    const blob = new Blob([JSON.stringify(data, null, 2)], { 
      type: exportFormat === 'json' ? 'application/json' : 'text/plain' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isLoading = loading && Object.values(loading).some(isLoading => isLoading);
  const hasErrors = errors && Object.values(errors).some(error => error !== null);
  const errorMessage = hasErrors ? Object.values(errors).find(error => error !== null) : null;

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading genomic dashboard...</span>
        </div>
      </div>
    );
  }

  if (hasErrors) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-red-200 p-6 ${className}`}>
        <div className="flex items-center text-red-600">
          <Activity className="h-5 w-5 mr-2" />
          <span>Error loading dashboard: {errorMessage}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <BarChart3 className="h-6 w-6 mr-3 text-blue-600" />
              Genomic Intelligence Dashboard
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Comprehensive overview of genomic analysis and breeding optimization
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="border-b border-gray-200 p-4 bg-gray-50">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value as any)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Target className="h-4 w-4 text-gray-500" />
            <select
              value={selectedTrait}
              onChange={(e) => setSelectedTrait(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm"
            >
              <option value="all">All Traits</option>
              <option value="milk_yield">Milk Yield</option>
              <option value="fertility">Fertility</option>
              <option value="growth_rate">Growth Rate</option>
              <option value="disease_resistance">Disease Resistance</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <Database className="h-4 w-4 text-gray-500" />
            <select
              value={selectedPanel}
              onChange={(e) => setSelectedPanel(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm"
            >
              <option value="all">All SNP Panels</option>
              {snpPanels?.map(panel => (
                <option key={panel.id} value={panel.id}>
                  {panel.name} ({(panel.totalSNPs || 0).toLocaleString()} SNPs)
                </option>
              )) || []}
            </select>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800">Total Animals</p>
                <p className="text-2xl font-bold text-blue-900">{kpiData.totalAnimals.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-800">With Phenotype</p>
                <p className="text-2xl font-bold text-green-900">{kpiData.animalsWithPhenotype.toLocaleString()}</p>
              </div>
              <TestTube className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800">Active Panels</p>
                <p className="text-2xl font-bold text-purple-900">{kpiData.activePanels}</p>
              </div>
              <Dna className="h-8 w-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-800">Traits Analyzed</p>
                <p className="text-2xl font-bold text-orange-900">{kpiData.totalTraits.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-800">Parentage Confirmed</p>
                <p className="text-2xl font-bold text-emerald-900">{kpiData.parentageConfirmedPercent.toFixed(1)}%</p>
              </div>
              <Heart className="h-8 w-8 text-emerald-600" />
            </div>
          </div>

          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-800">Prediction Accuracy</p>
                <p className="text-2xl font-bold text-indigo-900">{kpiData.avgPredictionAccuracy.toFixed(1)}%</p>
              </div>
              <Target className="h-8 w-8 text-indigo-600" />
            </div>
          </div>
        </div>

        {/* Visual Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Species Distribution Bar Chart */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
              Animals by Species
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={speciesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="species" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Animal Types Pie Chart */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PieChart className="h-5 w-5 mr-2 text-green-600" />
              Animal Types Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={animalTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {animalTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>

          {/* Prediction Accuracy Trend */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <LineChart className="h-5 w-5 mr-2 text-purple-600" />
              Prediction Accuracy Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={predictionTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[80, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="accuracy" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Kinship Matrix Preview */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Grid className="h-5 w-5 mr-2 text-red-600" />
              Kinship Matrix Preview (Top 20)
            </h3>
            <div className="h-64 bg-white rounded border overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <XAxis type="number" dataKey="x" domain={[0, 19]} />
                  <YAxis type="number" dataKey="y" domain={[0, 19]} />
                  <ZAxis type="number" dataKey="value" range={[0, 100]} />
                  <Tooltip 
                    formatter={(value: any) => [`${(value as number).toFixed(3)}`, 'Kinship Coefficient']}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0]) {
                        const data = payload[0].payload;
                        return `${data.animal1} × ${data.animal2}`;
                      }
                      return '';
                    }}
                  />
                  <Scatter data={kinshipHeatmapData} fill="#ef4444" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Export Section */}
        <div className="border-t border-gray-200 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Download className="h-5 w-5 mr-2 text-gray-600" />
              Export Reports
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Format:</span>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as any)}
                className="rounded-md border border-gray-300 px-3 py-1 text-sm"
              >
                <option value="pdf">PDF</option>
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              onClick={() => handleExport('summary')}
              className="flex items-center justify-center p-4 h-auto"
            >
              <FileText className="h-5 w-5 mr-2 text-blue-600" />
              <div className="text-left">
                <div className="font-medium">Summary Report</div>
                <div className="text-sm text-gray-500">Complete overview</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleExport('gwas')}
              className="flex items-center justify-center p-4 h-auto"
            >
              <FileSpreadsheet className="h-5 w-5 mr-2 text-green-600" />
              <div className="text-left">
                <div className="font-medium">GWAS Results</div>
                <div className="text-sm text-gray-500">Association analysis</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleExport('prediction')}
              className="flex items-center justify-center p-4 h-auto"
            >
              <Zap className="h-5 w-5 mr-2 text-purple-600" />
              <div className="text-left">
                <div className="font-medium">Prediction Matrix</div>
                <div className="text-sm text-gray-500">Breeding values</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleExport('parentage')}
              className="flex items-center justify-center p-4 h-auto"
            >
              <Heart className="h-5 w-5 mr-2 text-red-600" />
              <div className="text-left">
                <div className="font-medium">Parentage Assignments</div>
                <div className="text-sm text-gray-500">Family relationships</div>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenomicDashboard; 