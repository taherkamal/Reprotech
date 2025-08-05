import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  User,
  Calculator,
  Send,
  FileText,
  ArrowRight,
  Award,
  Target,
  Zap,
  RefreshCw,
  Download,
  Filter,
  Search
} from 'lucide-react';
import { 
  PerformanceBonusCalculation, 
  EmployeeEvaluation,
  PerformanceGrade 
} from '../types/performanceTypes';
import { performanceService } from '../services/performanceService';

interface PerformanceBonusProcessorProps {
  period?: string;
  onBonusProcessed?: (bonuses: PerformanceBonusCalculation[]) => void;
}

const PerformanceBonusProcessor: React.FC<PerformanceBonusProcessorProps> = ({
  period = '2025-Q1',
  onBonusProcessed
}) => {
  const [evaluations, setEvaluations] = useState<EmployeeEvaluation[]>([]);
  const [bonusCalculations, setBonusCalculations] = useState<PerformanceBonusCalculation[]>([]);
  const [selectedEvaluations, setSelectedEvaluations] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    minScore: '',
    maxScore: '',
    department: '',
    grade: '' as PerformanceGrade | ''
  });
  const [processedBonuses, setProcessedBonuses] = useState<Set<string>>(new Set());

  const departments = [
    'Research & Development',
    'Clinical Operations', 
    'Quality Assurance',
    'IT Support',
    'Regulatory Affairs'
  ];

  const grades: PerformanceGrade[] = [
    'Outstanding',
    'Exceeds Expectations', 
    'Meets Expectations',
    'Below Expectations',
    'Unsatisfactory'
  ];

  useEffect(() => {
    fetchEvaluations();
  }, [period]);

  useEffect(() => {
    calculateBonuses();
  }, [evaluations, selectedEvaluations]);

  const fetchEvaluations = async () => {
    setIsLoading(true);
    try {
      const allEvaluations = await performanceService.getAllEvaluations(period);
      const completedEvaluations = allEvaluations.filter(
        evaluation => evaluation.status === 'Completed' || evaluation.status === 'Approved'
      );
      setEvaluations(completedEvaluations);
      
      // Auto-select evaluations with bonus recommendations
      const autoSelect = new Set(
        completedEvaluations
          .filter(evaluation => evaluation.bonusRecommendation && evaluation.bonusRecommendation > 0)
          .map(evaluation => evaluation.id)
      );
      setSelectedEvaluations(autoSelect);
    } catch (error) {
      console.error('Error fetching evaluations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateBonuses = async () => {
    const selectedEvals = evaluations.filter(evaluation => selectedEvaluations.has(evaluation.id));
    const calculations: PerformanceBonusCalculation[] = [];

    for (const evaluation of selectedEvals) {
      try {
        const bonusCalc = await performanceService.generateBonusForPayroll(
          evaluation.id,
          period
        );
        calculations.push(bonusCalc);
      } catch (error) {
        console.error('Error calculating bonus for evaluation:', evaluation.id, error);
      }
    }

    setBonusCalculations(calculations);
  };

  const handleEvaluationSelect = (evaluationId: string) => {
    const newSelected = new Set(selectedEvaluations);
    if (newSelected.has(evaluationId)) {
      newSelected.delete(evaluationId);
    } else {
      newSelected.add(evaluationId);
    }
    setSelectedEvaluations(newSelected);
  };

  const handleSelectAll = () => {
    const eligibleEvaluations = getFilteredEvaluations();
    if (selectedEvaluations.size === eligibleEvaluations.length) {
      setSelectedEvaluations(new Set());
    } else {
      setSelectedEvaluations(new Set(eligibleEvaluations.map(evaluation => evaluation.id)));
    }
  };

  const getFilteredEvaluations = () => {
    return evaluations.filter(evaluation => {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (!evaluation.employeeName.toLowerCase().includes(searchLower) &&
            !evaluation.department.toLowerCase().includes(searchLower) &&
            !evaluation.position.toLowerCase().includes(searchLower)) {
          return false;
        }
      }
      
      if (filters.minScore && evaluation.overallScore < parseFloat(filters.minScore)) {
        return false;
      }
      
      if (filters.maxScore && evaluation.overallScore > parseFloat(filters.maxScore)) {
        return false;
      }
      
      if (filters.department && evaluation.department !== filters.department) {
        return false;
      }
      
      if (filters.grade && evaluation.gradeLevel !== filters.grade) {
        return false;
      }
      
      return true;
    });
  };

  const processBonuses = async () => {
    setIsProcessing(true);
    try {
      // In a real implementation, this would integrate with the payroll system
      // For now, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const processedIds = new Set(bonusCalculations.map(calc => calc.evaluationId));
      setProcessedBonuses(processedIds);
      
      if (onBonusProcessed) {
        onBonusProcessed(bonusCalculations);
      }
    } catch (error) {
      console.error('Error processing bonuses:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getGradeColor = (grade: PerformanceGrade) => {
    switch (grade) {
      case 'Outstanding': return 'text-emerald-600';
      case 'Exceeds Expectations': return 'text-green-600';
      case 'Meets Expectations': return 'text-blue-600';
      case 'Below Expectations': return 'text-yellow-600';
      case 'Unsatisfactory': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 9.0) return 'text-emerald-600';
    if (score >= 7.0) return 'text-green-600';
    if (score >= 5.0) return 'text-blue-600';
    if (score >= 3.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getTotalBonusAmount = () => {
    return bonusCalculations.reduce((sum, calc) => sum + calc.totalBonus, 0);
  };

  const filteredEvaluations = getFilteredEvaluations();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg">
            <DollarSign className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Performance Bonus Processor</h1>
            <p className="text-gray-500">
              Process performance bonuses for payroll integration • {period}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchEvaluations}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Evaluations</p>
              <p className="text-2xl font-bold text-gray-900">{evaluations.length}</p>
            </div>
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Selected for Bonus</p>
              <p className="text-2xl font-bold text-green-600">{selectedEvaluations.size}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bonus Amount</p>
              <p className="text-2xl font-bold text-purple-600">{formatCurrency(getTotalBonusAmount())}</p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Processed</p>
              <p className="text-2xl font-bold text-orange-600">{processedBonuses.size}</p>
            </div>
            <Zap className="h-8 w-8 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <h3 className="text-sm font-medium text-gray-700">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Search employees..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Score</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={filters.minScore}
              onChange={(e) => setFilters(prev => ({ ...prev, minScore: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={filters.maxScore}
              onChange={(e) => setFilters(prev => ({ ...prev, maxScore: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <select
              value={filters.department}
              onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
            <select
              value={filters.grade}
              onChange={(e) => setFilters(prev => ({ ...prev, grade: e.target.value as PerformanceGrade }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Grades</option>
              {grades.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setFilters({ search: '', minScore: '', maxScore: '', department: '', grade: '' })}
              className="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Evaluation Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Select Evaluations for Bonus Processing</h3>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleSelectAll}
                className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
              >
                {selectedEvaluations.size === filteredEvaluations.length ? 'Deselect All' : 'Select All'}
              </button>
              <span className="text-sm text-gray-500">
                {selectedEvaluations.size} of {filteredEvaluations.length} selected
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {filteredEvaluations.map((evaluation) => (
              <div
                key={evaluation.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedEvaluations.has(evaluation.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleEvaluationSelect(evaluation.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedEvaluations.has(evaluation.id)}
                        onChange={() => handleEvaluationSelect(evaluation.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-lg">
                        <User className="h-5 w-5 text-gray-600" />
                      </div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{evaluation.employeeName}</div>
                      <div className="text-sm text-gray-600">{evaluation.department} • {evaluation.position}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <div className={`font-bold ${getScoreColor(evaluation.overallScore)}`}>
                        {evaluation.overallScore.toFixed(1)}
                      </div>
                      <div className="text-sm text-gray-500">Performance Score</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-medium ${getGradeColor(evaluation.gradeLevel)}`}>
                        {evaluation.gradeLevel}
                      </div>
                      <div className="text-sm text-gray-500">Grade</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">
                        {evaluation.bonusRecommendation ? formatCurrency(evaluation.bonusRecommendation) : 'No Bonus'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {evaluation.bonusPercentage ? `${evaluation.bonusPercentage}%` : '0%'}
                      </div>
                    </div>
                    {processedBonuses.has(evaluation.id) && (
                      <div className="flex items-center space-x-1 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm">Processed</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bonus Summary */}
      {bonusCalculations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Bonus Calculation Summary</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Employee</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Base Salary</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Performance Score</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Bonus %</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Bonus Amount</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bonusCalculations.map((calc) => {
                    const evaluation = evaluations.find(e => e.id === calc.evaluationId);
                    return (
                      <tr key={calc.evaluationId} className="border-b border-gray-100">
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-900">{evaluation?.employeeName}</div>
                          <div className="text-sm text-gray-600">{evaluation?.department}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-900">{formatCurrency(calc.baseSalary)}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className={`font-medium ${getScoreColor(calc.performanceScore)}`}>
                            {calc.performanceScore.toFixed(1)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-900">{calc.bonusPercentage}%</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-green-600">{formatCurrency(calc.totalBonus)}</div>
                        </td>
                        <td className="py-3 px-4">
                          {calc.processedInPayroll ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Processed
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Pending
                            </span>
                          )}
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

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          {selectedEvaluations.size} evaluations selected • Total bonus: {formatCurrency(getTotalBonusAmount())}
        </div>
        <div className="flex items-center space-x-3">
          <button
            disabled={bonusCalculations.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export Report</span>
          </button>
          <button
            onClick={processBonuses}
            disabled={bonusCalculations.length === 0 || isProcessing}
            className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Process Bonuses for Payroll</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Integration Note */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-900">Payroll Integration</h4>
            <p className="text-sm text-blue-700 mt-1">
              Processed bonuses will be automatically added to the next payroll run. 
              The payroll system will handle bonus tax calculations and payments according to Saudi labor law.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceBonusProcessor; 