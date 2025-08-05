import React, { useState, useEffect } from 'react';
import { 
  GitBranch, 
  Users, 
  TrendingDown, 
  AlertTriangle, 
  BarChart3, 
  Settings, 
  Download, 
  RefreshCw,
  Eye,
  Activity,
  Target,
  CheckCircle,
  Clock,
  Info,
  Layers,
  MapPin,
  Maximize
} from 'lucide-react';

interface InbreedingData {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed: string;
  inbreedingCoeff: number;
  genomicInbreeding: number;
  rohSegments: number;
  rohLength: number;
  parentage: {
    sire?: string;
    dam?: string;
    sireInbreeding?: number;
    damInbreeding?: number;
  };
  generation: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

interface ROHSegment {
  chromosome: number;
  start: number;
  end: number;
  length: number;
  snpCount: number;
  category: 'Recent' | 'Intermediate' | 'Ancient';
}

interface PopulationMetrics {
  effectivePopulationSize: number;
  averageInbreeding: number;
  inbreedingTrend: number[];
  generationInterval: number;
  geneticDiversity: number;
  bottleneckEvents: {
    generation: number;
    severity: number;
    cause: string;
  }[];
}

interface InbreedingAnalysis {
  id: string;
  name: string;
  dataset: string;
  status: 'Running' | 'Completed' | 'Failed';
  progress: number;
  samples: number;
  metrics: PopulationMetrics;
  recommendations: string[];
  createdAt: string;
}

const InbreedingAnalysis: React.FC = () => {
  const [analyses, setAnalyses] = useState<InbreedingAnalysis[]>([
    {
      id: 'inb001',
      name: 'Holstein Population Analysis',
      dataset: 'Holstein Dairy Cattle 50K',
      status: 'Completed',
      progress: 100,
      samples: 2847,
      metrics: {
        effectivePopulationSize: 87,
        averageInbreeding: 0.064,
        inbreedingTrend: [0.045, 0.051, 0.058, 0.062, 0.064],
        generationInterval: 4.2,
        geneticDiversity: 0.73,
        bottleneckEvents: [
          { generation: 3, severity: 0.15, cause: 'Popular sire effect' },
          { generation: 7, severity: 0.12, cause: 'Breed standardization' }
        ]
      },
      recommendations: [
        'Implement breeding strategies to limit inbreeding to <5%',
        'Increase use of genomic diversity in sire selection',
        'Monitor ROH segments for recent inbreeding'
      ],
      createdAt: '2024-01-15'
    }
  ]);

  const [inbreedingData, setInbreedingData] = useState<InbreedingData[]>([]);
  const [rohSegments, setROHSegments] = useState<ROHSegment[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<string>('inb001');
  const [viewType, setViewType] = useState<'overview' | 'individuals' | 'roh' | 'trends'>('overview');
  const [filterRisk, setFilterRisk] = useState<string>('All');

  useEffect(() => {
    // Generate mock inbreeding data
    const mockData: InbreedingData[] = [];
    const breeds = ['Holstein', 'Jersey', 'Brown Swiss'];
    const riskLevels: ('Low' | 'Medium' | 'High' | 'Critical')[] = ['Low', 'Medium', 'High', 'Critical'];

    for (let i = 0; i < 100; i++) {
      const inbreeding = Math.random() * 0.15;
      const genomicInbreeding = inbreeding + (Math.random() - 0.5) * 0.02;
      
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
      if (inbreeding < 0.03) riskLevel = 'Low';
      else if (inbreeding < 0.06) riskLevel = 'Medium';
      else if (inbreeding < 0.10) riskLevel = 'High';
      else riskLevel = 'Critical';

      const data: InbreedingData = {
        animalId: `animal_${i + 1}`,
        animalName: `Animal ${i + 1}`,
        internalNumber: `RT-${String(i + 1).padStart(4, '0')}`,
        species: 'Bovine',
        breed: breeds[Math.floor(Math.random() * breeds.length)],
        inbreedingCoeff: inbreeding,
        genomicInbreeding,
        rohSegments: Math.floor(inbreeding * 200) + 10,
        rohLength: inbreeding * 1000 + Math.random() * 200,
        parentage: {
          sire: Math.random() < 0.8 ? `Sire_${Math.floor(Math.random() * 20) + 1}` : undefined,
          dam: Math.random() < 0.9 ? `Dam_${Math.floor(Math.random() * 50) + 1}` : undefined,
          sireInbreeding: Math.random() * 0.12,
          damInbreeding: Math.random() * 0.10
        },
        generation: Math.floor(Math.random() * 8) + 1,
        riskLevel
      };

      mockData.push(data);
    }
    setInbreedingData(mockData);

    // Generate mock ROH segments
    const mockROH: ROHSegment[] = [];
    for (let chr = 1; chr <= 29; chr++) {
      const segmentsPerChr = Math.floor(Math.random() * 5) + 1;
      for (let i = 0; i < segmentsPerChr; i++) {
        const start = Math.floor(Math.random() * 100000000);
        const length = Math.floor(Math.random() * 5000000) + 500000;
        
        let category: 'Recent' | 'Intermediate' | 'Ancient';
        if (length > 3000000) category = 'Recent';
        else if (length > 1500000) category = 'Intermediate';
        else category = 'Ancient';

        mockROH.push({
          chromosome: chr,
          start,
          end: start + length,
          length,
          snpCount: Math.floor(length / 1000),
          category
        });
      }
    }
    setROHSegments(mockROH);
  }, []);

  const currentAnalysis = analyses.find(a => a.id === selectedAnalysis);
  const filteredData = filterRisk === 'All' 
    ? inbreedingData 
    : inbreedingData.filter(d => d.riskLevel === filterRisk);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Critical': return 'text-red-700 bg-red-100 border-red-300';
      case 'High': return 'text-orange-700 bg-orange-100 border-orange-300';
      case 'Medium': return 'text-yellow-700 bg-yellow-100 border-yellow-300';
      case 'Low': return 'text-green-700 bg-green-100 border-green-300';
      default: return 'text-gray-700 bg-gray-100 border-gray-300';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-blue-600">{currentAnalysis?.metrics.effectivePopulationSize}</div>
          <div className="text-sm text-blue-800">Effective Population Size</div>
        </div>
        
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
          <TrendingDown className="h-8 w-8 text-orange-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-orange-600">{((currentAnalysis?.metrics.averageInbreeding || 0) * 100).toFixed(1)}%</div>
          <div className="text-sm text-orange-800">Average Inbreeding</div>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <Activity className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-green-600">{((currentAnalysis?.metrics.geneticDiversity || 0) * 100).toFixed(1)}%</div>
          <div className="text-sm text-green-800">Genetic Diversity</div>
        </div>
        
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
          <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-purple-600">{currentAnalysis?.metrics.generationInterval.toFixed(1)}</div>
          <div className="text-sm text-purple-800">Generation Interval</div>
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Inbreeding Risk Distribution</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {['Low', 'Medium', 'High', 'Critical'].map(risk => {
            const count = inbreedingData.filter(d => d.riskLevel === risk).length;
            const percentage = (count / inbreedingData.length * 100).toFixed(1);
            
            return (
              <div key={risk} className={`p-4 rounded-lg border ${getRiskColor(risk)}`}>
                <div className="text-center">
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm">{risk} Risk</div>
                  <div className="text-xs mt-1">{percentage}%</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Inbreeding Distribution Chart */}
        <div className="h-64 bg-gray-50 rounded-lg flex items-end justify-center space-x-1 p-4">
          {Array.from({length: 20}, (_, i) => {
            const binStart = i * 0.008;
            const binEnd = (i + 1) * 0.008;
            const count = inbreedingData.filter(d => 
              d.inbreedingCoeff >= binStart && d.inbreedingCoeff < binEnd
            ).length;
            
            return (
              <div key={i} className="flex flex-col items-center space-y-1">
                <div 
                  className="bg-blue-600 w-8 rounded-t transition-all duration-500"
                  style={{ height: `${(count / inbreedingData.length) * 200}px` }}
                ></div>
                {i % 4 === 0 && (
                  <div className="text-xs text-gray-600 transform -rotate-45 origin-center">
                    {(binStart * 100).toFixed(1)}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Management Recommendations</h3>
        <div className="space-y-3">
          {currentAnalysis?.recommendations.map((rec, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-blue-900">{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderIndividuals = () => (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="flex items-center space-x-4">
        <select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="All">All Risk Levels</option>
          <option value="Critical">Critical Risk</option>
          <option value="High">High Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="Low">Low Risk</option>
        </select>
      </div>

      {/* Individual Animals Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4">Animal</th>
                <th className="text-right py-3 px-4">Inbreeding Coeff.</th>
                <th className="text-right py-3 px-4">Genomic F</th>
                <th className="text-right py-3 px-4">ROH Length</th>
                <th className="text-center py-3 px-4">Risk Level</th>
                <th className="text-right py-3 px-4">Generation</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.slice(0, 50).map((animal, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <div className="font-medium">{animal.animalName}</div>
                      <div className="text-xs text-gray-500">{animal.internalNumber}</div>
                    </div>
                  </td>
                  <td className="text-right py-3 px-4 font-medium">
                    {(animal.inbreedingCoeff * 100).toFixed(2)}%
                  </td>
                  <td className="text-right py-3 px-4">
                    {(animal.genomicInbreeding * 100).toFixed(2)}%
                  </td>
                  <td className="text-right py-3 px-4">
                    {animal.rohLength.toFixed(1)} Mb
                  </td>
                  <td className="text-center py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(animal.riskLevel)}`}>
                      {animal.riskLevel}
                    </span>
                  </td>
                  <td className="text-right py-3 px-4">{animal.generation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderROH = () => (
    <div className="space-y-6">
      {/* ROH Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Recent', 'Intermediate', 'Ancient'].map(category => {
          const segments = rohSegments.filter(s => s.category === category);
          const totalLength = segments.reduce((sum, s) => sum + s.length, 0) / 1000000;
          
          return (
            <div key={category} className="bg-white border border-gray-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{segments.length}</div>
              <div className="text-sm text-gray-600">{category} ROH Segments</div>
              <div className="text-xs text-gray-500 mt-1">{totalLength.toFixed(1)} Mb total</div>
            </div>
          );
        })}
      </div>

      {/* ROH Chromosome View */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Runs of Homozygosity by Chromosome</h3>
        
        <div className="space-y-2">
          {Array.from({length: 29}, (_, i) => {
            const chr = i + 1;
            const chrSegments = rohSegments.filter(s => s.chromosome === chr);
            const chrLength = 150000000; // Approximate chromosome length
            
            return (
              <div key={chr} className="flex items-center space-x-3">
                <div className="w-8 text-xs text-gray-600 text-right">Chr{chr}</div>
                <div className="flex-1 relative">
                  <div className="h-6 bg-gray-100 rounded border">
                    {chrSegments.map((segment, segIndex) => (
                      <div
                        key={segIndex}
                        className={`absolute h-6 rounded ${
                          segment.category === 'Recent' ? 'bg-red-500' :
                          segment.category === 'Intermediate' ? 'bg-yellow-500' :
                          'bg-blue-500'
                        }`}
                        style={{
                          left: `${(segment.start / chrLength) * 100}%`,
                          width: `${(segment.length / chrLength) * 100}%`
                        }}
                        title={`${segment.category}: ${(segment.length / 1000000).toFixed(1)} Mb`}
                      ></div>
                    ))}
                  </div>
                </div>
                <div className="w-12 text-xs text-gray-600 text-right">
                  {chrSegments.length}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center space-x-6 mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">Recent (&gt;3 Mb)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-600">Intermediate (1.5-3 Mb)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm text-gray-600">Ancient (&lt;1.5 Mb)</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTrends = () => (
    <div className="space-y-6">
      {/* Inbreeding Trend */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Inbreeding Trend Over Generations</h3>
        
        <div className="h-64 bg-gray-50 rounded-lg flex items-end justify-center space-x-4 p-4">
          {currentAnalysis?.metrics.inbreedingTrend.map((value, index) => (
            <div key={index} className="flex flex-col items-center space-y-2">
              <div 
                className="bg-orange-600 rounded-t w-12 transition-all duration-500"
                style={{ height: `${value * 3000}px` }}
              ></div>
              <div className="text-xs text-gray-600">Gen {index + 1}</div>
              <div className="text-xs font-medium">{(value * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottleneck Events */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historical Bottleneck Events</h3>
        
        <div className="space-y-3">
          {currentAnalysis?.metrics.bottleneckEvents.map((event, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <div>
                  <div className="font-medium text-yellow-900">Generation {event.generation}</div>
                  <div className="text-sm text-yellow-700">{event.cause}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-yellow-900">{(event.severity * 100).toFixed(0)}%</div>
                <div className="text-xs text-yellow-700">Severity</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Population Projections */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Population Projections</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Effective Population Size</h4>
            <div className="h-32 bg-gray-50 rounded-lg flex items-end justify-center space-x-2 p-4">
              {[0, 1, 2, 3, 4].map(gen => {
                const size = (currentAnalysis?.metrics.effectivePopulationSize || 87) * (0.95 ** gen);
                return (
                  <div key={gen} className="flex flex-col items-center space-y-1">
                    <div 
                      className="bg-purple-600 rounded-t w-8 transition-all duration-500"
                      style={{ height: `${(size / 100) * 80}px` }}
                    ></div>
                    <div className="text-xs text-gray-600">+{gen}</div>
                    <div className="text-xs font-medium">{size.toFixed(0)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Predicted Inbreeding</h4>
            <div className="h-32 bg-gray-50 rounded-lg flex items-end justify-center space-x-2 p-4">
              {[0, 1, 2, 3, 4].map(gen => {
                const inbreeding = (currentAnalysis?.metrics.averageInbreeding || 0.064) + (gen * 0.008);
                return (
                  <div key={gen} className="flex flex-col items-center space-y-1">
                    <div 
                      className="bg-red-600 rounded-t w-8 transition-all duration-500"
                      style={{ height: `${inbreeding * 800}px` }}
                    ></div>
                    <div className="text-xs text-gray-600">+{gen}</div>
                    <div className="text-xs font-medium">{(inbreeding * 100).toFixed(1)}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Inbreeding Analysis</h2>
            <p className="text-gray-600 mt-1">Comprehensive inbreeding assessment and management tools</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
            <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <RefreshCw className="h-4 w-4" />
              <span>Run Analysis</span>
            </button>
          </div>
        </div>

        {/* Analysis Selector */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedAnalysis}
            onChange={(e) => setSelectedAnalysis(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {analyses.map(analysis => (
              <option key={analysis.id} value={analysis.id}>{analysis.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* View Type Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setViewType('overview')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'overview' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setViewType('individuals')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'individuals' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Individual Animals
          </button>
          <button
            onClick={() => setViewType('roh')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'roh' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            ROH Analysis
          </button>
          <button
            onClick={() => setViewType('trends')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'trends' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Trends & Projections
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div>
        {viewType === 'overview' && renderOverview()}
        {viewType === 'individuals' && renderIndividuals()}
        {viewType === 'roh' && renderROH()}
        {viewType === 'trends' && renderTrends()}
      </div>
    </div>
  );
};

export default InbreedingAnalysis; 