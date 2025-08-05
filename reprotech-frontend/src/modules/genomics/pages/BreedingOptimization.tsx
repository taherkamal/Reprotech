import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Target, 
  Users, 
  TrendingUp, 
  Brain, 
  Settings, 
  Download, 
  Play, 
  RefreshCw,
  Heart,
  Activity,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Info,
  Star,
  ArrowRight,
  Maximize
} from 'lucide-react';

interface Animal {
  id: string;
  name: string;
  internalNumber: string;
  sex: 'Male' | 'Female';
  breed: string;
  age: number;
  genomicValue: number;
  reliability: number;
  inbreedingCoeff: number;
  traits: {
    [key: string]: number;
  };
  parentage: {
    sire?: string;
    dam?: string;
  };
}

interface MatingPlan {
  id: string;
  maleId: string;
  femaleId: string;
  maleName: string;
  femaleName: string;
  expectedProgeny: {
    genomicValue: number;
    reliability: number;
    inbreedingCoeff: number;
    geneticGain: number;
  };
  riskAssessment: {
    inbreedingRisk: 'Low' | 'Medium' | 'High';
    geneticDefects: string[];
    recommendations: string[];
  };
  traits: {
    [key: string]: number;
  };
  score: number;
  priority: 'High' | 'Medium' | 'Low';
}

interface OptimizationGoal {
  trait: string;
  weight: number;
  direction: 'maximize' | 'minimize';
  constraint?: {
    min?: number;
    max?: number;
  };
}

interface BreedingStrategy {
  id: string;
  name: string;
  description: string;
  goals: OptimizationGoal[];
  generations: number;
  expectedGain: number;
  inbreedingLimit: number;
  populationSize: number;
  status: 'Draft' | 'Active' | 'Completed';
}

const BreedingOptimization: React.FC = () => {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [matingPlans, setMatingPlans] = useState<MatingPlan[]>([]);
  const [strategies, setStrategies] = useState<BreedingStrategy[]>([
    {
      id: 'strategy001',
      name: 'Milk Production Improvement',
      description: 'Maximize milk yield while maintaining protein content and minimizing inbreeding',
      goals: [
        { trait: 'Milk Yield', weight: 0.6, direction: 'maximize' },
        { trait: 'Protein %', weight: 0.3, direction: 'maximize', constraint: { min: 3.2 } },
        { trait: 'Fat %', weight: 0.1, direction: 'maximize' }
      ],
      generations: 5,
      expectedGain: 12.5,
      inbreedingLimit: 0.05,
      populationSize: 500,
      status: 'Active'
    },
    {
      id: 'strategy002',
      name: 'Health & Longevity Focus',
      description: 'Improve disease resistance and productive life while maintaining production',
      goals: [
        { trait: 'Somatic Cell Score', weight: 0.4, direction: 'minimize' },
        { trait: 'Productive Life', weight: 0.35, direction: 'maximize' },
        { trait: 'Milk Yield', weight: 0.25, direction: 'maximize' }
      ],
      generations: 8,
      expectedGain: 8.7,
      inbreedingLimit: 0.03,
      populationSize: 300,
      status: 'Draft'
    }
  ]);

  const [selectedStrategy, setSelectedStrategy] = useState<string>('strategy001');
  const [showSettings, setShowSettings] = useState(false);
  const [viewType, setViewType] = useState<'plans' | 'optimization' | 'progress'>('plans');
  const [optimizationRunning, setOptimizationRunning] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState(0);

  useEffect(() => {
    // Generate mock animals
    const mockAnimals: Animal[] = [];
    const breeds = ['Holstein', 'Jersey', 'Brown Swiss'];
    const traits = ['Milk Yield', 'Protein %', 'Fat %', 'SCS', 'Productive Life'];

    for (let i = 0; i < 100; i++) {
      const animal: Animal = {
        id: `animal_${i + 1}`,
        name: `Animal ${i + 1}`,
        internalNumber: `RT-${String(i + 1).padStart(4, '0')}`,
        sex: Math.random() < 0.2 ? 'Male' : 'Female', // 20% males
        breed: breeds[Math.floor(Math.random() * breeds.length)],
        age: Math.floor(Math.random() * 8) + 2,
        genomicValue: 50 + (Math.random() - 0.5) * 40,
        reliability: 0.6 + Math.random() * 0.4,
        inbreedingCoeff: Math.random() * 0.1,
        traits: {},
        parentage: {}
      };

      traits.forEach(trait => {
        animal.traits[trait] = 50 + (Math.random() - 0.5) * 30;
      });

      mockAnimals.push(animal);
    }
    setAnimals(mockAnimals);

    // Generate mock mating plans
    const mockPlans: MatingPlan[] = [];
    const males = mockAnimals.filter(a => a.sex === 'Male').slice(0, 8);
    const females = mockAnimals.filter(a => a.sex === 'Female').slice(0, 20);

    for (let i = 0; i < 15; i++) {
      const male = males[Math.floor(Math.random() * males.length)];
      const female = females[Math.floor(Math.random() * females.length)];
      
      const plan: MatingPlan = {
        id: `plan_${i + 1}`,
        maleId: male.id,
        femaleId: female.id,
        maleName: male.name,
        femaleName: female.name,
        expectedProgeny: {
          genomicValue: (male.genomicValue + female.genomicValue) / 2 + (Math.random() - 0.5) * 10,
          reliability: (male.reliability + female.reliability) / 2,
          inbreedingCoeff: (male.inbreedingCoeff + female.inbreedingCoeff) / 2 + Math.random() * 0.02,
          geneticGain: 2 + Math.random() * 8
        },
        riskAssessment: {
          inbreedingRisk: Math.random() < 0.7 ? 'Low' : Math.random() < 0.9 ? 'Medium' : 'High',
          geneticDefects: [],
          recommendations: ['Monitor offspring closely', 'Consider AI breeding']
        },
        traits: {},
        score: 70 + Math.random() * 30,
        priority: Math.random() < 0.3 ? 'High' : Math.random() < 0.7 ? 'Medium' : 'Low'
      };

      traits.forEach(trait => {
        plan.traits[trait] = (male.traits[trait] + female.traits[trait]) / 2 + (Math.random() - 0.5) * 5;
      });

      mockPlans.push(plan);
    }

    setMatingPlans(mockPlans.sort((a, b) => b.score - a.score));
  }, []);

  const currentStrategy = strategies.find(s => s.id === selectedStrategy);

  const runOptimization = () => {
    setOptimizationRunning(true);
    setOptimizationProgress(0);

    const interval = setInterval(() => {
      setOptimizationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setOptimizationRunning(false);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 500);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderMatingPlans = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {matingPlans.slice(0, 8).map(plan => (
          <div key={plan.id} className="bg-white border border-gray-200 rounded-lg p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(plan.priority)}`}>
                  {plan.priority}
                </span>
                <span className="text-sm text-gray-600">Score: {plan.score.toFixed(0)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium">{(plan.score / 10).toFixed(1)}</span>
              </div>
            </div>

            {/* Mating Pair */}
            <div className="flex items-center justify-between mb-3">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-1">
                  <span className="text-blue-600 font-semibold">♂</span>
                </div>
                <div className="text-sm font-medium">{plan.maleName}</div>
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                <Heart className="h-6 w-6 text-pink-500 mx-2" />
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mb-1">
                  <span className="text-pink-600 font-semibold">♀</span>
                </div>
                <div className="text-sm font-medium">{plan.femaleName}</div>
              </div>
            </div>

            {/* Expected Progeny */}
            <div className="bg-gray-50 rounded-lg p-3 mb-3">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Expected Progeny</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Genomic Value:</span>
                  <span className="font-medium">{plan.expectedProgeny.genomicValue.toFixed(1)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Genetic Gain:</span>
                  <span className="font-medium text-green-600">+{plan.expectedProgeny.geneticGain.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Reliability:</span>
                  <span className="font-medium">{(plan.expectedProgeny.reliability * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Inbreeding:</span>
                  <span className="font-medium">{(plan.expectedProgeny.inbreedingCoeff * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="flex items-center justify-between">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(plan.riskAssessment.inbreedingRisk)}`}>
                {plan.riskAssessment.inbreedingRisk} Risk
              </span>
              <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderOptimization = () => (
    <div className="space-y-6">
      {/* Current Strategy */}
      {currentStrategy && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{currentStrategy.name}</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              currentStrategy.status === 'Active' ? 'bg-green-100 text-green-800' :
              currentStrategy.status === 'Draft' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {currentStrategy.status}
            </span>
          </div>
          
          <p className="text-gray-600 mb-4">{currentStrategy.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{currentStrategy.generations}</div>
              <div className="text-sm text-blue-800">Generations</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{currentStrategy.expectedGain.toFixed(1)}%</div>
              <div className="text-sm text-green-800">Expected Gain</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{currentStrategy.populationSize}</div>
              <div className="text-sm text-purple-800">Population Size</div>
            </div>
          </div>

          {/* Goals */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Optimization Goals</h4>
            <div className="space-y-2">
              {currentStrategy.goals.map((goal, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{goal.trait}</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      goal.direction === 'maximize' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {goal.direction}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${goal.weight * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{(goal.weight * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Optimization Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {optimizationRunning && (
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${optimizationProgress}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600">{optimizationProgress.toFixed(0)}%</span>
                </div>
              )}
            </div>
            
            <button
              onClick={runOptimization}
              disabled={optimizationRunning}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                optimizationRunning 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Zap className="h-4 w-4" />
              <span>{optimizationRunning ? 'Optimizing...' : 'Run Optimization'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Optimization Results */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimization Results</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Genetic Gain Chart */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Predicted Genetic Gain</h4>
            <div className="h-48 bg-gray-50 rounded-lg flex items-end justify-center space-x-2 p-4">
              {[1, 2, 3, 4, 5].map(gen => {
                const gain = gen * 2.5;
                return (
                  <div key={gen} className="flex flex-col items-center space-y-2">
                    <div 
                      className="bg-blue-600 rounded-t w-8 transition-all duration-500"
                      style={{ height: `${gain * 4}px` }}
                    ></div>
                    <div className="text-xs text-gray-600">Gen {gen}</div>
                    <div className="text-xs font-medium">+{gain.toFixed(1)}%</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inbreeding Trend */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Inbreeding Coefficient</h4>
            <div className="h-48 bg-gray-50 rounded-lg flex items-end justify-center space-x-2 p-4">
              {[1, 2, 3, 4, 5].map(gen => {
                const inbreeding = 0.01 + (gen - 1) * 0.008;
                return (
                  <div key={gen} className="flex flex-col items-center space-y-2">
                    <div 
                      className="bg-orange-500 rounded-t w-8 transition-all duration-500"
                      style={{ height: `${inbreeding * 2000}px` }}
                    ></div>
                    <div className="text-xs text-gray-600">Gen {gen}</div>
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

  const renderProgress = () => (
    <div className="space-y-6">
      {/* Strategy Performance */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Strategy Performance</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600">+8.3%</div>
            <div className="text-sm text-green-800">Genetic Gain (Last Year)</div>
          </div>
          
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600">87%</div>
            <div className="text-sm text-blue-800">Goal Achievement</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Activity className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-600">2.1%</div>
            <div className="text-sm text-purple-800">Avg. Inbreeding</div>
          </div>
        </div>
      </div>

      {/* Trait Progress */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Trait Progress</h3>
        
        <div className="space-y-4">
          {currentStrategy?.goals.map((goal, index) => {
            const progress = 60 + Math.random() * 35;
            return (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{goal.trait}</span>
                  <span className="text-gray-600">{progress.toFixed(1)}% of target</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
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
            <h2 className="text-2xl font-bold text-gray-900">Breeding Optimization</h2>
            <p className="text-gray-600 mt-1">AI-powered breeding strategies and optimal mate selection</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
            <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <Brain className="h-4 w-4" />
              <span>New Strategy</span>
            </button>
          </div>
        </div>

        {/* Strategy Selector */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedStrategy}
            onChange={(e) => setSelectedStrategy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {strategies.map(strategy => (
              <option key={strategy.id} value={strategy.id}>{strategy.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* View Type Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setViewType('plans')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'plans' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Mating Plans
          </button>
          <button
            onClick={() => setViewType('optimization')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'optimization' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Optimization
          </button>
          <button
            onClick={() => setViewType('progress')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewType === 'progress' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Progress
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {viewType === 'plans' && renderMatingPlans()}
        {viewType === 'optimization' && renderOptimization()}
        {viewType === 'progress' && renderProgress()}
      </div>
    </div>
  );
};

export default BreedingOptimization; 