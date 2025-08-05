// Predictive Analytics Dashboard
// Advanced ML-powered insights for farm optimization

import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  TrendingUp, 
  Target,
  AlertTriangle,
  CheckCircle,
  Calendar,
  DollarSign,
  Activity,
  Zap,
  Eye,
  Download,
  RefreshCw,
  Settings,
  BarChart3,
  LineChart,
  PieChart,
  Users,
  Weight,
  Milk,
  Heart,
  Thermometer,
  Clock,
  Award,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';

import { enhancedFarmManagementService } from '../../../services/enhancedFarmManagementService';
import { PredictiveAnalytics, SPECIES_KPI_CONFIGS } from '../../../shared/types/farmManagement';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';

interface PredictionModel {
  id: string;
  name: string;
  type: 'MILK_YIELD' | 'WEIGHT_GAIN' | 'HEALTH_RISK' | 'BREEDING_SUCCESS' | 'MARKET_TIMING';
  accuracy: number;
  lastTrained: string;
  dataPoints: number;
  status: 'ACTIVE' | 'TRAINING' | 'UPDATING' | 'INACTIVE';
}

interface MarketPrediction {
  species: string;
  currentPrice: number;
  predictedPrice: number;
  priceChange: number;
  optimalSellingWindow: {
    start: string;
    end: string;
  };
  marketFactors: {
    demand: number;
    supply: number;
    seasonality: number;
    competition: number;
  };
  confidence: number;
}

interface OptimizationRecommendation {
  id: string;
  category: 'FEEDING' | 'BREEDING' | 'HEALTH' | 'FACILITY' | 'WORKFORCE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  expectedImpact: {
    metric: string;
    improvement: number;
    timeframe: string;
  };
  implementation: {
    effort: 'LOW' | 'MEDIUM' | 'HIGH';
    cost: number;
    duration: string;
  };
  roi: number;
}

const PredictiveAnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSpecies, setSelectedSpecies] = useState<string>('BOVINE');
  const [timeHorizon, setTimeHorizon] = useState<string>('30d');
  
  // Data states
  const [predictionModels, setPredictionModels] = useState<PredictionModel[]>([]);
  const [marketPredictions, setMarketPredictions] = useState<MarketPrediction[]>([]);
  const [optimizationRecommendations, setOptimizationRecommendations] = useState<OptimizationRecommendation[]>([]);
  const [animalPredictions, setAnimalPredictions] = useState<PredictiveAnalytics[]>([]);

  useEffect(() => {
    loadPredictiveData();
  }, [selectedSpecies, timeHorizon]);

  const loadPredictiveData = async () => {
    try {
      setLoading(true);
      
      // Load mock data - in production, this would come from ML models
      const mockModels: PredictionModel[] = [
        {
          id: 'model_1',
          name: 'Milk Yield Forecasting',
          type: 'MILK_YIELD',
          accuracy: 92.5,
          lastTrained: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          dataPoints: 125000,
          status: 'ACTIVE'
        },
        {
          id: 'model_2',
          name: 'Weight Gain Prediction',
          type: 'WEIGHT_GAIN',
          accuracy: 87.3,
          lastTrained: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          dataPoints: 89000,
          status: 'ACTIVE'
        },
        {
          id: 'model_3',
          name: 'Health Risk Assessment',
          type: 'HEALTH_RISK',
          accuracy: 94.1,
          lastTrained: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          dataPoints: 67000,
          status: 'ACTIVE'
        },
        {
          id: 'model_4',
          name: 'Optimal Selling Time',
          type: 'MARKET_TIMING',
          accuracy: 82.7,
          lastTrained: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          dataPoints: 45000,
          status: 'UPDATING'
        }
      ];

      const mockMarketPredictions: MarketPrediction[] = [
        {
          species: 'BOVINE',
          currentPrice: 25.50,
          predictedPrice: 27.20,
          priceChange: 6.67,
          optimalSellingWindow: {
            start: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
            end: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString()
          },
          marketFactors: {
            demand: 85,
            supply: 72,
            seasonality: 68,
            competition: 75
          },
          confidence: 0.89
        },
        {
          species: 'CAMEL',
          currentPrice: 18.75,
          predictedPrice: 20.10,
          priceChange: 7.20,
          optimalSellingWindow: {
            start: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
            end: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()
          },
          marketFactors: {
            demand: 92,
            supply: 68,
            seasonality: 78,
            competition: 65
          },
          confidence: 0.84
        }
      ];

      const mockRecommendations: OptimizationRecommendation[] = [
        {
          id: 'rec_1',
          category: 'FEEDING',
          priority: 'HIGH',
          title: 'Optimize Feed Conversion Ratio',
          description: 'Implement precision feeding system to reduce feed costs by 12% while maintaining growth rates',
          expectedImpact: {
            metric: 'Feed Conversion Ratio',
            improvement: 12,
            timeframe: '90 days'
          },
          implementation: {
            effort: 'MEDIUM',
            cost: 85000,
            duration: '6 weeks'
          },
          roi: 2.4
        },
        {
          id: 'rec_2',
          category: 'HEALTH',
          priority: 'CRITICAL',
          title: 'Implement Predictive Health Monitoring',
          description: 'Deploy IoT sensors for early disease detection, reducing treatment costs by 35%',
          expectedImpact: {
            metric: 'Health Treatment Costs',
            improvement: 35,
            timeframe: '6 months'
          },
          implementation: {
            effort: 'HIGH',
            cost: 150000,
            duration: '12 weeks'
          },
          roi: 3.8
        },
        {
          id: 'rec_3',
          category: 'BREEDING',
          priority: 'MEDIUM',
          title: 'Genetic Selection Optimization',
          description: 'Use genomic data to improve breeding decisions and increase milk yield by 18%',
          expectedImpact: {
            metric: 'Milk Yield',
            improvement: 18,
            timeframe: '12 months'
          },
          implementation: {
            effort: 'MEDIUM',
            cost: 65000,
            duration: '8 weeks'
          },
          roi: 4.2
        }
      ];

      setPredictionModels(mockModels);
      setMarketPredictions(mockMarketPredictions);
      setOptimizationRecommendations(mockRecommendations);

    } catch (error) {
      setError('Failed to load predictive analytics data');
      console.error('Error loading predictive data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModelStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'text-green-600 bg-green-50';
      case 'TRAINING': return 'text-blue-600 bg-blue-50';
      case 'UPDATING': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return ArrowUp;
    if (change < 0) return ArrowDown;
    return Minus;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 font-medium">{error}</p>
          <Button onClick={loadPredictiveData} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8 text-purple-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Predictive Analytics</h1>
            <p className="text-gray-600 mt-1">AI-powered insights for farm optimization</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedSpecies}
            onChange={(e) => setSelectedSpecies(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="BOVINE">Cattle</option>
            <option value="CAMEL">Camel</option>
            <option value="OVINE">Sheep</option>
            <option value="CAPRINE">Goat</option>
          </select>
          <select
            value={timeHorizon}
            onChange={(e) => setTimeHorizon(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="90d">90 Days</option>
            <option value="1y">1 Year</option>
          </select>
          <Button onClick={loadPredictiveData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'overview', label: 'Overview', icon: Activity },
          { key: 'models', label: 'ML Models', icon: Brain },
          { key: 'market', label: 'Market Predictions', icon: TrendingUp },
          { key: 'recommendations', label: 'Optimization', icon: Target }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Predictions Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Milk Yield Forecast</p>
                  <p className="text-2xl font-bold text-blue-600">+12.5%</p>
                </div>
                <Milk className="h-8 w-8 text-blue-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <ArrowUp className="h-4 w-4 text-green-600 mr-1" />
                  <span className="text-green-600">Next 30 days</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Weight Gain Trend</p>
                  <p className="text-2xl font-bold text-green-600">1.45 kg/day</p>
                </div>
                <Weight className="h-8 w-8 text-green-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <ArrowUp className="h-4 w-4 text-green-600 mr-1" />
                  <span className="text-green-600">Above target</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Health Risk Score</p>
                  <p className="text-2xl font-bold text-yellow-600">Low</p>
                </div>
                <Heart className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
                  <span className="text-green-600">15% overall risk</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Market Price</p>
                  <p className="text-2xl font-bold text-purple-600">$27.20</p>
                </div>
                <DollarSign className="h-8 w-8 text-purple-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <ArrowUp className="h-4 w-4 text-green-600 mr-1" />
                  <span className="text-green-600">+6.7% predicted</span>
                </div>
              </div>
            </div>
          </div>

          {/* Prediction Accuracy Overview */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Performance Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {predictionModels.map(model => (
                <div key={model.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900">{model.name}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${getModelStatusColor(model.status)}`}>
                      {model.status}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-1">{model.accuracy}%</div>
                  <div className="text-xs text-gray-500">
                    {model.dataPoints.toLocaleString()} data points
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${model.accuracy}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Insights */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900">Milk Production Trending Up</h4>
                  <p className="text-sm text-blue-800">
                    Current herd is forecasted to increase milk production by 12.5% over the next 30 days based on current feed efficiency and health indicators.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-orange-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-orange-900">Optimal Selling Window Approaching</h4>
                  <p className="text-sm text-orange-800">
                    Market analysis suggests selling {selectedSpecies} livestock in 15-45 days will maximize profit by 6.7% compared to current market prices.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-900">Health Indicators Positive</h4>
                  <p className="text-sm text-green-800">
                    AI health monitoring shows 85% of animals have low health risk scores. Early intervention recommendations available for at-risk animals.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'models' && (
        <div className="space-y-6">
          {/* Model Performance Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {predictionModels.map(model => (
              <div key={model.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{model.name}</h3>
                  <span className={`px-3 py-1 text-sm rounded-full ${getModelStatusColor(model.status)}`}>
                    {model.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Accuracy</p>
                    <p className="text-2xl font-bold text-green-600">{model.accuracy}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Data Points</p>
                    <p className="text-2xl font-bold text-blue-600">{model.dataPoints.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Last Trained</p>
                  <p className="text-sm text-gray-900">{new Date(model.lastTrained).toLocaleDateString()}</p>
                </div>
                
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retrain
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Model Training Schedule */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Training Schedule</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Milk Yield Forecasting</p>
                  <p className="text-sm text-gray-600">Next training: Weekly (Auto)</p>
                </div>
                <span className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-full">Active</span>
              </div>
              
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Health Risk Assessment</p>
                  <p className="text-sm text-gray-600">Next training: Daily (Auto)</p>
                </div>
                <span className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-full">Active</span>
              </div>
              
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Market Timing Prediction</p>
                  <p className="text-sm text-gray-600">Next training: In progress</p>
                </div>
                <span className="px-3 py-1 text-sm bg-orange-100 text-orange-800 rounded-full">Updating</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'market' && (
        <div className="space-y-6">
          {/* Market Predictions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {marketPredictions.map(prediction => {
              const TrendIcon = getTrendIcon(prediction.priceChange);
              return (
                <div key={prediction.species} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{prediction.species}</h3>
                    <div className="flex items-center space-x-2">
                      <TrendIcon className={`h-5 w-5 ${prediction.priceChange > 0 ? 'text-green-600' : 'text-red-600'}`} />
                      <span className={`text-sm font-medium ${prediction.priceChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {prediction.priceChange > 0 ? '+' : ''}{prediction.priceChange.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Current Price</p>
                      <p className="text-xl font-bold text-gray-900">{formatCurrency(prediction.currentPrice)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Predicted Price</p>
                      <p className="text-xl font-bold text-green-600">{formatCurrency(prediction.predictedPrice)}</p>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Optimal Selling Window</p>
                    <p className="text-sm text-gray-900">
                      {new Date(prediction.optimalSellingWindow.start).toLocaleDateString()} - {new Date(prediction.optimalSellingWindow.end).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Market Factors</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between">
                        <span>Demand:</span>
                        <span className="font-medium">{prediction.marketFactors.demand}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Supply:</span>
                        <span className="font-medium">{prediction.marketFactors.supply}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Seasonality:</span>
                        <span className="font-medium">{prediction.marketFactors.seasonality}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Competition:</span>
                        <span className="font-medium">{prediction.marketFactors.competition}%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Confidence</span>
                    <span className="text-sm font-medium text-blue-600">{(prediction.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Market Analysis Chart Placeholder */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Trend Analysis</h3>
            <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg">
              <div className="text-center">
                <LineChart className="h-12 w-12 mx-auto mb-2" />
                <p>Interactive price trend chart would be implemented here</p>
                <p className="text-sm">Showing historical and predicted prices with confidence intervals</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="space-y-6">
          {/* Optimization Recommendations */}
          <div className="space-y-4">
            {optimizationRecommendations.map(rec => (
              <div key={rec.id} className={`border rounded-lg p-6 ${getPriorityColor(rec.priority)}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{rec.title}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(rec.priority)}`}>
                        {rec.priority}
                      </span>
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                        {rec.category}
                      </span>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{rec.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Expected Impact</p>
                        <p className="text-sm text-gray-600">
                          {rec.expectedImpact.improvement}% improvement in {rec.expectedImpact.metric}
                        </p>
                        <p className="text-xs text-gray-500">Timeframe: {rec.expectedImpact.timeframe}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-900">Implementation</p>
                        <p className="text-sm text-gray-600">
                          {formatCurrency(rec.implementation.cost)} • {rec.implementation.effort} effort
                        </p>
                        <p className="text-xs text-gray-500">Duration: {rec.implementation.duration}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-900">ROI</p>
                        <p className="text-lg font-bold text-green-600">{rec.roi.toFixed(1)}x</p>
                        <p className="text-xs text-gray-500">Return on investment</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-4 flex space-x-2">
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      Details
                    </Button>
                    <Button size="sm">
                      Implement
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ROI Summary */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Implementation Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {formatCurrency(optimizationRecommendations.reduce((sum, rec) => sum + rec.implementation.cost, 0))}
                </div>
                <p className="text-sm text-gray-600">Total Investment</p>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {(optimizationRecommendations.reduce((sum, rec) => sum + rec.roi, 0) / optimizationRecommendations.length).toFixed(1)}x
                </div>
                <p className="text-sm text-gray-600">Average ROI</p>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {Math.round(optimizationRecommendations.reduce((sum, rec) => sum + rec.expectedImpact.improvement, 0) / optimizationRecommendations.length)}%
                </div>
                <p className="text-sm text-gray-600">Avg Improvement</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictiveAnalyticsPage; 