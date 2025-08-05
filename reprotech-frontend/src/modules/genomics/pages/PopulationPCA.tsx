import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  ScatterChart, 
  Users, 
  Database, 
  Download, 
  Play, 
  Settings, 
  Filter,
  Search,
  RefreshCw,
  Eye,
  MapPin,
  Layers,
  TrendingUp,
  Palette,
  Grid,
  Maximize,
  Info,
  Zap
} from 'lucide-react';

interface PCData {
  id: string;
  animalId: string;
  name: string;
  species: string;
  breed: string;
  pc1: number;
  pc2: number;
  pc3: number;
  pc4: number;
  population: string;
  ancestry: {
    [key: string]: number;
  };
}

interface PCAnalysis {
  id: string;
  name: string;
  dataset: string;
  status: 'Running' | 'Completed' | 'Failed';
  progress: number;
  samples: number;
  snps: number;
  components: number;
  varianceExplained: number[];
  populations: string[];
  createdAt: string;
}

const PopulationPCA: React.FC = () => {
  const [analyses, setAnalyses] = useState<PCAnalysis[]>([
    {
      id: 'pca001',
      name: 'Holstein Dairy Population Structure',
      dataset: 'Holstein Dairy Cattle 50K',
      status: 'Completed',
      progress: 100,
      samples: 2847,
      snps: 48562,
      components: 10,
      varianceExplained: [12.8, 8.4, 6.2, 4.9, 3.7, 2.8, 2.1, 1.9, 1.6, 1.4],
      populations: ['North American', 'European', 'Australian', 'South African'],
      createdAt: '2024-01-15'
    },
    {
      id: 'pca002',
      name: 'Arabian Camel Diversity Analysis',
      dataset: 'Arabian Camel Genetics Panel',
      status: 'Running',
      progress: 75,
      samples: 1256,
      snps: 32847,
      components: 8,
      varianceExplained: [15.2, 9.7, 7.1, 5.8, 4.2, 3.1, 2.4, 1.9],
      populations: ['Saudi Arabia', 'UAE', 'Egypt', 'Morocco'],
      createdAt: '2024-01-18'
    }
  ]);

  const [selectedAnalysis, setSelectedAnalysis] = useState<string>('pca001');
  const [showSettings, setShowSettings] = useState(false);
  const [plotType, setPlotType] = useState<'2D' | '3D'>('2D');
  const [colorBy, setColorBy] = useState<'population' | 'breed' | 'ancestry'>('population');
  const [showLoadings, setShowLoadings] = useState(false);

  // Mock PCA data
  const [pcaData, setPcaData] = useState<PCData[]>([]);

  useEffect(() => {
    // Generate mock PCA data
    const mockData: PCData[] = [];
    const populations = ['North American', 'European', 'Australian', 'South African'];
    const breeds = ['Holstein', 'Jersey', 'Brown Swiss', 'Ayrshire'];
    
    for (let i = 0; i < 150; i++) {
      const pop = populations[Math.floor(Math.random() * populations.length)];
      const breed = breeds[Math.floor(Math.random() * breeds.length)];
      
      // Create population-specific clusters
      let basePC1 = 0, basePC2 = 0;
      switch (pop) {
        case 'North American':
          basePC1 = -2 + Math.random() * 2;
          basePC2 = -1 + Math.random() * 2;
          break;
        case 'European':
          basePC1 = 1 + Math.random() * 2;
          basePC2 = -1 + Math.random() * 2;
          break;
        case 'Australian':
          basePC1 = -1 + Math.random() * 2;
          basePC2 = 1 + Math.random() * 2;
          break;
        case 'South African':
          basePC1 = 1 + Math.random() * 2;
          basePC2 = 1 + Math.random() * 2;
          break;
      }

      mockData.push({
        id: `sample_${i + 1}`,
        animalId: `RT-${String(i + 1).padStart(4, '0')}`,
        name: `Animal ${i + 1}`,
        species: 'Bovine',
        breed,
        pc1: basePC1 + (Math.random() - 0.5) * 1.5,
        pc2: basePC2 + (Math.random() - 0.5) * 1.5,
        pc3: (Math.random() - 0.5) * 3,
        pc4: (Math.random() - 0.5) * 2.5,
        population: pop,
        ancestry: {
          [pop]: 0.7 + Math.random() * 0.3,
          [populations.filter(p => p !== pop)[0]]: Math.random() * 0.2,
          [populations.filter(p => p !== pop)[1]]: Math.random() * 0.1
        }
      });
    }
    setPcaData(mockData);
  }, []);

  const currentAnalysis = analyses.find(a => a.id === selectedAnalysis);

  const getPopulationColor = (population: string) => {
    const colors = {
      'North American': '#3B82F6',
      'European': '#EF4444',
      'Australian': '#10B981',
      'South African': '#F59E0B'
    };
    return colors[population as keyof typeof colors] || '#6B7280';
  };

  const getBreedColor = (breed: string) => {
    const colors = {
      'Holstein': '#1F2937',
      'Jersey': '#92400E',
      'Brown Swiss': '#7C2D12',
      'Ayrshire': '#991B1B'
    };
    return colors[breed as keyof typeof colors] || '#6B7280';
  };

  const runNewAnalysis = () => {
    const newAnalysis: PCAnalysis = {
      id: `pca${Date.now()}`,
      name: 'New PCA Analysis',
      dataset: 'User Dataset',
      status: 'Running',
      progress: 0,
      samples: 1000,
      snps: 50000,
      components: 10,
      varianceExplained: [],
      populations: [],
      createdAt: new Date().toISOString().split('T')[0]
    };
    setAnalyses([...analyses, newAnalysis]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Population PCA Analysis</h2>
            <p className="text-gray-600 mt-1">Principal component analysis for population structure visualization</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
            <button
              onClick={runNewAnalysis}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>New Analysis</span>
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
          
          {currentAnalysis?.status === 'Running' && (
            <div className="flex items-center space-x-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentAnalysis.progress}%` }}
                ></div>
              </div>
              <span className="text-sm text-gray-600">{currentAnalysis.progress}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Visualization Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plot Type</label>
              <select
                value={plotType}
                onChange={(e) => setPlotType(e.target.value as '2D' | '3D')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="2D">2D Plot</option>
                <option value="3D">3D Plot</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color By</label>
              <select
                value={colorBy}
                onChange={(e) => setColorBy(e.target.value as 'population' | 'breed' | 'ancestry')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="population">Population</option>
                <option value="breed">Breed</option>
                <option value="ancestry">Ancestry</option>
              </select>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="showLoadings"
                checked={showLoadings}
                onChange={(e) => setShowLoadings(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="showLoadings" className="text-sm text-gray-700">Show Loadings</label>
            </div>

            <div className="flex items-center space-x-2">
              <button className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main PCA Plot */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Principal Component Analysis</h3>
            <div className="flex items-center space-x-2">
              <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                <Maximize className="h-4 w-4" />
              </button>
              <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Plot Container */}
          <div className="relative bg-gray-50 rounded-lg border border-gray-200 h-96 flex items-center justify-center">
            <svg width="100%" height="100%" className="overflow-visible">
              {/* Plot axes */}
              <line x1="60" y1="340" x2="540" y2="340" stroke="#E5E7EB" strokeWidth="2" />
              <line x1="60" y1="340" x2="60" y2="60" stroke="#E5E7EB" strokeWidth="2" />
              
              {/* Axis labels */}
              <text x="300" y="370" textAnchor="middle" className="text-sm fill-gray-600">
                PC1 ({currentAnalysis?.varianceExplained[0]?.toFixed(1)}%)
              </text>
              <text x="30" y="200" textAnchor="middle" className="text-sm fill-gray-600" transform="rotate(-90 30 200)">
                PC2 ({currentAnalysis?.varianceExplained[1]?.toFixed(1)}%)
              </text>

              {/* Data points */}
              {pcaData.map((point, index) => {
                const x = 300 + (point.pc1 * 40);
                const y = 200 - (point.pc2 * 40);
                const color = colorBy === 'population' ? getPopulationColor(point.population) : getBreedColor(point.breed);
                
                return (
                  <circle
                    key={point.id}
                    cx={x}
                    cy={y}
                    r="4"
                    fill={color}
                    fillOpacity="0.7"
                    stroke={color}
                    strokeWidth="1"
                    className="hover:r-6 transition-all cursor-pointer"
                  >
                    <title>{`${point.name} (${point.population})`}</title>
                  </circle>
                );
              })}
            </svg>

            {/* Hover info */}
            <div className="absolute top-4 left-4 bg-white p-3 rounded-lg shadow-sm border border-gray-200 text-sm">
              <div className="font-medium text-gray-900">Interactive PCA Plot</div>
              <div className="text-gray-600">Hover over points for details</div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">
              {colorBy === 'population' ? 'Populations' : 'Breeds'}
            </h4>
            <div className="flex flex-wrap gap-4">
              {colorBy === 'population' 
                ? currentAnalysis?.populations.map(pop => (
                    <div key={pop} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getPopulationColor(pop) }}
                      ></div>
                      <span className="text-sm text-gray-600">{pop}</span>
                    </div>
                  ))
                : ['Holstein', 'Jersey', 'Brown Swiss', 'Ayrshire'].map(breed => (
                    <div key={breed} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getBreedColor(breed) }}
                      ></div>
                      <span className="text-sm text-gray-600">{breed}</span>
                    </div>
                  ))
              }
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Analysis Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Summary</h3>
            {currentAnalysis && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Dataset:</span>
                  <span className="font-medium">{currentAnalysis.dataset}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Samples:</span>
                  <span className="font-medium">{currentAnalysis.samples.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SNPs:</span>
                  <span className="font-medium">{currentAnalysis.snps.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Components:</span>
                  <span className="font-medium">{currentAnalysis.components}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    currentAnalysis.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    currentAnalysis.status === 'Running' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {currentAnalysis.status}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Variance Explained */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Variance Explained</h3>
            <div className="space-y-2">
              {currentAnalysis?.varianceExplained.slice(0, 6).map((variance, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">PC{index + 1}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(variance / 15) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-medium w-12 text-right">{variance.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Population Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Population Distribution</h3>
            <div className="space-y-3">
              {currentAnalysis?.populations.map(pop => {
                const count = pcaData.filter(d => d.population === pop).length;
                const percentage = ((count / pcaData.length) * 100).toFixed(1);
                return (
                  <div key={pop} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getPopulationColor(pop) }}
                      ></div>
                      <span className="text-gray-600">{pop}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{count}</div>
                      <div className="text-xs text-gray-500">{percentage}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full flex items-center space-x-2 px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                <BarChart3 className="h-4 w-4" />
                <span>Scree Plot</span>
              </button>
              <button className="w-full flex items-center space-x-2 px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                <MapPin className="h-4 w-4" />
                <span>Loadings Plot</span>
              </button>
              <button className="w-full flex items-center space-x-2 px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                <TrendingUp className="h-4 w-4" />
                <span>Ancestry Inference</span>
              </button>
              <button className="w-full flex items-center space-x-2 px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                <Users className="h-4 w-4" />
                <span>Population Clustering</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopulationPCA; 