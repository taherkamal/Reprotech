import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  ScatterChart, 
  Target, 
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
  Zap,
  AlertTriangle,
  CheckCircle,
  Info,
  FileText,
  Maximize,
  Grid,
  Activity
} from 'lucide-react';

interface GWASResult {
  snpId: string;
  chromosome: number;
  position: number;
  pValue: number;
  beta: number;
  se: number;
  af: number;
  maf: number;
  gene?: string;
  geneDistance?: number;
  annotation?: string;
}

interface GWASAnalysis {
  id: string;
  name: string;
  trait: string;
  dataset: string;
  status: 'Running' | 'Completed' | 'Failed' | 'Queued';
  progress: number;
  samples: number;
  snps: number;
  significantSNPs: number;
  suggestiveSNPs: number;
  model: 'Linear' | 'Logistic' | 'Mixed Model';
  covariates: string[];
  genomicInflation: number;
  createdAt: string;
  results?: GWASResult[];
}

interface Candidate {
  gene: string;
  chromosome: number;
  start: number;
  end: number;
  snpCount: number;
  topSNP: string;
  topPValue: number;
  function: string;
  pathways: string[];
}

const GWASAnalysis: React.FC = () => {
  const [analyses, setAnalyses] = useState<GWASAnalysis[]>([
    {
      id: 'gwas001',
      name: 'Milk Production GWAS',
      trait: 'Milk Yield (kg/day)',
      dataset: 'Holstein Dairy Cattle 50K',
      status: 'Completed',
      progress: 100,
      samples: 2847,
      snps: 48562,
      significantSNPs: 27,
      suggestiveSNPs: 184,
      model: 'Mixed Model',
      covariates: ['Age', 'Parity', 'Season', 'Farm'],
      genomicInflation: 1.05,
      createdAt: '2024-01-15'
    },
    {
      id: 'gwas002',
      name: 'Feed Efficiency Analysis',
      trait: 'Feed Conversion Ratio',
      dataset: 'Holstein Dairy Cattle 50K',
      status: 'Running',
      progress: 65,
      samples: 1823,
      snps: 48562,
      significantSNPs: 0,
      suggestiveSNPs: 0,
      model: 'Linear',
      covariates: ['Age', 'Weight', 'Diet'],
      genomicInflation: 0,
      createdAt: '2024-01-18'
    },
    {
      id: 'gwas003',
      name: 'Disease Resistance GWAS',
      trait: 'Mastitis Susceptibility',
      dataset: 'Holstein Dairy Cattle 50K',
      status: 'Queued',
      progress: 0,
      samples: 2203,
      snps: 48562,
      significantSNPs: 0,
      suggestiveSNPs: 0,
      model: 'Logistic',
      covariates: ['Age', 'Parity', 'Farm', 'Season'],
      genomicInflation: 0,
      createdAt: '2024-01-20'
    }
  ]);

  const [selectedAnalysis, setSelectedAnalysis] = useState<string>('gwas001');
  const [showSettings, setShowSettings] = useState(false);
  const [plotType, setPlotType] = useState<'manhattan' | 'qq' | 'regional'>('manhattan');
  const [pValueThreshold, setPValueThreshold] = useState(5e-8);
  const [selectedChromosome, setSelectedChromosome] = useState<number | 'all'>('all');

  // Mock GWAS results
  const [gwasResults, setGwasResults] = useState<GWASResult[]>([]);
  const [candidateGenes, setCandidateGenes] = useState<Candidate[]>([]);

  useEffect(() => {
    // Generate mock GWAS results
    const mockResults: GWASResult[] = [];
    const genes = ['DGAT1', 'ABCG2', 'GHR', 'FASN', 'SCD1', 'ACACA', 'PPARG', 'LEP'];
    
    for (let chr = 1; chr <= 29; chr++) {
      const snpsPerChr = Math.floor(Math.random() * 2000) + 500;
      for (let i = 0; i < snpsPerChr; i++) {
        const position = Math.floor(Math.random() * 100000000) + 1000000;
        let pValue = Math.random();
        
        // Create some significant SNPs
        if (Math.random() < 0.001) {
          pValue = Math.random() * 1e-8;
        } else if (Math.random() < 0.01) {
          pValue = Math.random() * 1e-5;
        }

        const result: GWASResult = {
          snpId: `rs${chr}${i.toString().padStart(6, '0')}`,
          chromosome: chr,
          position,
          pValue,
          beta: (Math.random() - 0.5) * 2,
          se: Math.random() * 0.5 + 0.1,
          af: Math.random(),
          maf: Math.random() * 0.5,
          gene: Math.random() < 0.1 ? genes[Math.floor(Math.random() * genes.length)] : undefined,
          geneDistance: Math.random() < 0.1 ? Math.floor(Math.random() * 50000) : undefined,
          annotation: Math.random() < 0.05 ? 'Coding' : Math.random() < 0.1 ? 'Regulatory' : 'Intergenic'
        };
        mockResults.push(result);
      }
    }

    setGwasResults(mockResults.sort((a, b) => a.pValue - b.pValue));

    // Generate candidate genes
    const candidates: Candidate[] = genes.map((gene, index) => ({
      gene,
      chromosome: Math.floor(Math.random() * 29) + 1,
      start: Math.floor(Math.random() * 100000000),
      end: Math.floor(Math.random() * 100000000) + 50000,
      snpCount: Math.floor(Math.random() * 20) + 5,
      topSNP: `rs${Math.floor(Math.random() * 1000000)}`,
      topPValue: Math.random() * 1e-6,
      function: ['Metabolism', 'Immune Response', 'Growth', 'Lactation'][Math.floor(Math.random() * 4)],
      pathways: ['Fatty Acid Biosynthesis', 'Milk Protein Synthesis', 'Hormone Signaling'].slice(0, Math.floor(Math.random() * 3) + 1)
    }));

    setCandidateGenes(candidates);
  }, []);

  const currentAnalysis = analyses.find(a => a.id === selectedAnalysis);
  
  const significantResults = gwasResults.filter(r => r.pValue < 5e-8);
  const suggestiveResults = gwasResults.filter(r => r.pValue < 1e-5 && r.pValue >= 5e-8);

  const getChromosomeColor = (chr: number) => {
    return chr % 2 === 0 ? '#3B82F6' : '#1E40AF';
  };

  const runNewGWAS = () => {
    const newAnalysis: GWASAnalysis = {
      id: `gwas${Date.now()}`,
      name: 'New GWAS Analysis',
      trait: 'Custom Trait',
      dataset: 'User Dataset',
      status: 'Queued',
      progress: 0,
      samples: 1000,
      snps: 50000,
      significantSNPs: 0,
      suggestiveSNPs: 0,
      model: 'Linear',
      covariates: [],
      genomicInflation: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setAnalyses([...analyses, newAnalysis]);
  };

  const renderManhattanPlot = () => {
    const filteredResults = selectedChromosome === 'all' 
      ? gwasResults 
      : gwasResults.filter(r => r.chromosome === selectedChromosome);

    return (
      <div className="relative bg-gray-50 rounded-lg border border-gray-200 h-96">
        <svg width="100%" height="100%" className="overflow-visible">
          {/* Background grid */}
          <defs>
            <pattern id="grid" width="50" height="20" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 20" fill="none" stroke="#F3F4F6" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Significance threshold line */}
          <line 
            x1="60" 
            y1={80 + (340 - 80) * (1 - Math.log10(5e-8) / 10)} 
            x2="940" 
            y2={80 + (340 - 80) * (1 - Math.log10(5e-8) / 10)} 
            stroke="#EF4444" 
            strokeWidth="2" 
            strokeDasharray="5,5"
          />

          {/* Suggestive threshold line */}
          <line 
            x1="60" 
            y1={80 + (340 - 80) * (1 - Math.log10(1e-5) / 10)} 
            x2="940" 
            y2={80 + (340 - 80) * (1 - Math.log10(1e-5) / 10)} 
            stroke="#F59E0B" 
            strokeWidth="1" 
            strokeDasharray="3,3"
          />

          {/* Axes */}
          <line x1="60" y1="340" x2="940" y2="340" stroke="#374151" strokeWidth="2" />
          <line x1="60" y1="340" x2="60" y2="80" stroke="#374151" strokeWidth="2" />

          {/* Data points */}
          {filteredResults.slice(0, 1000).map((result, index) => {
            const x = 60 + ((result.chromosome - 1) / 29) * 880 + (result.position / 100000000) * (880 / 29);
            const y = 340 - (Math.log10(result.pValue) / -10) * 260;
            const color = result.pValue < 5e-8 ? '#EF4444' : 
                         result.pValue < 1e-5 ? '#F59E0B' : 
                         getChromosomeColor(result.chromosome);
            
            return (
              <circle
                key={index}
                cx={x}
                cy={Math.max(80, Math.min(340, y))}
                r={result.pValue < 5e-8 ? "3" : "2"}
                fill={color}
                fillOpacity="0.7"
                className="hover:r-4 cursor-pointer"
              >
                <title>{`${result.snpId} | Chr${result.chromosome} | p=${result.pValue.toExponential(2)}`}</title>
              </circle>
            );
          })}

          {/* Axis labels */}
          <text x="500" y="375" textAnchor="middle" className="text-sm fill-gray-600">
            Chromosome
          </text>
          <text x="30" y="210" textAnchor="middle" className="text-sm fill-gray-600" transform="rotate(-90 30 210)">
            -log₁₀(p-value)
          </text>

          {/* Chromosome labels */}
          {[1, 5, 10, 15, 20, 25, 29].map(chr => (
            <text 
              key={chr}
              x={60 + ((chr - 1) / 29) * 880} 
              y="355" 
              textAnchor="middle" 
              className="text-xs fill-gray-500"
            >
              {chr}
            </text>
          ))}

          {/* Y-axis labels */}
          {[0, 2, 4, 6, 8, 10].map(val => (
            <text 
              key={val}
              x="50" 
              y={340 - (val / 10) * 260} 
              textAnchor="end" 
              className="text-xs fill-gray-500"
            >
              {val}
            </text>
          ))}
        </svg>

        {/* Legend */}
        <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-sm border border-gray-200">
          <div className="space-y-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Significant (p &lt; 5×10⁻⁸)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Suggestive (p &lt; 1×10⁻⁵)</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderQQPlot = () => {
    const observedPValues = gwasResults.map(r => r.pValue).sort((a, b) => a - b);
    const expectedPValues = observedPValues.map((_, i) => (i + 1) / (observedPValues.length + 1));

    return (
      <div className="relative bg-gray-50 rounded-lg border border-gray-200 h-96">
        <svg width="100%" height="100%" className="overflow-visible">
          {/* Unity line */}
          <line x1="60" y1="340" x2="540" y2="80" stroke="#6B7280" strokeWidth="2" strokeDasharray="5,5" />

          {/* Axes */}
          <line x1="60" y1="340" x2="540" y2="340" stroke="#374151" strokeWidth="2" />
          <line x1="60" y1="340" x2="60" y2="80" stroke="#374151" strokeWidth="2" />

          {/* Data points */}
          {expectedPValues.slice(0, 500).map((expected, index) => {
            const observed = observedPValues[index];
            const x = 60 + (Math.log10(expected) / -5) * 480;
            const y = 340 + (Math.log10(observed) / 5) * 260;
            
            return (
              <circle
                key={index}
                cx={Math.max(60, Math.min(540, x))}
                cy={Math.max(80, Math.min(340, y))}
                r="2"
                fill="#3B82F6"
                fillOpacity="0.6"
              />
            );
          })}

          {/* Axis labels */}
          <text x="300" y="375" textAnchor="middle" className="text-sm fill-gray-600">
            Expected -log₁₀(p-value)
          </text>
          <text x="30" y="210" textAnchor="middle" className="text-sm fill-gray-600" transform="rotate(-90 30 210)">
            Observed -log₁₀(p-value)
          </text>
        </svg>

        {/* Lambda info */}
        <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm">
            <div className="font-medium text-gray-900">Genomic Inflation</div>
            <div className="text-gray-600">λ = {currentAnalysis?.genomicInflation.toFixed(3)}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">GWAS Analysis</h2>
            <p className="text-gray-600 mt-1">Genome-wide association studies for trait mapping</p>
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
              onClick={runNewGWAS}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>New GWAS</span>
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
              <option key={analysis.id} value={analysis.id}>{analysis.name} - {analysis.trait}</option>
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plot Type</label>
              <select
                value={plotType}
                onChange={(e) => setPlotType(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="manhattan">Manhattan Plot</option>
                <option value="qq">Q-Q Plot</option>
                <option value="regional">Regional Plot</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chromosome</label>
              <select
                value={selectedChromosome}
                onChange={(e) => setSelectedChromosome(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Chromosomes</option>
                {Array.from({length: 29}, (_, i) => (
                  <option key={i + 1} value={i + 1}>Chromosome {i + 1}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">P-value Threshold</label>
              <select
                value={pValueThreshold}
                onChange={(e) => setPValueThreshold(parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={5e-8}>5×10⁻⁸ (Genome-wide)</option>
                <option value={1e-5}>1×10⁻⁵ (Suggestive)</option>
                <option value={1e-4}>1×10⁻⁴</option>
                <option value={0.05}>0.05 (Nominal)</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="h-4 w-4" />
                <span>Export Results</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Plot */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {plotType === 'manhattan' ? 'Manhattan Plot' : 
               plotType === 'qq' ? 'Q-Q Plot' : 'Regional Plot'}
            </h3>
            <div className="flex items-center space-x-2">
              <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                <Maximize className="h-4 w-4" />
              </button>
              <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>

          {plotType === 'manhattan' && renderManhattanPlot()}
          {plotType === 'qq' && renderQQPlot()}
          {plotType === 'regional' && (
            <div className="bg-gray-50 rounded-lg border border-gray-200 h-96 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">Select a region to view detailed plot</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Analysis Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Summary</h3>
            {currentAnalysis && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Trait:</span>
                  <span className="font-medium">{currentAnalysis.trait}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Model:</span>
                  <span className="font-medium">{currentAnalysis.model}</span>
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
                  <span className="text-gray-500">λ (GC):</span>
                  <span className="font-medium">{currentAnalysis.genomicInflation.toFixed(3)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Significant Results */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Significant Results</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <div className="font-medium text-red-900">Genome-wide Significant</div>
                  <div className="text-sm text-red-600">p &lt; 5×10⁻⁸</div>
                </div>
                <div className="text-2xl font-bold text-red-600">{significantResults.length}</div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div>
                  <div className="font-medium text-yellow-900">Suggestive</div>
                  <div className="text-sm text-yellow-600">p &lt; 1×10⁻⁵</div>
                </div>
                <div className="text-2xl font-bold text-yellow-600">{suggestiveResults.length}</div>
              </div>
            </div>
          </div>

          {/* Top SNPs */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top SNPs</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {gwasResults.slice(0, 10).map((result, index) => (
                <div key={index} className="p-2 border border-gray-100 rounded text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{result.snpId}</div>
                      <div className="text-gray-500">Chr{result.chromosome}:{result.position.toLocaleString()}</div>
                      {result.gene && <div className="text-blue-600">{result.gene}</div>}
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{result.pValue.toExponential(2)}</div>
                      <div className="text-gray-500">β={result.beta.toFixed(3)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Candidate Genes */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Candidate Genes</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {candidateGenes.slice(0, 8).map((gene, index) => (
                <div key={index} className="p-2 border border-gray-100 rounded text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-blue-600">{gene.gene}</div>
                      <div className="text-gray-500">Chr{gene.chromosome}</div>
                      <div className="text-gray-500">{gene.function}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{gene.topPValue.toExponential(2)}</div>
                      <div className="text-gray-500">{gene.snpCount} SNPs</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GWASAnalysis; 