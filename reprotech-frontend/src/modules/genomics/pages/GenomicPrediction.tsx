import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Target, 
  BarChart3, 
  TrendingUp, 
  Database, 
  Download, 
  Play, 
  Settings, 
  RefreshCw,
  Eye,
  Zap,
  Activity,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Layers,
  Grid,
  Maximize
} from 'lucide-react';

interface PredictionModel {
  id: string;
  name: string;
  type: 'GBLUP' | 'Random Forest' | 'SVM' | 'Neural Network' | 'Elastic Net';
  trait: string;
  status: 'Training' | 'Completed' | 'Failed' | 'Validating';
  progress: number;
  trainingSet: number;
  validationSet: number;
  snps: number;
  accuracy: number;
  correlation: number;
  mse: number;
  bias: number;
  hyperparameters: {
    [key: string]: any;
  };
  crossValidation: {
    folds: number;
    accuracy: number[];
    correlation: number[];
  };
  createdAt: string;
}

interface Prediction {
  animalId: string;
  animalName: string;
  trueValue?: number;
  predictedValue: number;
  reliability: number;
  genomicValue: number;
  parentAverage: number;
  breedingValue: number;
}

interface ModelComparison {
  trait: string;
  models: {
    name: string;
    accuracy: number;
    correlation: number;
    mse: number;
    bias: number;
  }[];
}

const GenomicPrediction: React.FC = () => {
  const [models, setModels] = useState<PredictionModel[]>([
    {
      id: 'model001',
      name: 'Milk Yield GBLUP',
      type: 'GBLUP',
      trait: 'Milk Yield (kg/day)',
      status: 'Completed',
      progress: 100,
      trainingSet: 2284,
      validationSet: 563,
      snps: 48562,
      accuracy: 0.847,
      correlation: 0.892,
      mse: 2.34,
      bias: 0.012,
      hyperparameters: {
        heritability: 0.35,
        genomicMatrix: 'VanRaden'
      },
      crossValidation: {
        folds: 5,
        accuracy: [0.834, 0.851, 0.842, 0.856, 0.847],
        correlation: [0.885, 0.896, 0.888, 0.901, 0.892]
      },
      createdAt: '2024-01-15'
    },
    {
      id: 'model002',
      name: 'Milk Yield Random Forest',
      type: 'Random Forest',
      trait: 'Milk Yield (kg/day)',
      status: 'Completed',
      progress: 100,
      trainingSet: 2284,
      validationSet: 563,
      snps: 48562,
      accuracy: 0.823,
      correlation: 0.876,
      mse: 2.67,
      bias: -0.034,
      hyperparameters: {
        nTrees: 500,
        maxDepth: 10,
        minSamplesLeaf: 5
      },
      crossValidation: {
        folds: 5,
        accuracy: [0.811, 0.829, 0.825, 0.831, 0.819],
        correlation: [0.869, 0.881, 0.874, 0.883, 0.873]
      },
      createdAt: '2024-01-16'
    },
    {
      id: 'model003',
      name: 'Feed Efficiency Neural Network',
      type: 'Neural Network',
      trait: 'Feed Conversion Ratio',
      status: 'Training',
      progress: 73,
      trainingSet: 1823,
      validationSet: 456,
      snps: 48562,
      accuracy: 0,
      correlation: 0,
      mse: 0,
      bias: 0,
      hyperparameters: {
        layers: [128, 64, 32],
        activation: 'ReLU',
        learningRate: 0.001,
        epochs: 100
      },
      crossValidation: {
        folds: 5,
        accuracy: [],
        correlation: []
      },
      createdAt: '2024-01-18'
    }
  ]);

  const [selectedModel, setSelectedModel] = useState<string>('model001');
  const [showSettings, setShowSettings] = useState(false);
  const [viewType, setViewType] = useState<'accuracy' | 'predictions' | 'comparison'>('accuracy');
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  useEffect(() => {
    // Generate mock predictions
    const mockPredictions: Prediction[] = [];
    for (let i = 0; i < 50; i++) {
      const trueValue = 25 + Math.random() * 15; // Milk yield 25-40 kg/day
      const genomicValue = trueValue + (Math.random() - 0.5) * 4;
      const parentAverage = trueValue + (Math.random() - 0.5) * 3;
      const predictedValue = genomicValue + (Math.random() - 0.5) * 2;
      
      mockPredictions.push({
        animalId: `RT-${String(i + 1).padStart(4, '0')}`,
        animalName: `Animal ${i + 1}`,
        trueValue,
        predictedValue,
        reliability: 0.7 + Math.random() * 0.3,
        genomicValue,
        parentAverage,
        breedingValue: genomicValue * 0.8 + parentAverage * 0.2
      });
    }
    setPredictions(mockPredictions);
  }, []);

  const currentModel = models.find(m => m.id === selectedModel);

  const modelComparisons: ModelComparison[] = [
    {
      trait: 'Milk Yield',
      models: [
        { name: 'GBLUP', accuracy: 0.847, correlation: 0.892, mse: 2.34, bias: 0.012 },
        { name: 'Random Forest', accuracy: 0.823, correlation: 0.876, mse: 2.67, bias: -0.034 },
        { name: 'SVM', accuracy: 0.801, correlation: 0.854, mse: 2.89, bias: 0.056 },
        { name: 'Neural Network', accuracy: 0.834, correlation: 0.881, mse: 2.45, bias: -0.021 }
      ]
    }
  ];

  const runNewModel = () => {
    const newModel: PredictionModel = {
      id: `model${Date.now()}`,
      name: 'New Prediction Model',
      type: 'GBLUP',
      trait: 'Custom Trait',
      status: 'Training',
      progress: 0,
      trainingSet: 1000,
      validationSet: 250,
      snps: 50000,
      accuracy: 0,
      correlation: 0,
      mse: 0,
      bias: 0,
      hyperparameters: {},
      crossValidation: {
        folds: 5,
        accuracy: [],
        correlation: []
      },
      createdAt: new Date().toISOString().split('T')[0]
    };
    setModels([...models, newModel]);
  };

  const renderAccuracyPlot = () => {
    const data = predictions.filter(p => p.trueValue !== undefined);
    
    return (
      <div className="relative bg-gray-50 rounded-lg border border-gray-200 h-96">
        <svg width="100%" height="100%" className="overflow-visible">
          {/* Perfect prediction line */}
          <line x1="60" y1="340" x2="540" y2="80" stroke="#6B7280" strokeWidth="2" strokeDasharray="5,5" />

          {/* Axes */}
          <line x1="60" y1="340" x2="540" y2="340" stroke="#374151" strokeWidth="2" />
          <line x1="60" y1="340" x2="60" y2="80" stroke="#374151" strokeWidth="2" />

          {/* Data points */}
          {data.map((pred, index) => {
            const x = 60 + ((pred.trueValue! - 25) / 15) * 480;
            const y = 340 - ((pred.predictedValue - 25) / 15) * 260;
            const reliability = pred.reliability;
            
            return (
              <circle
                key={index}
                cx={Math.max(60, Math.min(540, x))}
                cy={Math.max(80, Math.min(340, y))}
                r={3 + reliability * 2}
                fill="#3B82F6"
                fillOpacity={0.6 + reliability * 0.4}
                stroke="#1E40AF"
                strokeWidth="1"
                className="hover:r-6 cursor-pointer"
              >
                <title>{`${pred.animalName}: True=${pred.trueValue?.toFixed(1)}, Pred=${pred.predictedValue.toFixed(1)}, Rel=${(reliability * 100).toFixed(0)}%`}</title>
              </circle>
            );
          })}

          {/* Axis labels */}
          <text x="300" y="375" textAnchor="middle" className="text-sm fill-gray-600">
            True Breeding Value
          </text>
          <text x="30" y="210" textAnchor="middle" className="text-sm fill-gray-600" transform="rotate(-90 30 210)">
            Predicted Breeding Value
          </text>

          {/* Axis tick labels */}
          {[25, 30, 35, 40].map(val => (
            <g key={val}>
              <text x={60 + ((val - 25) / 15) * 480} y="355" textAnchor="middle" className="text-xs fill-gray-500">
                {val}
              </text>
              <text x="50" y={340 - ((val - 25) / 15) * 260} textAnchor="end" className="text-xs fill-gray-500">
                {val}
              </text>
            </g>
          ))}
        </svg>

        {/* R² display */}
        <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm">
            <div className="font-medium text-gray-900">Accuracy Metrics</div>
            <div className="text-gray-600">R² = {currentModel?.correlation.toFixed(3)}</div>
            <div className="text-gray-600">MSE = {currentModel?.mse.toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderModelComparison = () => {
    const comparison = modelComparisons[0];
    
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">{comparison.trait} Model Comparison</h4>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2">Model</th>
                  <th className="text-right py-2">Accuracy</th>
                  <th className="text-right py-2">Correlation</th>
                  <th className="text-right py-2">MSE</th>
                  <th className="text-right py-2">Bias</th>
                </tr>
              </thead>
              <tbody>
                {comparison.models.map((model, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-2 font-medium">{model.name}</td>
                    <td className="text-right py-2">
                      <div className="flex items-center justify-end space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${model.accuracy * 100}%` }}
                          ></div>
                        </div>
                        <span>{model.accuracy.toFixed(3)}</span>
                      </div>
                    </td>
                    <td className="text-right py-2">{model.correlation.toFixed(3)}</td>
                    <td className="text-right py-2">{model.mse.toFixed(2)}</td>
                    <td className="text-right py-2">
                      <span className={model.bias >= 0 ? 'text-red-600' : 'text-green-600'}>
                        {model.bias >= 0 ? '+' : ''}{model.bias.toFixed(3)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance Chart */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Accuracy Comparison</h4>
          <div className="h-64 bg-gray-50 rounded-lg flex items-end justify-center space-x-4 p-4">
            {comparison.models.map((model, index) => (
              <div key={index} className="flex flex-col items-center space-y-2">
                <div 
                  className="bg-blue-600 rounded-t w-12 transition-all duration-500"
                  style={{ height: `${model.accuracy * 200}px` }}
                ></div>
                <div className="text-xs text-gray-600 text-center transform -rotate-45 origin-center">
                  {model.name}
                </div>
              </div>
            ))}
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
            <h2 className="text-2xl font-bold text-gray-900">Genomic Prediction</h2>
            <p className="text-gray-600 mt-1">Machine learning models for genomic breeding value prediction</p>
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
              onClick={runNewModel}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Brain className="h-4 w-4" />
              <span>Train Model</span>
            </button>
          </div>
        </div>

        {/* Model Selector */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {models.map(model => (
              <option key={model.id} value={model.id}>{model.name} ({model.type})</option>
            ))}
          </select>
          
          {currentModel?.status === 'Training' && (
            <div className="flex items-center space-x-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentModel.progress}%` }}
                ></div>
              </div>
              <span className="text-sm text-gray-600">{currentModel.progress}%</span>
            </div>
          )}
        </div>
      </div>

      {/* View Type Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setViewType('accuracy')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'accuracy' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Accuracy Plot
          </button>
          <button
            onClick={() => setViewType('predictions')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'predictions' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Predictions
          </button>
          <button
            onClick={() => setViewType('comparison')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'comparison' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Model Comparison
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {viewType === 'accuracy' ? 'Prediction Accuracy' : 
               viewType === 'predictions' ? 'Individual Predictions' : 'Model Comparison'}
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

          {viewType === 'accuracy' && renderAccuracyPlot()}
          
          {viewType === 'predictions' && (
            <div className="space-y-4">
              <div className="max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white border-b border-gray-200">
                    <tr>
                      <th className="text-left py-2">Animal</th>
                      <th className="text-right py-2">Predicted</th>
                      <th className="text-right py-2">True Value</th>
                      <th className="text-right py-2">Reliability</th>
                      <th className="text-right py-2">Genomic EBV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions.slice(0, 20).map((pred, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2">
                          <div>
                            <div className="font-medium">{pred.animalName}</div>
                            <div className="text-xs text-gray-500">{pred.animalId}</div>
                          </div>
                        </td>
                        <td className="text-right py-2 font-medium">{pred.predictedValue.toFixed(2)}</td>
                        <td className="text-right py-2">{pred.trueValue?.toFixed(2) || '-'}</td>
                        <td className="text-right py-2">
                          <div className="flex items-center justify-end space-x-2">
                            <div className="w-12 bg-gray-200 rounded-full h-1">
                              <div 
                                className="bg-blue-600 h-1 rounded-full"
                                style={{ width: `${pred.reliability * 100}%` }}
                              ></div>
                            </div>
                            <span>{(pred.reliability * 100).toFixed(0)}%</span>
                          </div>
                        </td>
                        <td className="text-right py-2">{pred.genomicValue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {viewType === 'comparison' && renderModelComparison()}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Model Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Summary</h3>
            {currentModel && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Model Type:</span>
                  <span className="font-medium">{currentModel.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Trait:</span>
                  <span className="font-medium">{currentModel.trait}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Training Set:</span>
                  <span className="font-medium">{currentModel.trainingSet.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Validation Set:</span>
                  <span className="font-medium">{currentModel.validationSet.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SNPs:</span>
                  <span className="font-medium">{currentModel.snps.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    currentModel.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    currentModel.status === 'Training' ? 'bg-blue-100 text-blue-800' :
                    currentModel.status === 'Validating' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {currentModel.status}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Performance Metrics */}
          {currentModel?.status === 'Completed' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Accuracy</span>
                    <span className="font-medium">{(currentModel.accuracy * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${currentModel.accuracy * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Correlation</span>
                    <span className="font-medium">{currentModel.correlation.toFixed(3)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${currentModel.correlation * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">MSE:</span>
                      <span className="ml-1 font-medium">{currentModel.mse.toFixed(3)}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Bias:</span>
                      <span className={`ml-1 font-medium ${currentModel.bias >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {currentModel.bias >= 0 ? '+' : ''}{currentModel.bias.toFixed(3)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cross Validation */}
          {currentModel?.crossValidation && currentModel.crossValidation.accuracy.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cross Validation</h3>
              <div className="space-y-3">
                <div className="text-sm">
                  <span className="text-gray-500">Folds:</span>
                  <span className="ml-1 font-medium">{currentModel.crossValidation.folds}</span>
                </div>
                
                <div className="space-y-2">
                  {currentModel.crossValidation.accuracy.map((acc, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Fold {index + 1}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-1">
                          <div 
                            className="bg-blue-600 h-1 rounded-full"
                            style={{ width: `${acc * 100}%` }}
                          ></div>
                        </div>
                        <span className="font-medium w-12 text-right">{(acc * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-gray-100 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Mean Accuracy:</span>
                    <span className="font-medium">
                      {(currentModel.crossValidation.accuracy.reduce((a, b) => a + b, 0) / currentModel.crossValidation.accuracy.length * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Hyperparameters */}
          {currentModel && Object.keys(currentModel.hyperparameters).length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Hyperparameters</h3>
              <div className="space-y-2 text-sm">
                {Object.entries(currentModel.hyperparameters).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-500">{key}:</span>
                    <span className="font-medium">
                      {Array.isArray(value) ? value.join(', ') : String(value)}
                    </span>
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

export default GenomicPrediction; 