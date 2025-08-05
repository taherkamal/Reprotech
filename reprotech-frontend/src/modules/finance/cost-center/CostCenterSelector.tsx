import React, { useState, useEffect } from 'react';
import { ChevronDown, Building2, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { CostCenter } from '../types/costCenterTypes';
import { costCenterService } from '../services/costCenterService';

interface CostCenterSelectorProps {
  value?: string;
  onChange: (costCenterId: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  showBudgetStatus?: boolean;
  filterByService?: string;
  onCostCenterChange?: (costCenter: CostCenter | null) => void;
}

export const CostCenterSelector: React.FC<CostCenterSelectorProps> = ({
  value,
  onChange,
  placeholder = 'Select cost center...',
  disabled = false,
  required = false,
  className = '',
  showBudgetStatus = true,
  filterByService,
  onCostCenterChange
}) => {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenter | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCostCenters();
  }, [filterByService]);

  useEffect(() => {
    if (value && costCenters.length > 0) {
      const selected = costCenters.find(cc => cc.id === value) || null;
      setSelectedCostCenter(selected);
      onCostCenterChange?.(selected);
    } else {
      setSelectedCostCenter(null);
      onCostCenterChange?.(null);
    }
  }, [value, costCenters, onCostCenterChange]);

  const loadCostCenters = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let centers = await costCenterService.getActiveCostCenters();
      
      // Filter by service if specified
      if (filterByService) {
        centers = centers.filter(cc => 
          cc.linkedServices.some(service => 
            service.toLowerCase().includes(filterByService.toLowerCase())
          )
        );
      }
      
      setCostCenters(centers);
    } catch (err) {
      setError('Failed to load cost centers');
      console.error('Error loading cost centers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (costCenter: CostCenter) => {
    setSelectedCostCenter(costCenter);
    onChange(costCenter.id);
    setIsOpen(false);
  };

  const getBudgetStatusColor = (costCenter: CostCenter) => {
    if (!costCenter.budgetLimit) return 'gray';
    
    const utilization = costCenter.currentSpent / costCenter.budgetLimit;
    if (utilization > 1.0) return 'red';
    if (utilization >= 0.8) return 'yellow';
    return 'green';
  };

  const getBudgetStatusIcon = (costCenter: CostCenter) => {
    if (!costCenter.budgetLimit) return <Info className="w-4 h-4 text-gray-500" />;
    
    const utilization = costCenter.currentSpent / costCenter.budgetLimit;
    if (utilization > 1.0) return <AlertTriangle className="w-4 h-4 text-red-500" />;
    if (utilization >= 0.8) return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getBudgetStatusText = (costCenter: CostCenter) => {
    if (!costCenter.budgetLimit) return 'No budget limit';
    
    const utilization = costCenter.currentSpent / costCenter.budgetLimit;
    const percentage = (utilization * 100).toFixed(1);
    const remaining = costCenter.budgetLimit - costCenter.currentSpent;
    
    return `${percentage}% used (${remaining.toLocaleString()} SAR remaining)`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className={`relative ${className}`}>
        <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
          <div className="flex items-center">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mr-2"></div>
            <span className="text-gray-500">Loading cost centers...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`relative ${className}`}>
        <div className="w-full px-3 py-2 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center text-red-600">
            <AlertTriangle className="w-4 h-4 mr-2" />
            <span>{error}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full px-3 py-2 text-left bg-white border border-gray-200 rounded-md shadow-sm
          ${disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'}
          ${isOpen ? 'border-blue-500 ring-1 ring-blue-500' : ''}
          ${required && !value ? 'border-red-300' : ''}
          transition-colors duration-200
        `}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-gray-400" />
            <span className={selectedCostCenter ? 'text-gray-900' : 'text-gray-500'}>
              {selectedCostCenter ? (
                <div>
                  <span className="font-medium">{selectedCostCenter.name}</span>
                  <span className="text-sm text-gray-500 ml-2">({selectedCostCenter.code})</span>
                </div>
              ) : (
                placeholder
              )}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {selectedCostCenter && showBudgetStatus && (
              <div className="flex items-center">
                {getBudgetStatusIcon(selectedCostCenter)}
              </div>
            )}
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {costCenters.length === 0 ? (
            <div className="px-3 py-2 text-gray-500 text-center">
              {filterByService ? `No cost centers found for service: ${filterByService}` : 'No cost centers available'}
            </div>
          ) : (
            costCenters.map((costCenter) => (
              <div
                key={costCenter.id}
                onClick={() => handleSelect(costCenter)}
                className={`
                  px-3 py-2 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0
                  ${selectedCostCenter?.id === costCenter.id ? 'bg-blue-50 text-blue-900' : 'text-gray-900'}
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{costCenter.name}</span>
                      <span className="text-sm text-gray-500">({costCenter.code})</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {costCenter.department} • {costCenter.manager}
                    </div>
                    {costCenter.description && (
                      <div className="text-xs text-gray-500 mt-1">
                        {costCenter.description}
                      </div>
                    )}
                    {costCenter.linkedServices.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {costCenter.linkedServices.slice(0, 3).map((service, index) => (
                          <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            {service}
                          </span>
                        ))}
                        {costCenter.linkedServices.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{costCenter.linkedServices.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {showBudgetStatus && (
                    <div className="flex items-center space-x-2">
                      {getBudgetStatusIcon(costCenter)}
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {formatCurrency(costCenter.currentSpent)}
                        </div>
                        {costCenter.budgetLimit && (
                          <div className="text-xs text-gray-500">
                            of {formatCurrency(costCenter.budgetLimit)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Budget Status Tooltip */}
      {selectedCostCenter && showBudgetStatus && (
        <div className="absolute z-40 w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-md text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Budget Status:</span>
            <span className={`font-medium ${getBudgetStatusColor(selectedCostCenter) === 'red' ? 'text-red-600' : 
              getBudgetStatusColor(selectedCostCenter) === 'yellow' ? 'text-yellow-600' : 'text-green-600'}`}>
              {getBudgetStatusText(selectedCostCenter)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CostCenterSelector; 