import React, { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  Brain, 
  Target, 
  BarChart3, 
  Settings, 
  Download, 
  Play, 
  RefreshCw,
  Eye,
  Activity,
  Zap,
  Layers,
  Network,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  Info,
  Maximize,
  FileText
} from 'lucide-react';

interface AIModel {
  id: string;
  name: string;
  type: 'Deep Neural Network' | 'Transformer' | 'CNN' | 'LSTM' | 'Ensemble';
  architecture: string;
  traits: string[];
  status: 'Training' | 'Completed' | 'Failed' | 'Deployed';
  progress: number;
  trainingData: {
    samples: number;
    snps: number;
    epochs: number;
    batchSize: number;
  };
  performance: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    auc: number;
  };
  interpretability: {
    featureImportance: { feature: string; importance: number }[];
    shap: boolean;
    lime: boolean;
  };
  deployment: {
    apiEndpoint?: string;
    throughput: number;
    latency: number;
  };
  createdAt: string;
}

interface ModelPrediction {
  animalId: string;
  animalName: string;
  predictions: {
    [trait: string]: {
      value: number;
      confidence: number;
      explanation: string[];
    };
  };
  riskFactors: string[];
  recommendations: string[];
}

interface ModelInsight {
  id: string;
  type: 'Pattern' | 'Anomaly' | 'Correlation' | 'Prediction';
  title: string;
  description: string;
  confidence: number;
  impact: 'High' | 'Medium' | 'Low';
  actionable: boolean;
  relatedTraits: string[];
  evidence: string[];
}

const AIGenomicModel: React.FC = () => {
  const [models, setModels] = useState<AIModel[]>([
    {
      id: 'ai001',
      name: 'Multi-Trait Production Model',
      type: 'Deep Neural Network',
      architecture: 'Dense(512) → Dropout(0.3) → Dense(256) → Dense(128) → Output',
      traits: ['Milk Yield', 'Protein %', 'Fat %', 'SCS'],
      status: 'Deployed',
      progress: 100,
      trainingData: {
        samples: 15847,
        snps: 48562,
        epochs: 150,
        batchSize: 64
      },
      performance: {
        accuracy: 0.924,
        precision: 0.917,
        recall: 0.931,
        f1Score: 0.924,
        auc: 0.967
      },
      interpretability: {
        featureImportance: [
          { feature: 'DGAT1 gene region', importance: 0.23 },
          { feature: 'ABCG2 polymorphism', importance: 0.18 },
          { feature: 'Chromosome 14 cluster', importance: 0.15 },
          { feature: 'GHR pathway', importance: 0.12 }
        ],
        shap: true,
        lime: true
      },
      deployment: {
        apiEndpoint: '/api/ai/production-model',
        throughput: 1000,
        latency: 45
      },
      createdAt: '2024-01-10'
    },
    {
      id: 'ai002',
      name: 'Health Risk Predictor',
      type: 'Transformer',
      architecture: 'Multi-Head Attention → Feed Forward → Layer Norm',
      traits: ['Mastitis Risk', 'Lameness Risk', 'Metabolic Disorders'],
      status: 'Training',
      progress: 67,
      trainingData: {
        samples: 12340,
        snps: 48562,
        epochs: 100,
        batchSize: 32
      },
      performance: {
        accuracy: 0.0,
        precision: 0.0,
        recall: 0.0,
        f1Score: 0.0,
        auc: 0.0
      },
      interpretability: {
        featureImportance: [],
        shap: true,
        lime: false
      },
      deployment: {
        throughput: 0,
        latency: 0
      },
      createdAt: '2024-01-18'
    },
    {
      id: 'ai003',
      name: 'Longevity & Fertility Ensemble',
      type: 'Ensemble',
      architecture: 'XGBoost + Neural Network + Random Forest',
      traits: ['Productive Life', 'Conception Rate', 'Calving Ease'],
      status: 'Completed',
      progress: 100,
      trainingData: {
        samples: 18923,
        snps: 48562,
        epochs: 200,
        batchSize: 128
      },
      performance: {
        accuracy: 0.887,
        precision: 0.893,
        recall: 0.881,
        f1Score: 0.887,
        auc: 0.934
      },
      interpretability: {
        featureImportance: [
          { feature: 'Fertility genes cluster', importance: 0.31 },
          { feature: 'Immune system markers', importance: 0.26 },
          { feature: 'Metabolic pathways', importance: 0.19 }
        ],
        shap: true,
        lime: true
      },
      deployment: {
        throughput: 0,
        latency: 0
      },
      createdAt: '2024-01-12'
    }
  ]);

  const [selectedModel, setSelectedModel] = useState<string>('ai001');
  const [viewType, setViewType] = useState<'overview' | 'predictions' | 'insights' | 'interpretability'>('overview');
  const [predictions, setPredictions] = useState<ModelPrediction[]>([]);
  const [insights, setInsights] = useState<ModelInsight[]>([]);

  useEffect(() => {
    // Generate mock predictions
    const mockPredictions: ModelPrediction[] = [];
    for (let i = 0; i < 20; i++) {
      mockPredictions.push({
        animalId: `RT-${String(i + 1).padStart(4, '0')}`,
        animalName: `Animal ${i + 1}`,
        predictions: {
          'Milk Yield': {
            value: 28 + Math.random() * 12,
            confidence: 0.8 + Math.random() * 0.2,
            explanation: ['High DGAT1 expression', 'Favorable protein variants', 'Optimal nutrition pathway']
          },
          'Protein %': {
            value: 3.2 + Math.random() * 0.8,
            confidence: 0.75 + Math.random() * 0.25,
            explanation: ['Beta-casein A2A2 genotype', 'Enhanced milk protein synthesis']
          },
          'Mastitis Risk': {
            value: Math.random() * 0.3,
            confidence: 0.85 + Math.random() * 0.15,
            explanation: ['Strong immune response genes', 'Low somatic cell count markers']
          }
        },
        riskFactors: Math.random() < 0.3 ? ['Metabolic stress indicators', 'Reduced immune markers'] : [],
        recommendations: [
          'Monitor protein levels closely',
          'Consider targeted nutrition program',
          'Schedule preventive health checks'
        ]
      });
    }
    setPredictions(mockPredictions);

    // Generate mock insights
    const mockInsights: ModelInsight[] = [
      {
        id: 'insight001',
        type: 'Pattern',
        title: 'Novel Genetic Interaction Discovered',
        description: 'AI model identified a previously unknown interaction between DGAT1 and ABCG2 genes that significantly impacts both milk yield and protein content.',
        confidence: 0.94,
        impact: 'High',
        actionable: true,
        relatedTraits: ['Milk Yield', 'Protein %'],
        evidence: [
          'Consistent pattern across 2,847 animals',
          'Validated in independent test set',
          'Biological pathway analysis confirms interaction'
        ]
      },
      {
        id: 'insight002',
        type: 'Anomaly',
        title: 'Unexpected Health Risk Pattern',
        description: 'Model detected animals with high production potential but elevated disease susceptibility markers, suggesting need for balanced selection.',
        confidence: 0.87,
        impact: 'Medium',
        actionable: true,
        relatedTraits: ['Milk Yield', 'Mastitis Risk'],
        evidence: [
          '12% of high-producers show risk markers',
          'Correlation with immune system genes',
          'Confirmed by veterinary records'
        ]
      },
      {
        id: 'insight003',
        type: 'Prediction',
        title: 'Emerging Genetic Variant Impact',
        description: 'AI predicts that a rare variant on chromosome 6 will become increasingly important for heat tolerance in changing climate conditions.',
        confidence: 0.76,
        impact: 'High',
        actionable: true,
        relatedTraits: ['Heat Tolerance', 'Milk Yield'],
        evidence: [
          'Climate simulation models',
          'Historical temperature correlation',
          'Gene function analysis'
        ]
      }
    ];
    setInsights(mockInsights);
  }, []);

  const currentModel = models.find(m => m.id === selectedModel);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Deployed': return 'text-green-600 bg-green-100';
      case 'Completed': return 'text-blue-600 bg-blue-100';
      case 'Training': return 'text-yellow-600 bg-yellow-100';
      case 'Failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Model Performance */}
      {currentModel && currentModel.status === 'Deployed' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600">{(currentModel.performance.accuracy * 100).toFixed(1)}%</div>
            <div className="text-sm text-blue-800">Accuracy</div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600">{(currentModel.performance.precision * 100).toFixed(1)}%</div>
            <div className="text-sm text-green-800">Precision</div>
          </div>
          
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
            <Eye className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-600">{(currentModel.performance.recall * 100).toFixed(1)}%</div>
            <div className="text-sm text-purple-800">Recall</div>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
            <BarChart3 className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-600">{(currentModel.performance.auc * 100).toFixed(1)}%</div>
            <div className="text-sm text-orange-800">AUC</div>
          </div>
          
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-center">
            <Zap className="h-8 w-8 text-teal-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-teal-600">{currentModel.deployment.latency}</div>
            <div className="text-sm text-teal-800">Latency (ms)</div>
          </div>
        </div>
      )}

      {/* Model Architecture */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Architecture</h3>
        {currentModel && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Model Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Type:</span>
                    <span className="font-medium">{currentModel.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Training Samples:</span>
                    <span className="font-medium">{currentModel.trainingData.samples.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">SNPs:</span>
                    <span className="font-medium">{currentModel.trainingData.snps.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Epochs:</span>
                    <span className="font-medium">{currentModel.trainingData.epochs}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Target Traits</h4>
                <div className="flex flex-wrap gap-2">
                  {currentModel.traits.map((trait, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Architecture</h4>
              <div className="p-3 bg-gray-50 rounded-lg font-mono text-sm">
                {currentModel.architecture}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Feature Importance */}
      {currentModel && currentModel.interpretability.featureImportance.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Feature Importance</h3>
          <div className="space-y-3">
            {currentModel.interpretability.featureImportance.map((feature, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">{feature.feature}</span>
                <div className="flex items-center space-x-2 flex-1 max-w-xs">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${feature.importance * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12 text-right">
                    {(feature.importance * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderPredictions = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        {predictions.slice(0, 10).map((pred, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">{pred.animalName}</h4>
                <p className="text-sm text-gray-600">{pred.animalId}</p>
              </div>
              {pred.riskFactors.length > 0 && (
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {Object.entries(pred.predictions).map(([trait, prediction]) => (
                <div key={trait} className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900 mb-1">{trait}</div>
                  <div className="text-lg font-bold text-blue-600 mb-1">
                    {prediction.value.toFixed(trait.includes('%') ? 1 : 0)}
                    {trait.includes('%') ? '%' : trait.includes('Yield') ? ' kg/day' : ''}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-1">
                      <div 
                        className="bg-green-600 h-1 rounded-full"
                        style={{ width: `${prediction.confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-600">
                      {(prediction.confidence * 100).toFixed(0)}% confidence
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {pred.riskFactors.length > 0 && (
              <div className="mb-3">
                <h5 className="text-sm font-medium text-red-900 mb-2">Risk Factors</h5>
                <div className="flex flex-wrap gap-2">
                  {pred.riskFactors.map((risk, riskIndex) => (
                    <span key={riskIndex} className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                      {risk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-2">AI Recommendations</h5>
              <ul className="text-sm text-gray-600 space-y-1">
                {pred.recommendations.map((rec, recIndex) => (
                  <li key={recIndex} className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-4">
      {insights.map((insight, index) => (
        <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg ${
                insight.type === 'Pattern' ? 'bg-blue-100' :
                insight.type === 'Anomaly' ? 'bg-red-100' :
                insight.type === 'Correlation' ? 'bg-green-100' :
                'bg-purple-100'
              }`}>
                {insight.type === 'Pattern' && <Layers className="h-5 w-5 text-blue-600" />}
                {insight.type === 'Anomaly' && <AlertTriangle className="h-5 w-5 text-red-600" />}
                {insight.type === 'Correlation' && <Network className="h-5 w-5 text-green-600" />}
                {insight.type === 'Prediction' && <TrendingUp className="h-5 w-5 text-purple-600" />}
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-900">{insight.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
              </div>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(insight.impact)}`}>
                {insight.impact} Impact
              </span>
              {insight.actionable && (
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                  Actionable
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-2">Related Traits</h5>
              <div className="flex flex-wrap gap-2">
                {insight.relatedTraits.map((trait, traitIndex) => (
                  <span key={traitIndex} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-2">Confidence</h5>
              <div className="flex items-center space-x-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${insight.confidence * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{(insight.confidence * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-2">Supporting Evidence</h5>
            <ul className="text-sm text-gray-600 space-y-1">
              {insight.evidence.map((evidence, evidenceIndex) => (
                <li key={evidenceIndex} className="flex items-start space-x-2">
                  <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <span>{evidence}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );

  const renderInterpretability = () => (
    <div className="space-y-6">
      {/* SHAP Analysis */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Interpretability</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">SHAP Analysis</h4>
            <p className="text-sm text-blue-800 mb-3">
              Shapley Additive exPlanations show how each feature contributes to individual predictions.
            </p>
            <div className="space-y-2">
              <div className="h-32 bg-white rounded border flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                  <div className="text-sm">SHAP Feature Importance Plot</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="text-sm font-medium text-green-900 mb-2">LIME Explanations</h4>
            <p className="text-sm text-green-800 mb-3">
              Local Interpretable Model-agnostic Explanations for individual predictions.
            </p>
            <div className="space-y-2">
              <div className="h-32 bg-white rounded border flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Target className="h-8 w-8 mx-auto mb-2" />
                  <div className="text-sm">Local Feature Contributions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attention Visualization */}
      {currentModel?.type === 'Transformer' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Attention Patterns</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center text-gray-500">
              <Network className="h-12 w-12 mx-auto mb-2" />
              <div className="text-sm">Multi-Head Attention Heatmap</div>
              <div className="text-xs mt-1">Showing genomic region attention weights</div>
            </div>
          </div>
        </div>
      )}

      {/* Model Sensitivity */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sensitivity Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-yellow-600">0.15</div>
            <div className="text-sm text-yellow-800">Noise Sensitivity</div>
          </div>
          
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Layers className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600">0.87</div>
            <div className="text-sm text-blue-800">Feature Stability</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600">0.93</div>
            <div className="text-sm text-green-800">Robustness Score</div>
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
            <h2 className="text-2xl font-bold text-gray-900">AI Genomic Models</h2>
            <p className="text-gray-600 mt-1">Advanced AI models for genomic analysis and prediction</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
            <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <Brain className="h-4 w-4" />
              <span>Train New Model</span>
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
          
          {currentModel && (
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(currentModel.status)}`}>
              {currentModel.status}
            </span>
          )}
          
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
            onClick={() => setViewType('overview')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'overview' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Overview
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
            onClick={() => setViewType('insights')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'insights' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            AI Insights
          </button>
          <button
            onClick={() => setViewType('interpretability')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'interpretability' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Interpretability
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div>
        {viewType === 'overview' && renderOverview()}
        {viewType === 'predictions' && renderPredictions()}
        {viewType === 'insights' && renderInsights()}
        {viewType === 'interpretability' && renderInterpretability()}
      </div>
    </div>
  );
};

export default AIGenomicModel; 