import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Brain, FlaskConical, AlertCircle, CheckCircle, Settings } from 'lucide-react';

interface SmartBatchPreparationProps {
  onPrepare?: (data: any) => void;
  onCancel?: () => void;
}

export const SmartBatchPreparation: React.FC<SmartBatchPreparationProps> = ({ onPrepare, onCancel }) => {
  const [selectedFormula, setSelectedFormula] = useState('');
  const [requirements, setRequirements] = useState({
    volume: '',
    batchSize: '',
    purpose: '',
    urgency: 'standard'
  });

  const [recommendations, setRecommendations] = useState({
    optimalFormula: 'IVF-Pro-Advanced',
    preparationTime: '45 minutes',
    qualityScore: 92,
    costEfficiency: 'High'
  });

  const handlePrepare = () => {
    if (onPrepare) {
      onPrepare({
        formula: selectedFormula,
        requirements,
        recommendations
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-blue-600" />
            <span>Smart Batch Preparation</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Requirements Input */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Preparation Requirements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Required Volume (mL)
                  </label>
                  <input
                    type="number"
                    value={requirements.volume}
                    onChange={(e) => setRequirements({ ...requirements, volume: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter volume"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Batch Size
                  </label>
                  <select
                    value={requirements.batchSize}
                    onChange={(e) => setRequirements({ ...requirements, batchSize: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select batch size</option>
                    <option value="small">Small (1-10 mL)</option>
                    <option value="medium">Medium (10-50 mL)</option>
                    <option value="large">Large (50+ mL)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Purpose
                  </label>
                  <select
                    value={requirements.purpose}
                    onChange={(e) => setRequirements({ ...requirements, purpose: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select purpose</option>
                    <option value="ivf">IVF Procedure</option>
                    <option value="maturation">Oocyte Maturation</option>
                    <option value="fertilization">Fertilization</option>
                    <option value="culture">Embryo Culture</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Urgency
                  </label>
                  <select
                    value={requirements.urgency}
                    onChange={(e) => setRequirements({ ...requirements, urgency: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="standard">Standard</option>
                    <option value="urgent">Urgent</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
              </div>
            </div>

            {/* AI Recommendations */}
            <div>
              <h3 className="text-lg font-semibold mb-4">AI Recommendations</h3>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FlaskConical className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Optimal Formula</p>
                      <p className="font-semibold text-blue-900">{recommendations.optimalFormula}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Quality Score</p>
                      <p className="font-semibold text-green-900">{recommendations.qualityScore}%</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Settings className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Preparation Time</p>
                      <p className="font-semibold text-purple-900">{recommendations.preparationTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Cost Efficiency</p>
                      <p className="font-semibold text-orange-900">{recommendations.costEfficiency}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Formula Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Select Formula</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['IVF-Pro-Advanced', 'Maturation-Plus', 'Culture-Elite'].map((formula) => (
                  <div
                    key={formula}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedFormula === formula
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedFormula(formula)}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{formula}</h4>
                      <input
                        type="radio"
                        checked={selectedFormula === formula}
                        onChange={() => setSelectedFormula(formula)}
                        className="text-blue-600"
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Optimized for {formula.toLowerCase().split('-')[0]} procedures
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                >
                  Cancel
                </Button>
              )}
              <Button
                onClick={handlePrepare}
                disabled={!selectedFormula}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Prepare Smart Batch
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SmartBatchPreparation; 