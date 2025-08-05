import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X, Heart, Calendar, MapPin, QrCode, AlertCircle, Building, Users, Shield, CheckCircle, Crown } from 'lucide-react';
import { reproductionAnimalService } from '../../../services/reproductionAnimalService';
import { UnifiedAnimal } from '../../types/unifiedAnimalTypes';

interface ReproductionAnimalSelectorProps {
  onSelect: (animal: UnifiedAnimal | null) => void;
  defaultValue?: UnifiedAnimal;
  label?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  
  // Reproduction-specific filters
  role: 'DONOR' | 'RECIPIENT' | 'SIRE';
  species?: string;
  customerId?: string;
  
  // Display options
  showValidation?: boolean;
  showInternalNumberOnly?: boolean;
  showReproductionStatus?: boolean;
}

const ReproductionAnimalSelector: React.FC<ReproductionAnimalSelectorProps> = ({
  onSelect,
  defaultValue,
  label = "Animal",
  required = false,
  placeholder = "Search by name, internal number, or breed...",
  disabled = false,
  error,
  className = "",
  role,
  species,
  customerId,
  showValidation = true,
  showInternalNumberOnly = true,
  showReproductionStatus = true
}) => {
  const [selectedAnimal, setSelectedAnimal] = useState<UnifiedAnimal | null>(defaultValue || null);
  const [searchTerm, setSearchTerm] = useState('');
  const [animals, setAnimals] = useState<UnifiedAnimal[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validation, setValidation] = useState<{ isValid: boolean; errors: string[]; warnings: string[] } | null>(null);
  
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Enhanced fetch reproduction-ready animals with better role filtering
  const fetchAnimals = async (query: string): Promise<UnifiedAnimal[]> => {
    try {
      console.log('🔍 Fetching animals for role:', role, 'query:', query);
      
      // Use the reproduction animal service to get role-specific animals
      const animals = await reproductionAnimalService.getReproductionReadyAnimals({
        role,
        species,
        customerId,
        requireInternalNumber: true // Require animals with internal numbers
      });

      console.log('📊 Raw animals from service:', animals.length, animals);

      // Additional role-specific filtering to ensure data integrity
      const roleFilteredAnimals = animals.filter(animal => {
        // Ensure animals match the required role
        if (role === 'SIRE' && animal.sex !== 'MALE') {
          console.log('❌ Filtered out non-male animal for SIRE role:', animal.name, animal.sex);
          return false;
        }
        if ((role === 'DONOR' || role === 'RECIPIENT') && animal.sex !== 'FEMALE') {
          console.log('❌ Filtered out non-female animal for DONOR/RECIPIENT role:', animal.name, animal.sex);
          return false;
        }
        
        // Ensure animals are active
        if (animal.status !== 'ACTIVE') {
          console.log('❌ Filtered out inactive animal:', animal.name, animal.status);
          return false;
        }
        
        return true;
      });

      console.log('✅ Role-filtered animals:', roleFilteredAnimals.length, roleFilteredAnimals);

      // Filter by search term if provided
      if (query.length > 0) {
        const searchFiltered = roleFilteredAnimals.filter(animal =>
          (animal.internalNumber?.toLowerCase().includes(query.toLowerCase()) || false) ||
          animal.name.toLowerCase().includes(query.toLowerCase()) ||
          animal.species.toLowerCase().includes(query.toLowerCase()) ||
          animal.breed.toLowerCase().includes(query.toLowerCase()) ||
          animal.customer?.name?.toLowerCase().includes(query.toLowerCase())
        );
        console.log('🔍 Search-filtered animals:', searchFiltered.length, searchFiltered);
        return searchFiltered;
      }

      return roleFilteredAnimals;
    } catch (error) {
      console.error('❌ Error fetching reproduction animals:', error);
      return [];
    }
  };

  const debouncedSearch = (query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await fetchAnimals(query);
        setAnimals(results);
      } catch (error) {
        console.error('Error fetching animals:', error);
        setAnimals([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, role, species, customerId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Enhanced validation for selected animal
  useEffect(() => {
    if (selectedAnimal && showValidation) {
      const validationResult = reproductionAnimalService.validateAnimalForReproduction(selectedAnimal);
      
      // Additional role-specific validation
      const roleValidation = validateAnimalForRole(selectedAnimal, role);
      
      setValidation({
        isValid: validationResult.isValid && roleValidation.isValid,
        errors: [...validationResult.errors, ...roleValidation.errors],
        warnings: [...validationResult.warnings, ...roleValidation.warnings]
      });
    } else {
      setValidation(null);
    }
  }, [selectedAnimal, showValidation, role]);

  // Enhanced role validation
  const validateAnimalForRole = (animal: UnifiedAnimal, requiredRole: string) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Role-specific validations
    if (requiredRole === 'DONOR' || requiredRole === 'RECIPIENT') {
      if (animal.sex !== 'FEMALE') {
        errors.push(`Animal must be female for ${requiredRole.toLowerCase()} role`);
      }
    } else if (requiredRole === 'SIRE') {
      if (animal.sex !== 'MALE') {
        errors.push('Animal must be male for sire role');
      }
    }

    // Status validation
    if (animal.status !== 'ACTIVE') {
      warnings.push(`Animal status is ${animal.status}, may not be suitable for reproduction`);
    }

    // Internal number validation (required)
    if (!animal.internalNumber || animal.internalNumber.trim() === '') {
      errors.push('Internal number is required for reproduction modules');
    }

    // Age validation (if birthDate is available)
    if (animal.birthDate) {
      const age = new Date().getFullYear() - new Date(animal.birthDate).getFullYear();
      if (age < 1) {
        warnings.push('Animal is very young, consider age suitability for reproduction');
      } else if (age > 15) {
        warnings.push('Animal is older, consider age suitability for reproduction');
      }
    }

    // Species compatibility validation
    if (animal.species && !['CAMEL', 'BOVINE', 'EQUINE', 'OVINE', 'CAPRINE'].includes(animal.species)) {
      warnings.push(`Species ${animal.species} may not be standard for reproduction procedures`);
    }

    // Customer validation (if applicable)
    if (customerId && animal.customer?.id !== customerId) {
      warnings.push('Animal belongs to different customer');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  };

  const handleAnimalSelect = (animal: UnifiedAnimal) => {
    setSelectedAnimal(animal);
    setIsOpen(false);
    setSearchTerm('');
    onSelect(animal);
  };

  const handleClear = () => {
    setSelectedAnimal(null);
    setSearchTerm('');
    setValidation(null);
    onSelect(null);
  };

  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true);
      debouncedSearch(searchTerm);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'DONOR': return 'text-purple-600 bg-purple-100';
      case 'RECIPIENT': return 'text-green-600 bg-green-100';
      case 'SIRE': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getGenderIcon = (sex: string) => {
    return sex === 'MALE' ? '♂' : '♀';
  };

  const getValidationIcon = () => {
    if (!validation) return null;
    
    if (validation.isValid) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    } else {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'DONOR': return 'Donor';
      case 'RECIPIENT': return 'Recipient';
      case 'SIRE': return 'Sire';
      default: return role;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'DONOR': return <Heart className="h-4 w-4 text-purple-600" />;
      case 'RECIPIENT': return <Users className="h-4 w-4 text-green-600" />;
      case 'SIRE': return <Crown className="h-4 w-4 text-blue-600" />;
      default: return <Heart className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
          <span className="text-blue-600 text-xs ml-2">({getRoleDisplayName(role)} - Internal Number Required)</span>
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        <div className={`
          flex items-center border rounded-md px-3 py-2 bg-white
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400'}
          ${isOpen ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
        `}>
          {selectedAnimal ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-2">
                {getRoleIcon(role)}
                <div>
                  <div className="font-medium text-gray-900 flex items-center">
                    <QrCode className="h-3 w-3 text-blue-500 mr-1" />
                    <span className="font-mono text-blue-600 font-semibold">{selectedAnimal.internalNumber}</span>
                    <span className="text-gray-700 ml-2">- {selectedAnimal.name}</span>
                    {showValidation && getValidationIcon()}
                  </div>
                  <div className="text-sm text-gray-500 flex items-center space-x-2">
                    <span>{selectedAnimal.species}/{selectedAnimal.breed} • {getGenderIcon(selectedAnimal.sex)}</span>
                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getRoleColor(role)}`}>
                      {getRoleDisplayName(role)}
                    </span>
                    {selectedAnimal.customer?.name && (
                      <span className="flex items-center text-xs">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedAnimal.customer.name}
                      </span>
                    )}
                  </div>
                  {showReproductionStatus && (
                    <div className="text-xs text-gray-400 mt-1">
                      <Shield className="h-3 w-3 inline mr-1" />
                      Reproduction Ready • {selectedAnimal.status}
                    </div>
                  )}
                </div>
              </div>
              {!disabled && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center w-full">
              <Search className="h-4 w-4 text-gray-400 mr-2" />
              <input
                ref={searchRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={handleInputFocus}
                placeholder={placeholder}
                disabled={disabled}
                className="flex-1 outline-none bg-transparent"
              />
              <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
            </div>
          )}
        </div>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-y-auto">
            <div className="px-3 py-2 bg-blue-50 border-b text-xs text-blue-700">
              <QrCode className="h-3 w-3 inline mr-1" />
              Showing {getRoleDisplayName(role)} animals with internal numbers
              {animals.length > 0 && (
                <span className="ml-2 text-blue-600 font-medium">
                  ({animals.length} available)
                </span>
              )}
            </div>
            
            {isLoading ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span>Searching {getRoleDisplayName(role)} animals...</span>
                </div>
              </div>
            ) : animals.length > 0 ? (
              animals.map((animal) => {
                const animalValidation = validateAnimalForRole(animal, role);
                const overallValidation = {
                  isValid: animalValidation.isValid,
                  errors: animalValidation.errors,
                  warnings: animalValidation.warnings
                };
                
                return (
                  <div
                    key={animal.id}
                    onClick={() => handleAnimalSelect(animal)}
                    className={`px-3 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 ${
                      !overallValidation.isValid ? 'bg-red-50' : overallValidation.warnings.length > 0 ? 'bg-yellow-50' : 'bg-green-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getRoleIcon(role)}
                        <div>
                          <div className="font-medium text-gray-900 flex items-center">
                            {animal.internalNumber ? (
                              <>
                                <QrCode className="h-3 w-3 text-blue-500 mr-1" />
                                <span className="font-mono text-blue-600 font-semibold">{animal.internalNumber}</span>
                                <span className="text-gray-700 ml-2">- {animal.name}</span>
                              </>
                            ) : (
                              <>
                                <span className="text-gray-700">{animal.name}</span>
                                <span className="text-gray-400 ml-2 text-xs">(No internal number)</span>
                              </>
                            )}
                            {overallValidation.isValid ? (
                              <CheckCircle className="h-3 w-3 text-green-500 ml-2" />
                            ) : (
                              <AlertCircle className="h-3 w-3 text-red-500 ml-2" />
                            )}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center space-x-2 mt-1">
                            <span>{animal.species}/{animal.breed} • {getGenderIcon(animal.sex)} • {animal.customer?.name || 'No Customer'}</span>
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getRoleColor(role)}`}>
                              {getRoleDisplayName(role)}
                            </span>
                          </div>
                          {showReproductionStatus && (
                            <div className="text-xs text-gray-400 mt-1">
                              <Shield className="h-3 w-3 inline mr-1" />
                              {animal.status === 'ACTIVE' ? 'Reproduction Ready' : `Status: ${animal.status}`}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${animal.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600'}`}>
                          {animal.status}
                        </div>
                        {animal.customer?.city && (
                          <div className="flex items-center text-sm text-gray-500 space-x-1">
                            <MapPin className="h-3 w-3" />
                            <span>{animal.customer.city}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : searchTerm.length > 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No {getRoleDisplayName(role)} animals with internal numbers found matching "{searchTerm}"
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                Start typing to search {getRoleDisplayName(role)} animals with internal numbers
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600 flex items-center">
          <AlertCircle className="h-3 w-3 mr-1" />
          {error}
        </p>
      )}
      
      {validation && !validation.isValid && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
          <div className="text-sm font-medium text-red-800 mb-1">Validation Issues:</div>
          <ul className="text-xs text-red-700 space-y-1">
            {validation.errors.map((error, index) => (
              <li key={index} className="flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" />
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {validation && validation.warnings.length > 0 && (
        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="text-sm font-medium text-yellow-800 mb-1">Warnings:</div>
          <ul className="text-xs text-yellow-700 space-y-1">
            {validation.warnings.map((warning, index) => (
              <li key={index} className="flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" />
                {warning}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      <p className="mt-1 text-xs text-blue-600 flex items-center">
        <QrCode className="h-3 w-3 mr-1" />
        Only {getRoleDisplayName(role)} animals with assigned internal numbers are available for selection
      </p>
    </div>
  );
};

export default ReproductionAnimalSelector; 
