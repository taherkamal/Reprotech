import React, { useState, useEffect } from 'react';
import { Building, ChevronDown, X, Filter, Search, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { CostCenter } from '../types/costCenterTypes';
import { costCenterService } from '../services/costCenterService';

interface CostCenterFilterProps {
  selectedCostCenters: string[];
  onSelectionChange: (costCenterIds: string[]) => void;
  multiSelect?: boolean;
  showBudgetInfo?: boolean;
  showUtilization?: boolean;
  department?: string;
  className?: string;
  placeholder?: string;
}

const CostCenterFilter: React.FC<CostCenterFilterProps> = ({
  selectedCostCenters,
  onSelectionChange,
  multiSelect = false,
  showBudgetInfo = false,
  showUtilization = false,
  department,
  className = '',
  placeholder = 'Select cost center...'
}) => {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [filteredCostCenters, setFilteredCostCenters] = useState<CostCenter[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCostCenters();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [costCenters, searchTerm, department]);

  const loadCostCenters = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const centers = await costCenterService.getAllCostCenters();
      setCostCenters(centers);
    } catch (error) {
      console.error('Error loading cost centers:', error);
      setError('Failed to load cost centers');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...costCenters];

    // Filter by department if specified
    if (department) {
      filtered = filtered.filter(center => center.department === department);
    }

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(center =>
        center.name.toLowerCase().includes(searchLower) ||
        center.department.toLowerCase().includes(searchLower) ||
        center.id.toLowerCase().includes(searchLower)
      );
    }

    // Sort by name
    filtered.sort((a, b) => a.name.localeCompare(b.name));

    setFilteredCostCenters(filtered);
  };

  const handleCostCenterToggle = (costCenterId: string) => {
    if (multiSelect) {
      const newSelection = selectedCostCenters.includes(costCenterId)
        ? selectedCostCenters.filter(id => id !== costCenterId)
        : [...selectedCostCenters, costCenterId];
      onSelectionChange(newSelection);
    } else {
      onSelectionChange([costCenterId]);
      setIsOpen(false);
    }
  };

  const handleClearSelection = () => {
    onSelectionChange([]);
    setSearchTerm('');
  };

  const handleSelectAll = () => {
    if (selectedCostCenters.length === filteredCostCenters.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(filteredCostCenters.map(center => center.id));
    }
  };

  const getSelectedCostCenters = () => {
    return costCenters.filter(center => selectedCostCenters.includes(center.id));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 95) return 'text-red-600';
    if (utilization >= 80) return 'text-yellow-600';
    if (utilization >= 60) return 'text-blue-600';
    return 'text-green-600';
  };

  const getUtilizationBgColor = (utilization: number) => {
    if (utilization >= 95) return 'bg-red-100';
    if (utilization >= 80) return 'bg-yellow-100';
    if (utilization >= 60) return 'bg-blue-100';
    return 'bg-green-100';
  };

  const renderCostCenterOption = (center: CostCenter) => {
    const isSelected = selectedCostCenters.includes(center.id);
    const utilization = center.monthlyBudget > 0 ? (center.spent / center.monthlyBudget) * 100 : 0;

    return (
      <div
        key={center.id}
        className={`px-3 py-2 cursor-pointer hover:bg-gray-50 flex items-center justify-between ${
          isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
        }`}
        onClick={() => handleCostCenterToggle(center.id)}
      >
        <div className="flex items-center space-x-3 flex-1">
          {multiSelect && (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => {}}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          )}
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <Building className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-900">{center.name}</span>
            </div>
            <div className="text-sm text-gray-500">{center.department}</div>
            {showBudgetInfo && (
              <div className="text-xs text-gray-500 mt-1">
                Budget: {formatCurrency(center.monthlyBudget)} | 
                Spent: {formatCurrency(center.spent)}
              </div>
            )}
          </div>
        </div>
        
        {showUtilization && (
          <div className="flex items-center space-x-2">
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${getUtilizationBgColor(utilization)} ${getUtilizationColor(utilization)}`}>
              {utilization.toFixed(0)}%
            </div>
            {utilization >= 95 && (
              <AlertCircle className="w-4 h-4 text-red-500" title="Over budget" />
            )}
          </div>
        )}
      </div>
    );
  };

  const renderSelectedSummary = () => {
    const selected = getSelectedCostCenters();
    if (selected.length === 0) {
      return <span className="text-gray-500">{placeholder}</span>;
    }

    if (selected.length === 1) {
      return (
        <div className="flex items-center space-x-2">
          <Building className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900">{selected[0].name}</span>
        </div>
      );
    }

    return (
      <div className="flex items-center space-x-2">
        <Building className="w-4 h-4 text-gray-400" />
        <span className="text-gray-900">{selected.length} cost centers selected</span>
      </div>
    );
  };

  if (error) {
    return (
      <div className="text-red-600 text-sm flex items-center space-x-1">
        <AlertCircle className="w-4 h-4" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        className="w-full px-3 py-2 text-left bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
      >
        <div className="flex-1 truncate">
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-gray-500">Loading...</span>
            </div>
          ) : (
            renderSelectedSummary()
          )}
        </div>
        <div className="flex items-center space-x-2">
          {selectedCostCenters.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClearSelection();
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-96 overflow-hidden">
          {/* Search and Controls */}
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search cost centers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            
            {multiSelect && filteredCostCenters.length > 0 && (
              <div className="flex justify-between items-center mt-2">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {selectedCostCenters.length === filteredCostCenters.length ? 'Deselect All' : 'Select All'}
                </button>
                <span className="text-sm text-gray-500">
                  {selectedCostCenters.length} of {filteredCostCenters.length} selected
                </span>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="max-h-64 overflow-y-auto">
            {filteredCostCenters.length === 0 ? (
              <div className="p-3 text-center text-gray-500">
                {searchTerm ? 'No cost centers match your search' : 'No cost centers available'}
              </div>
            ) : (
              filteredCostCenters.map(renderCostCenterOption)
            )}
          </div>

          {/* Summary Footer */}
          {showBudgetInfo && selectedCostCenters.length > 0 && (
            <div className="p-3 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">
                {(() => {
                  const selected = getSelectedCostCenters();
                  const totalBudget = selected.reduce((sum, center) => sum + center.monthlyBudget, 0);
                  const totalSpent = selected.reduce((sum, center) => sum + center.spent, 0);
                  const totalUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
                  
                  return (
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">Selected Total:</div>
                        <div>Budget: {formatCurrency(totalBudget)}</div>
                        <div>Spent: {formatCurrency(totalSpent)}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${getUtilizationColor(totalUtilization)}`}>
                          {totalUtilization.toFixed(1)}%
                        </div>
                        <div className="text-xs">Utilization</div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CostCenterFilter; 