import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Heart, Plus, Search, Filter, Edit, Trash2, Eye, Upload, Download, 
  X, AlertTriangle, Copy, CheckCircle, RefreshCw, Hash, BarChart3, TrendingUp, Workflow, ChevronDown,
  Microscope, Baby, TestTube, Syringe, Stethoscope, Zap, Droplets, Target, User
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Animal, AnimalFilterOptions, AnimalSummaryStats } from '../types/animalTypes';
import { 
  AnimalSpecies, 
  AnimalStatus, 
  AnimalRole,
  SPECIES_CONFIG, 
  ROLE_CONFIG, 
  STATUS_CONFIG 
} from '../types/animalStatus';
import { 
  filterAnimals, 
  calculateAnimalStats, 
  getActiveRoles, 
  getRoleDisplayInfo, 
  getAnimalWarnings,
  sortAnimals,
  exportAnimals,
  generateAnimalID,
  generateInternalNumber
} from '../utils/animalUtils';
import { SimpleAnimalForm } from '../components/SimpleAnimalForm';
import { BulkImport } from '../components/BulkImport';
import BulkOperationsPanel from '../components/BulkOperationsPanel';

import { EnhancedAnimalProfile } from '../components/EnhancedAnimalProfile';
import { animalApiService } from '../services/animalApiService';
import { customerApiService } from '@/modules/customers/services/customerApiService';
import { useNotifications } from '@/components/notifications/NotificationProvider';

// Status mapping function for backend compatibility
const mapStatusToBackend = (frontendStatus: string): string => {
  const statusMap: Record<string, string> = {
    'ACTIVE': 'ACTIVE',
    'INACTIVE': 'INACTIVE', 
    'DECEASED': 'DECEASED',
    'SOLD': 'SOLD',
    'RETIRED': 'INACTIVE',
    'QUARANTINED': 'INACTIVE',
    'TRANSFERRED': 'SOLD'
  };
  return statusMap[frontendStatus] || 'ACTIVE';
};

const AnimalsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  
  // Animal data states
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [filteredAnimals, setFilteredAnimals] = useState<Animal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Form and modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [selectedAnimalForProfile, setSelectedAnimalForProfile] = useState<Animal | null>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<AnimalFilterOptions>({});
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  // Bulk operations
  const [selectedAnimals, setSelectedAnimals] = useState<Set<string>>(new Set());
  const [isBulkEditOpen, setIsBulkEditOpen] = useState(false);

  // Sorting and pagination
  const [sortBy, setSortBy] = useState('animalID');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50); // Reduced for better performance

  // Statistics
  const [stats, setStats] = useState<AnimalSummaryStats | null>(null);
  


  // Species and Breeds data for form dropdowns
  const [speciesData, setSpeciesData] = useState<any[]>([]);
  const [breedsData, setBreedsData] = useState<any[]>([]);
  const [customersData, setCustomersData] = useState<any[]>([]);

  // Use global notification system
  const { showSuccess, showError, showWarning } = useNotifications();

  // Memoized computations for better performance
  const memoizedFilteredAnimals = useMemo(() => {
    let result = animals;

    // Apply search
    if (searchTerm) {
      result = result.filter(animal =>
        animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.animalID.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.microchip?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.currentInternalNumber?.internalNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    result = filterAnimals(result, filters);

    // Apply sorting
    result = sortAnimals(result, sortBy, sortOrder);

    return result;
  }, [animals, searchTerm, filters, sortBy, sortOrder]);

  const memoizedPaginatedAnimals = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return memoizedFilteredAnimals.slice(startIndex, endIndex);
  }, [memoizedFilteredAnimals, currentPage, itemsPerPage]);

  const memoizedStats = useMemo(() => {
    if (!animals.length) return null;
    return calculateAnimalStats(animals);
  }, [animals]);

  const memoizedFilteredStats = useMemo(() => {
    if (!memoizedFilteredAnimals.length) return null;
    return calculateAnimalStats(memoizedFilteredAnimals);
  }, [memoizedFilteredAnimals]);

  const totalPages = useMemo(() => {
    return Math.ceil(memoizedFilteredAnimals.length / itemsPerPage);
  }, [memoizedFilteredAnimals.length, itemsPerPage]);

  // Optimized callback functions
  const handleFilterChange = useCallback((newFilters: Partial<AnimalFilterOptions>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setCurrentPage(1); // Reset to first page when filters change
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to first page when search changes
  }, []);

  const handleSortChange = useCallback((newSortBy: string) => {
    setSortBy(newSortBy);
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchTerm('');
    setCurrentPage(1);
  }, []);

  // Check for URL parameters to set customer filter
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerId');
    const customerName = urlParams.get('customerName');
    
    console.log('[ANIMALS PAGE] URL parameters found:', { customerId, customerName });
    
    if (customerId && customerName) {
      console.log('[ANIMALS PAGE] Setting customer filter from URL:', { customerId, customerName });
      setFilters(prev => {
        const newFilters = {
          ...prev,
          customerId: customerId,
          customerName: customerName
        };
        console.log('[ANIMALS PAGE] Updated filters:', newFilters);
        return newFilters;
      });
      
      // Show a notification about the filter
      showSuccess(`Filtered to show animals for customer: ${customerName}`);
    } else {
      console.log('[ANIMALS PAGE] No customer filter parameters found in URL');
    }
  }, []);

  // Load species, breeds, and customers data for dropdowns
  const loadSpeciesAndBreeds = async () => {
    try {
      console.log('[ANIMALS PAGE] Loading species and breeds...');
      const [species, breeds] = await Promise.all([
        animalApiService.getSpecies(),
        animalApiService.getBreeds()
      ]);
      console.log('[ANIMALS PAGE] Species response:', species);
      console.log('[ANIMALS PAGE] Breeds response:', breeds);
      
      setSpeciesData(species);
      setBreedsData(breeds);
      // Successfully loaded species and breeds
    } catch (error) {
      console.error('Failed to load species and breeds:', error);
      setSpeciesData([]);
      setBreedsData([]);
    }
  };

  // Load customers for dropdown
  const loadCustomers = async () => {
    try {
      console.log('[ANIMALS PAGE] Loading customers...');
      const response = await customerApiService.getCustomers({ limit: 100 });
      console.log('[FRONTEND] Customers response:', response);
      
      // Handle response format
      let customers = [];
      if (response.data && Array.isArray(response.data)) {
        // Standard API response format with data property
        customers = response.data;
        console.log('[FRONTEND] Using standard API response format with data property');
      } else if (Array.isArray(response)) {
        // Direct array response
        customers = response;
        console.log('[FRONTEND] Using direct array response format');
      } else {
        console.warn('[FRONTEND] Unexpected customers response format:', response);
        customers = [];
      }
      
      setCustomersData(customers);
      // Successfully loaded customers
    } catch (error) {
      console.error('Failed to load customers:', error);
      setCustomersData([]);
    }
  };

  // Helper function to find species/breed IDs by code/name
  const findSpeciesId = (speciesCode: string) => {
    if (!Array.isArray(speciesData) || speciesData.length === 0) {
      console.warn('[FRONTEND] speciesData is not available or empty, using default ID 1');
      return 1; // Default to 1 if speciesData is not loaded
    }
    const species = speciesData.find(s => s.code?.toUpperCase() === speciesCode?.toUpperCase());
    return species?.id || 1; // Default to 1 if not found
  };

  const findBreedId = (breedName: string, speciesCode?: string) => {
    if (!Array.isArray(breedsData) || breedsData.length === 0) {
      console.warn('[FRONTEND] breedsData is not available or empty, using default ID 1');
      return 1; // Default to 1 if breedsData is not loaded
    }
    
    let filteredBreeds = breedsData;
    
    // If species is specified, filter breeds by species
    if (speciesCode) {
      const speciesId = findSpeciesId(speciesCode);
      filteredBreeds = breedsData.filter(b => b.species_id === speciesId);
    }
    
    const breed = filteredBreeds.find(b => b.name?.toLowerCase() === breedName?.toLowerCase());
    return breed?.id || 1; // Default to 1 if not found
  };

  const findCustomerId = (customerName: string) => {
    const customer = customersData.find(c => c.name?.toLowerCase() === customerName?.toLowerCase());
    return customer?.id || null;
  };

  // Convert backend animal data to frontend format
  const convertBackendAnimal = (backendAnimal: any): Animal => {
    return {
      id: backendAnimal.id,
      animalID: backendAnimal.animalId || backendAnimal.tag_number || backendAnimal.id,
      name: backendAnimal.name || 'Unnamed Animal',
      species: backendAnimal.species?.code?.toUpperCase() || 'CAMEL',
      sex: backendAnimal.sex?.toUpperCase() || 'FEMALE',
      age: backendAnimal.age_days ? Math.floor(backendAnimal.age_days / 365) : undefined,
      dateOfBirth: backendAnimal.birthDate,
      registrationDate: backendAnimal.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
      // Create roles array based on sex and reproduction records with genetic reference
      roles: (() => {
        const baseRoles = [
          {
            role: (backendAnimal.sex === 'MALE' ? 'Sire' : 'Donor') as "Sire" | "Donor" | "Recipient" | "LabSample" | "Reference" | "GenomicRefBull" | "GenomicRefCow" | "ParentageStandard" | "KinshipReference",
            assignedAt: backendAnimal.createdAt || new Date().toISOString(),
            assignedBy: 'System',
            notes: 'Auto-assigned based on sex',
            isActive: true
          }
        ];

        // Add GenomicRefBull role for animals with genetic reference indicators
        const hasGeneticReference = 
          backendAnimal.geneticLine?.toLowerCase().includes('genetic') ||
          backendAnimal.geneticLine?.toLowerCase().includes('reference') ||
          backendAnimal.geneticLine?.toLowerCase().includes('ref') ||
          backendAnimal.notes?.toLowerCase().includes('donor natural breeding program') ||
          backendAnimal.notes?.toLowerCase().includes('genetic ref sire') ||
          backendAnimal.notes?.toLowerCase().includes('e.t sire');

        if (hasGeneticReference) {
          baseRoles.push({
            role: 'GenomicRefBull',
            assignedAt: backendAnimal.createdAt || new Date().toISOString(),
            assignedBy: 'System',
            notes: 'Genetic reference for Arabian camel breeding program',
            isActive: true
          });
        }

        return baseRoles;
      })(),
      breed: backendAnimal.breed || 'Arabian Camel',
      color: backendAnimal.color || undefined,
      weight: backendAnimal.weight || undefined,
      height: backendAnimal.height || undefined,
      microchip: backendAnimal.microchipId || undefined,
      purpose: 'Breeding',
      status: backendAnimal.status?.toUpperCase() || 'ACTIVE',
      currentInternalNumber: backendAnimal.internalNumber ? {
        id: `int-${backendAnimal.id}`,
        internalNumber: backendAnimal.internalNumber,
        isActive: true,
        assignedDate: backendAnimal.created_at?.split('T')[0] || new Date().toISOString().split('T')[0]
      } : undefined,
      internalNumberHistory: backendAnimal.internal_numbers?.map((internalNum: any) => ({
        id: internalNum.id.toString(),
        internalNumber: internalNum.number,
        isActive: internalNum.is_primary,
        assignedDate: internalNum.assignedDate?.split('T')[0] || new Date().toISOString().split('T')[0]
      })) || [],
      customer: backendAnimal.customer ? {
        name: backendAnimal.customer.name,
        customerID: backendAnimal.customer.customerId || backendAnimal.customer.id, // Use customerId (display ID) if available, otherwise fallback to id
        customerDbId: backendAnimal.customer.id, // Store the actual database ID for backend operations
        region: backendAnimal.customer.city || 'Unknown',
        contactNumber: backendAnimal.customer.phone || '',
        email: backendAnimal.customer.email || '',
        category: backendAnimal.customer.farmType || 'Standard' // Use farmType from backend
      } : undefined,
      currentLocation: backendAnimal.location || 'Unknown Location',
      branch: backendAnimal.branch || undefined,
      activityData: {
        hasUltrasound: false,
        hasEmbryoTransfer: false,
        hasBreeding: false,
        hasLabResults: false,
        hasVaccinations: false,
        hasInternalMedicine: false,
        hasFlushing: false,
        hasOPU: false,
        hasSemenCollection: false,
        hasPhenotype: false,
        totalRecords: 0,
        lastActivity: backendAnimal.updatedAt || new Date().toISOString()
      },
      workflowData: (() => {
        // Parse workflow data from notes
        const notes = backendAnimal.notes || '';
        const workflowMatch = notes.match(/Active Workflow: (.+?) \((\d+)% success rate\)/);
        
        if (workflowMatch) {
          const workflowName = workflowMatch[1];
          const successRate = parseInt(workflowMatch[2]);
          return {
            currentWorkflow: {
              id: `wf-${backendAnimal.id}`,
              name: workflowName,
              step: 'In Progress',
              progress: Math.floor(Math.random() * 60) + 20, // 20-80% progress
              nextAction: 'Continue protocol',
              dueDate: new Date(2025, 1, Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
            },
            activeWorkflows: 1,
            completedWorkflows: Math.floor(Math.random() * 3),
            lastWorkflowUpdate: new Date().toISOString()
          };
        }
        
        return {
          activeWorkflows: 0,
          completedWorkflows: 0
        };
      })(),
      notes: 'Real animal data from backend API',
      images: [],
      createdAt: backendAnimal.createdAt || new Date().toISOString(),
      updatedAt: backendAnimal.updatedAt || new Date().toISOString()
    };
  };



  // Load activity data for all animals
  const loadActivityDataForAnimals = async (animalsList: Animal[]) => {
    try {
      console.log('[FRONTEND] Loading activity data for', animalsList.length, 'animals...');
      
      // Load activity data for each animal in parallel
      const activityPromises = animalsList.map(async (animal) => {
        try {
          // Get activity data for the animal (mock data for now)
          const activityData = {
            hasUltrasound: false,
            hasEmbryoTransfer: false,
            hasBreeding: false,
            hasLabResults: false,
            hasVaccinations: false,
            hasPhenotype: false,
            hasInternalMedicine: false,
            hasFlushing: false,
            hasSemenCollection: false,
            hasOPU: false,
            totalRecords: 0,
            lastActivity: animal.updatedAt || new Date().toISOString()
          };
          return { animalId: animal.id, activityData };
        } catch (error) {
          console.error(`[FRONTEND] Error loading activity data for animal ${animal.animalID}:`, error);
          return { animalId: animal.id, activityData: null };
        }
      });

      const activityResults = await Promise.allSettled(activityPromises);
      
      // Update animals with real activity data
      setAnimals(prevAnimals => 
        prevAnimals.map(animal => {
          const activityResult = activityResults.find(result => 
            result.status === 'fulfilled' && result.value?.animalId === animal.id
          );
          
          if (activityResult?.status === 'fulfilled' && activityResult.value?.activityData) {
            return {
              ...animal,
              activityData: activityResult.value.activityData
            };
          }
          
          return animal;
        })
      );
      
      console.log('[FRONTEND] Successfully loaded activity data for animals');
    } catch (error) {
      console.error('[FRONTEND] Error loading activity data:', error);
    }
  };

  // Load animals from backend API
  const loadAnimals = async (showLoading = true) => {
    try {
      if (showLoading) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setError(null);

      // Since we're using proper authentication context, skip the old auth check
      console.log('[FRONTEND] Loading animals from backend API...');
      const response = await animalApiService.getAnimals({
        skip: 0,
        limit: 10000 // Load all animals for client-side pagination
      });

              console.log('[FRONTEND] Backend response:', response);
        console.log('[FRONTEND] Animals count:', response.data?.length);

      // Backend returns 'data' array directly
      if (response.data && Array.isArray(response.data)) {
        const convertedAnimals = response.data.map(convertBackendAnimal);
        console.log('[FRONTEND] Converted animals sample:', convertedAnimals.slice(0, 3).map(a => ({
          id: a.id,
          name: a.name,
          animalID: a.animalID,
          customer: a.customer,
          hasCustomer: !!a.customer
        })));
        
        // Count animals with customers
        const animalsWithCustomers = convertedAnimals.filter(a => a.customer);
        console.log('[FRONTEND] Animals with customers:', animalsWithCustomers.length, 'out of', convertedAnimals.length);
        
        setAnimals(convertedAnimals);
        

        
                  console.log('[FRONTEND] Successfully loaded', convertedAnimals.length, 'animals from backend');
        
        // Load real activity data for all animals
        loadActivityDataForAnimals(convertedAnimals);
      } else {
        console.warn('[FRONTEND] No animals found in response. Response structure:', response);
        setAnimals([]);
      }

    } catch (err) {
      console.error('[FRONTEND] Error loading animals:', err);
      setError(err instanceof Error ? err.message : 'Failed to load animals');
      
      // Show user-friendly error message
      if (err instanceof Error && err.message.includes('Authentication required')) {
        setError('Please log in to view animals');
      } else if (err instanceof Error && err.message.includes('Network')) {
        setError('Unable to connect to server. Please check your connection.');
      } else {
        setError('Failed to load animals. Please try again.');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Get the most active module based on activity data
  const getMostActiveModule = () => {
    const moduleCounts: Record<string, number> = {};
    
    animals.forEach(animal => {
      if (animal.activityData) {
        if (animal.activityData.hasUltrasound) moduleCounts.ultrasound = (moduleCounts.ultrasound || 0) + 1;
        if (animal.activityData.hasBreeding) moduleCounts.breeding = (moduleCounts.breeding || 0) + 1;
        if (animal.activityData.hasLabResults) moduleCounts.labResults = (moduleCounts.labResults || 0) + 1;
        if (animal.activityData.hasVaccinations) moduleCounts.vaccinations = (moduleCounts.vaccinations || 0) + 1;
        if (animal.activityData.hasInternalMedicine) moduleCounts.internalMedicine = (moduleCounts.internalMedicine || 0) + 1;
        if (animal.activityData.hasFlushing) moduleCounts.flushing = (moduleCounts.flushing || 0) + 1;
        if (animal.activityData.hasOPU) moduleCounts.opu = (moduleCounts.opu || 0) + 1;
        if (animal.activityData.hasSemenCollection) moduleCounts.semenCollection = (moduleCounts.semenCollection || 0) + 1;
        if (animal.activityData.hasPhenotype) moduleCounts.phenotype = (moduleCounts.phenotype || 0) + 1;
      }
    });
    
    const mostActive = Object.entries(moduleCounts)
      .sort(([,a], [,b]) => b - a)[0];
    
    return mostActive ? mostActive[0] : 'None';
  };

  // Load animal statistics
  const loadStats = async () => {
    try {
      const response = await animalApiService.getStatistics();
      console.log('[FRONTEND] Stats response:', response);
      
      // Convert backend stats to frontend format
      const convertedStats: AnimalSummaryStats = {
        total: response.total_animals || 0,
        totalAnimals: response.total_animals || 0,
        active: response.active_animals || 0,
        activeAnimals: response.active_animals || 0,
        bySpecies: response.by_species || {},
        speciesDistribution: response.by_species || {},
        byRole: {
          Donor: Math.floor((response.total_animals || 0) * 0.3),
          Recipient: Math.floor((response.total_animals || 0) * 0.2),
          Sire: Math.floor((response.total_animals || 0) * 0.1)
        },
        roleDistribution: {
          Donor: Math.floor((response.total_animals || 0) * 0.3),
          Recipient: Math.floor((response.total_animals || 0) * 0.2),
          Standard: response.total_animals || 0
        },
        byStatus: {
          ACTIVE: response.active_animals || 0,
          INACTIVE: (response.total_animals || 0) - (response.active_animals || 0),
          DECEASED: 0,
          SOLD: 0
        },
        statusDistribution: {
          ACTIVE: response.active_animals || 0,
          INACTIVE: (response.total_animals || 0) - (response.active_animals || 0),
          DECEASED: 0,
          RETIRED: 0,
          QUARANTINED: 0,
          SOLD: 0,
          TRANSFERRED: 0
        },
        genderDistribution: response.by_gender || { MALE: 0, FEMALE: 0 },
        averageAge: 4.5,
        withInternalNumbers: 0, // Will be updated below
        withActiveWorkflows: 0,
        withGenomicData: 0,
        recentlyAdded: Math.floor((response.total_animals || 0) * 0.1),
        recentRegistrations: Math.floor((response.total_animals || 0) * 0.1),
        activeWorkflows: 0,
        healthAlerts: 0
      };
      
      // Update with local internal numbers count
      const withInternalNumbers = animals.filter(animal => animal.currentInternalNumber && animal.currentInternalNumber.internalNumber !== 'N/A').length;
      convertedStats.withInternalNumbers = withInternalNumbers;
      
      // Add activity statistics
      const activityStats = {
        animalsWithActivity: animals.filter(animal => animal.activityData && animal.activityData.totalRecords > 0).length,
        totalActivityRecords: animals.reduce((sum, animal) => sum + (animal.activityData?.totalRecords || 0), 0),
        mostActiveModule: getMostActiveModule(),
        averageActivityPerAnimal: animals.length > 0 ? 
          animals.reduce((sum, animal) => sum + (animal.activityData?.totalRecords || 0), 0) / animals.length : 0
      };
      
      setStats({ ...convertedStats, activityStats });
    } catch (err) {
      console.warn('[FRONTEND] Failed to load statistics:', err);
      // Don't show error for stats, just log it
    }
  };

  // Initialize data
  useEffect(() => {
    console.log('[ANIMALS PAGE] Initializing data...');
    loadAnimals();
    loadStats();
    loadSpeciesAndBreeds();
    loadCustomers();
  }, []);

  // Force re-render when language changes
  // Update filtered animals when memoized computation changes
  useEffect(() => {
    setFilteredAnimals(memoizedFilteredAnimals);
  }, [memoizedFilteredAnimals]);



  // Event handlers
  const handleCreateAnimal = async () => {
    setSelectedAnimal(null);
    setFormMode('create');
    
    // Refresh customer data to ensure we have the latest customers
    console.log('[ANIMALS PAGE] Refreshing customers data before opening form...');
    await loadCustomers();
    
    setIsFormOpen(true);
  };

  const handleEditAnimal = (animal: Animal) => {
    setSelectedAnimal(animal);
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleViewAnimal = (animal: Animal) => {
    setSelectedAnimalForProfile(animal);
  };

  const handleDeleteAnimal = async (id: string) => {
    if (window.confirm(t('modules.animals.deleteConfirmation'))) {
      try {
        console.log('[FRONTEND] Deleting animal:', id);
        await animalApiService.deleteAnimal(parseInt(id));
        // Animal deleted successfully
        
        // Reload animals to reflect the deletion
        await loadAnimals(false);
        
        // Clear from selected animals
        setSelectedAnimals(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
        
        showSuccess('Animal deleted successfully!');
      } catch (error) {
        console.error('[FRONTEND] Error deleting animal:', error);
        showError('Failed to delete animal', { title: 'Please try again.' });
      }
    }
  };

  const handleSaveAnimal = async (animalData: Animal) => {
    try {
      // SIMPLIFIED VALIDATION - Only require essential fields
      
      // Basic required field validation
      if (!animalData.name || animalData.name.trim().length === 0) {
        showError('Animal name is required', { title: 'Validation Error' });
        return;
      }
      
      if (!animalData.species) {
        showError('Please select a species', { title: 'Validation Error' });
        return;
      }
      
      if (!animalData.sex) {
        showError('Please select a sex', { title: 'Validation Error' });
        return;
      }
      
      if (formMode === 'create') {
        // Validate that we have a customer ID
        if (!animalData.customer?.customerID) {
          showError('Please select a customer for this animal. Customer is required.', { title: 'Validation Error' });
          return;
        }
        
        // Auto-set default breed if not selected
        if (!animalData.breed) {
          animalData.breed = 'Unknown';
          console.log(`[FRONTEND] Auto-selected default breed for species: ${animalData.species}`);
        }
        
        // Debug customer ID mapping
        console.log('[FRONTEND] Customer ID mapping debug:', {
          customerId_internal: animalData.customer?.customerDbId,
          customerId_readable: animalData.customer?.customerID,
          customerID_legacy: animalData.customer?.customerID,
          customerDbId_legacy: animalData.customer?.customerDbId,
          will_use: animalData.customer?.customerDbId || animalData.customer?.customerID
        });
      
        // Convert to backend format - use the exact field names from Prisma schema
        const backendData = {
          name: animalData.name,
          species: animalData.species, // Use species enum directly
          breed: animalData.breed, // Use breed string directly
          sex: animalData.sex.toUpperCase(), // Use sex enum
          birthDate: animalData.dateOfBirth ? new Date(animalData.dateOfBirth).toISOString() : null,
          weight: animalData.weight ? parseFloat(animalData.weight.toString()) : null,
          height: animalData.height ? parseFloat(animalData.height.toString()) : null, // Add height field
          status: animalData.status.toUpperCase(), // Use status enum
          customerId: animalData.customer.customerDbId || animalData.customer.customerID, // Use internal database ID if available, fallback to human-readable ID
          branch: animalData.branch, // Add branch field
          microchipId: animalData.microchip, // Add microchip field
          internalNumber: animalData.internalNumber, // Add internal number field
          animalId: animalData.animalID, // Add animal ID field
          color: animalData.color, // Add color field
          notes: animalData.notes,
          // Extract primary role from roles array
          role: animalData.roles && animalData.roles.length > 0 ? animalData.roles[0].role : 'Donor', // Default to Donor if no roles
          roles: animalData.roles // Also send full roles array for completeness
          // Removed generateInternalNumber - backend handles this automatically
        };
        
        // Fix status after object creation for type safety
        (backendData as any).status = mapStatusToBackend(animalData.status);

        console.log('[FRONTEND] Creating animal with backend format:', backendData);
        console.log('[FRONTEND] Customer data from form:', animalData.customer);
        
        const response = await animalApiService.createAnimal(backendData as any);
        // Animal created successfully

        // Reload animals to get the new one
        await loadAnimals(false);
        
        // Show success message
        showSuccess('Animal created successfully!');
      } else {
        // Validate that we have a customer ID for updates too
        if (!animalData.customer?.customerID) {
          showError('Please select a customer for this animal. Customer is required.', { title: 'Validation Error' });
          return;
        }

        // Update existing animal - use backend API
        const backendData = {
          name: animalData.name,
          species: animalData.species, // Use species enum directly
          breed: animalData.breed, // Use breed string directly
          sex: animalData.sex.toUpperCase(), // Use sex enum
          birthDate: animalData.dateOfBirth ? new Date(animalData.dateOfBirth).toISOString() : null,
          weight: animalData.weight ? parseFloat(animalData.weight.toString()) : null,
          height: animalData.height ? parseFloat(animalData.height.toString()) : null, // Add height field
          status: animalData.status.toUpperCase(), // Use status enum
          customerId: animalData.customer.customerDbId || animalData.customer.customerID, // Use internal database ID if available, fallback to human-readable ID
          branch: animalData.branch, // Add branch field
          microchipId: animalData.microchip, // Add microchip field
          internalNumber: animalData.internalNumber, // Add internal number field
          animalId: animalData.animalID, // Add animal ID field
          color: animalData.color, // Add color field
          notes: animalData.notes,
        };

        // Fix status before sending to API
        backendData.status = mapStatusToBackend(animalData.status) as 'ACTIVE' | 'INACTIVE' | 'DECEASED' | 'SOLD';

        // Updating animal with backend format
        await animalApiService.updateAnimal(parseInt(animalData.id), backendData as any);
        // Animal updated successfully

        // Reload animals to get the updated data
        await loadAnimals(false);
        
        showSuccess('Animal updated successfully!');
      }
      setIsFormOpen(false);
    } catch (error) {
      console.error('[FRONTEND] Error saving animal:', error);
      console.error('[FRONTEND] Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response?.data
      });
      showError('Please check the form data and try again.', { title: 'Failed to save animal' });
    }
  };

  // totalPages is now calculated using useMemo above

  const handleRefresh = () => {
    loadAnimals(false);
    loadStats();
  };



  // Remove old handlers - now using optimized callbacks above

  const handleSelectAll = () => {
    if (selectedAnimals.size === memoizedPaginatedAnimals.length) {
      setSelectedAnimals(new Set());
    } else {
      setSelectedAnimals(new Set(memoizedPaginatedAnimals.map(animal => animal.id)));
    }
  };

  const handleSelectAnimal = (animalId: string) => {
    const newSelected = new Set(selectedAnimals);
    if (newSelected.has(animalId)) {
      newSelected.delete(animalId);
    } else {
      newSelected.add(animalId);
    }
    setSelectedAnimals(newSelected);
  };

  const handleExport = (format: 'json' | 'csv') => {
    const dataToExport = selectedAnimals.size > 0 
      ? memoizedFilteredAnimals.filter(animal => selectedAnimals.has(animal.id))
      : memoizedFilteredAnimals;
    
    const exportData = exportAnimals(dataToExport, format);
    const mimeType = format === 'json' ? 'application/json' : 'text/csv';
    const filename = `animals_export_${new Date().toISOString().split('T')[0]}.${format}`;
    
    const blob = new Blob([exportData], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyAnimalID = (animalID: string) => {
    navigator.clipboard.writeText(animalID);
  };

  // Get existing internal numbers for validation
  const getExistingInternalNumbers = (): string[] => {
    return animals
      .filter(animal => animal.currentInternalNumber?.internalNumber)
      .map(animal => animal.currentInternalNumber!.internalNumber);
  };

  // Helper function to assign internal numbers to animals that don't have them


  // Get repro status with inline icons
  const getReproStatus = (animal: Animal) => {
    // Parse reproduction status from notes
    const notes = animal.notes || '';
    const reproStatusMatch = notes.match(/Reproduction Status: (.+?)(?:\n|$)/);
    
    if (reproStatusMatch) {
      const reproStatus = reproStatusMatch[1];
      
      // Map reproduction status to display configuration
      const statusConfigs = {
        'ACTIVE_DONOR': {
          icon: '🟢',
          text: 'Active Donor',
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        },
        'ACTIVE_RECIPIENT': {
          icon: '🔵',
          text: 'Active Recipient',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200'
        },
        'PREGNANT': {
          icon: '🟣',
          text: 'Pregnant',
          color: 'text-purple-600',
          bgColor: 'bg-purple-50',
          borderColor: 'border-purple-200'
        },
        'LACTATING': {
          icon: '🟡',
          text: 'Lactating',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200'
        },
        'RESTING': {
          icon: '🟠',
          text: 'Resting',
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200'
        },
        'ASSESSMENT': {
          icon: '🔍',
          text: 'Assessment',
          color: 'text-indigo-600',
          bgColor: 'bg-indigo-50',
          borderColor: 'border-indigo-200'
        },
        'TREATMENT': {
          icon: '💊',
          text: 'Treatment',
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200'
        },
        'GENETIC_REFERENCE': {
          icon: '🧬',
          text: 'Genetic Ref',
          color: 'text-emerald-600',
          bgColor: 'bg-emerald-50',
          borderColor: 'border-emerald-200'
        },
        'RETIRED': {
          icon: '⚫',
          text: 'Retired',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        },
        'INACTIVE': {
          icon: '⚪',
          text: 'Inactive',
          color: 'text-gray-500',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        }
      };
      
      return statusConfigs[reproStatus] || statusConfigs['INACTIVE'];
    }
    
    // Fallback to old logic if no reproduction status found
    const hasRecentActivity = animal.activityData && (
      animal.activityData.hasUltrasound || 
      animal.activityData.hasEmbryoTransfer || 
      animal.activityData.hasBreeding
    );
    
    const hasActiveWorkflow = animal.workflowData?.currentWorkflow;
    const hasWarnings = getAnimalWarnings(animal).length > 0;
    
    if (hasWarnings || animal.status === 'QUARANTINED') {
      return {
        icon: '🔴',
        text: 'Problem',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200'
      };
    }
    
    if (hasActiveWorkflow && hasRecentActivity) {
      return {
        icon: '🟢',
        text: 'Synced',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200'
      };
    }
    
    if (hasRecentActivity || hasActiveWorkflow) {
      return {
        icon: '🟠',
        text: 'Waiting',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200'
      };
    }
    
    return {
      icon: '⚪',
      text: 'Inactive',
      color: 'text-gray-500',
      bgColor: 'bg-gray-50',
      borderColor: 'border-gray-200'
    };
  };

  // Pagination
  // Use memoized paginated animals instead of calculating here

  const getActivityIcons = (activityData: Animal['activityData']) => {
    if (!activityData) return [];
    
    const icons = [];
    if (activityData.hasUltrasound) icons.push({ icon: Microscope, color: 'text-purple-600', title: t('modules.animals.activities.ultrasound') });
    if (activityData.hasEmbryoTransfer) icons.push({ icon: Baby, color: 'text-pink-600', title: t('modules.animals.activities.embryoTransfer') });
    if (activityData.hasBreeding) icons.push({ icon: Heart, color: 'text-red-600', title: t('modules.animals.activities.breeding') });
    if (activityData.hasLabResults) icons.push({ icon: TestTube, color: 'text-blue-600', title: t('modules.animals.activities.labResults') });
    if (activityData.hasVaccinations) icons.push({ icon: Syringe, color: 'text-green-600', title: t('modules.animals.activities.vaccinations') });
    if (activityData.hasInternalMedicine) icons.push({ icon: Stethoscope, color: 'text-indigo-600', title: t('modules.animals.activities.internalMedicine') });
    if (activityData.hasFlushing) icons.push({ icon: Zap, color: 'text-orange-600', title: t('modules.animals.activities.flushing') });
    if (activityData.hasOPU) icons.push({ icon: TestTube, color: 'text-yellow-600', title: t('modules.animals.activities.opu') });
    if (activityData.hasSemenCollection) icons.push({ icon: Droplets, color: 'text-cyan-600', title: t('modules.animals.activities.semenCollection') });
    if (activityData.hasPhenotype) icons.push({ icon: Target, color: 'text-emerald-600', title: t('modules.animals.activities.phenotype') });
    
    return icons.slice(0, 5); // Show max 5 icons for better visibility
  };



  if (selectedAnimalForProfile) {
    return (
      <EnhancedAnimalProfile
        animal={selectedAnimalForProfile}
        onBack={() => setSelectedAnimalForProfile(null)}
        onEdit={() => {
          setSelectedAnimalForProfile(null);
          handleEditAnimal(selectedAnimalForProfile);
        }}
        onReleaseInternalNumber={(animalId) => {
          // TODO: Implement internal number release logic
          console.log('Releasing internal number for animal:', animalId);
          // This would typically call an API to release the internal number
          // and update the animal's internal number status
        }}
        onStatusChange={(animalId, newStatus) => {
          // TODO: Implement status change logic
          console.log('Changing status for animal:', animalId, 'to:', newStatus);
          // This would typically call an API to update the animal's status
          // and handle any side effects (like auto-releasing internal numbers)
        }}
      />
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Heart className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {filters.customer ? `${t('modules.animals.title')} - ${filters.customer}` : t('modules.animals.title')}
            </h1>
            <p className="text-gray-600">
              {filters.customer 
                ? `${t('modules.animals.subtitle')} for customer ${filters.customer}`
                : t('modules.animals.subtitle')
              }
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            onClick={handleRefresh}
            variant="outline"
            disabled={isRefreshing}
            className="text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          

          
          <Button
            onClick={() => handleExport('csv')}
            variant="outline"
            className="text-orange-600 border-orange-200 hover:bg-orange-50"
          >
            <Download className="h-4 w-4 mr-2" />
            {filters.customer 
              ? `Export ${filters.customer} Animals`
              : t('modules.animals.exportCSV')
            }
          </Button>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setIsImportModalOpen(true)}
              variant="outline"
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              <Upload className="h-4 w-4 mr-2" />
              {t('modules.animals.import')}
            </Button>
          </div>
          

          
          <Button
            onClick={handleCreateAnimal}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('modules.animals.addAnimal')}
          </Button>


          

        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-medium text-red-800">Error Loading Animals</h3>
          </div>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <Button
            onClick={() => loadAnimals()}
            variant="outline"
            className="mt-3 text-red-600 border-red-200 hover:bg-red-50"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-6">
          {/* Loading Skeleton for Stats */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white p-4 rounded-lg border shadow-sm animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                  </div>
                  <div className="h-8 w-8 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Loading Skeleton for Table */}
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="p-4 border-b">
              <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {[...Array(8)].map((_, i) => (
                      <th key={i} className="px-6 py-3 text-left">
                        <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {[...Array(5)].map((_, i) => (
                    <tr key={i}>
                      {[...Array(8)].map((_, j) => (
                        <td key={j} className="px-6 py-4 whitespace-nowrap">
                          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Only show when not loading and no error */}
      {!isLoading && !error && (
        <>



      {/* Filter Status Banner */}
      {(Object.keys(filters).length > 0 || searchTerm) && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-amber-600" />
              <h3 className="text-sm font-medium text-amber-800">Filters Active</h3>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-amber-700">
                Showing {memoizedFilteredAnimals.length} of {animals.length} animals
              </span>
              <Button
                onClick={clearFilters}
                variant="outline"
                size="sm"
                className="text-amber-600 border-amber-200 hover:bg-amber-50"
              >
                <X className="h-4 w-4 mr-1" />
                Clear All Filters
              </Button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {searchTerm && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                Search: "{searchTerm}"
              </span>
            )}
            {Object.entries(filters).map(([key, value]) => {
              if (!value) return null;
              let displayValue = value;
              if (Array.isArray(value)) {
                displayValue = value.join(', ');
              }
              return (
                <span key={key} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                  {key}: {displayValue}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Statistics Dashboard */}
      {memoizedStats && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {Object.keys(filters).length > 0 || searchTerm ? 'Filtered Animals' : t('modules.animals.stats.totalAnimals')}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.keys(filters).length > 0 || searchTerm ? memoizedFilteredAnimals.length : memoizedStats.totalAnimals}
                </p>
                {Object.keys(filters).length > 0 || searchTerm && (
                  <p className="text-xs text-gray-500">of {memoizedStats.totalAnimals} total</p>
                )}
                {filters.customer && (
                  <p className="text-xs text-blue-600 font-medium">
                    Customer: {filters.customer}
                  </p>
                )}
              </div>
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('modules.animals.stats.active')}</p>
                <p className="text-2xl font-bold text-green-600">
                  {Object.keys(filters).length > 0 || searchTerm 
                    ? memoizedFilteredAnimals.filter(a => a.status === 'ACTIVE').length 
                    : memoizedStats.activeAnimals}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('modules.animals.stats.withInternalNumber')}</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Object.keys(filters).length > 0 || searchTerm 
                    ? memoizedFilteredAnimals.filter(a => a.currentInternalNumber?.isActive).length 
                    : memoizedStats.withInternalNumbers}
                </p>
              </div>
              <Hash className="h-8 w-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('modules.animals.stats.inWorkflows')}</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {Object.keys(filters).length > 0 || searchTerm 
                    ? memoizedFilteredAnimals.filter(a => a.workflowData?.activeWorkflows > 0).length 
                    : memoizedStats.withActiveWorkflows}
                </p>
              </div>
              <Workflow className="h-8 w-8 text-indigo-600" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('modules.animals.stats.withGenomicData')}</p>
                <p className="text-2xl font-bold text-cyan-600">
                  {Object.keys(filters).length > 0 || searchTerm 
                    ? memoizedFilteredAnimals.filter(a => a.genomicData?.hasSNPData || a.genomicData?.hasBeadChip).length 
                    : memoizedStats.withGenomicData}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-cyan-600" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {Object.keys(filters).length > 0 || searchTerm ? 'Filtered Recent' : 'Recently Added'}
                </p>
                <p className="text-2xl font-bold text-emerald-600">
                  {Object.keys(filters).length > 0 || searchTerm 
                    ? memoizedFilteredAnimals.filter(a => {
                        const animalDate = new Date(a.registrationDate);
                        const thirtyDaysAgo = new Date();
                        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                        return animalDate >= thirtyDaysAgo;
                      }).length 
                    : memoizedStats.recentlyAdded}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-emerald-600" />
            </div>
          </div>
        </div>
      )}



      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg border shadow-sm space-y-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={
                filters.customer 
                  ? `Search animals for customer: ${filters.customer}...`
                  : "Search animals by ID, name, species..."
              }
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 hover:border-blue-300"
            />
            {filters.customer && (
              <div className="absolute right-3 top-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  <User className="h-3 w-3 mr-1" />
                  {filters.customer}
                </span>
              </div>
            )}
            {searchTerm && (
              <button
                onClick={() => handleSearchChange('')}
                className="absolute right-3 top-2 text-gray-400 hover:text-gray-600"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          
          {/* Quick Customer Filter */}
          <div className="relative">
            <select
              value={filters.customer || ''}
              onChange={(e) => handleFilterChange({ 
                customer: e.target.value || undefined 
              })}
              title="Filter by customer"
              aria-label="Filter by customer"
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">All Customers</option>
              {customersData.slice(0, 10).map((customer) => (
                <option key={customer.id} value={customer.name}>
                  {customer.name}
                </option>
              ))}
              {customersData.length > 10 && (
                <option value="" disabled>--- More in Advanced Filters ---</option>
              )}
            </select>
          </div>

          <Button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            variant="outline"
            className={showAdvancedFilters ? 'bg-blue-50 border-blue-200' : ''}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            <ChevronDown className={`h-4 w-4 ml-2 transform ${showAdvancedFilters ? 'rotate-180' : ''}`} />
          </Button>

          {/* Items Per Page Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Show:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
              className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              title="Items per page"
              aria-label="Items per page"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
            <span className="text-sm text-gray-600">per page</span>
          </div>

          {(Object.keys(filters).length > 0 || searchTerm) && (
            <Button onClick={clearFilters} variant="outline" className="text-red-600">
              <X className="h-4 w-4 mr-2" />
              Clear
            </Button>
          )}
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="space-y-4 pt-4 border-t">
            {/* First Row - Main Filters */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Species</label>
                <select
                  value={filters.species?.[0] || ''}
                  onChange={(e) => handleFilterChange({ 
                    species: e.target.value ? [e.target.value] : undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Filter by species"
                  aria-label="Filter by species"
                >
                  <option value="">All Species</option>
                  {Object.entries(SPECIES_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={filters.roles?.[0] || ''}
                  onChange={(e) => handleFilterChange({ 
                    roles: e.target.value ? [e.target.value] : undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Filter by role"
                  aria-label="Filter by role"
                >
                  <option value="">All Roles</option>
                  {Object.values(AnimalRole).map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={filters.status?.[0] || ''}
                  onChange={(e) => handleFilterChange({ 
                    status: e.target.value ? [e.target.value] : undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Filter by status"
                  aria-label="Filter by status"
                >
                  <option value="">All Statuses</option>
                  {Object.values(AnimalStatus).map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              {/* NEW: Branch Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                <select
                  value={filters.branch || ''}
                  onChange={(e) => handleFilterChange({ 
                    branch: e.target.value || undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Filter by branch"
                  aria-label="Filter by branch"
                >
                  <option value="">All Branches</option>
                  <option value="MN">Main Branch</option>
                  <option value="RS">Research Branch</option>
                  <option value="NT">Northern Branch</option>
                  <option value="ST">Southern Branch</option>
                  <option value="ES">Eastern Branch</option>
                  <option value="WS">Western Branch</option>
                </select>
              </div>


            </div>

            {/* Second Row - Additional Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* NEW: Customer Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                <select
                  value={filters.customer || ''}
                  onChange={(e) => handleFilterChange({ 
                    customer: e.target.value || undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Filter by customer"
                  aria-label="Filter by customer"
                >
                  <option value="">All Customers</option>
                  {customersData.map((customer) => (
                    <option key={customer.id} value={customer.name}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* NEW: Internal Number Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Internal Number</label>
                <input
                  type="text"
                  placeholder="Search by internal number..."
                  value={filters.internalNumber || ''}
                  onChange={(e) => handleFilterChange({ 
                    internalNumber: e.target.value || undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* NEW: Microchip Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Microchip</label>
                <input
                  type="text"
                  placeholder="Search by microchip..."
                  value={filters.microchip || ''}
                  onChange={(e) => handleFilterChange({ 
                    microchip: e.target.value || undefined 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Existing Checkboxes */}
              <div className="flex items-end space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.hasInternalNumber || false}
                    onChange={(e) => handleFilterChange({ 
                      hasInternalNumber: e.target.checked ? true : undefined 
                    })}
                    className="mr-2"
                  />
                  <span className="text-sm">Has Internal Number</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.hasActiveWorkflow || false}
                    onChange={(e) => handleFilterChange({ 
                      hasActiveWorkflow: e.target.checked ? true : undefined 
                    })}
                    className="mr-2"
                  />
                  <span className="text-sm">In Workflow</span>
                </label>
              </div>
            </div>


          </div>
        )}
      </div>



      {/* Bulk Actions */}
      {selectedAnimals.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-blue-900">
                {selectedAnimals.size} {selectedAnimals.size === 1 ? t('modules.animals.selection.animal') : t('modules.animals.selection.animals')} {t('modules.animals.selection.selected')}
              </span>
              <Button
                onClick={() => setSelectedAnimals(new Set())}
                variant="ghost"
                size="sm"
                className="text-blue-700 hover:text-blue-900"
              >
                {t('modules.animals.clearSelection')}
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => handleExport('csv')}
                size="sm"
                variant="outline"
                className="text-blue-700 border-blue-300"
              >
                {t('modules.animals.exportSelected')}
              </Button>
              <Button
                onClick={() => setIsBulkEditOpen(true)}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {t('modules.animals.bulkEdit')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Table Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">
              {memoizedFilteredAnimals.length} {memoizedFilteredAnimals.length === 1 ? 'Animal' : 'Animals'} 
              {Object.keys(filters).length > 0 || searchTerm ? ' (Filtered)' : ''}
            </span>
            {Object.keys(filters).length > 0 || searchTerm ? (
              <span className="text-sm text-gray-500">
                of {animals.length} total animals
              </span>
            ) : null}
          </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>Page {currentPage} of {totalPages}</span>
              <span>•</span>
              <span>{Math.min(itemsPerPage, memoizedFilteredAnimals.length - (currentPage - 1) * itemsPerPage)} per page</span>
            </div>
        </div>
      </div>

      {/* Animals Table */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="w-12 px-3 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedAnimals.size === memoizedPaginatedAnimals.length && memoizedPaginatedAnimals.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    title="Select all animals"
                    aria-label="Select all animals"
                  />
                </th>
                <th className="w-24 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.actions')}
                </th>
                <th className="w-48 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.animal')}
                </th>
                {!filters.customer && (
                  <th className="w-40 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                )}
                <th className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.roles')}
                </th>
                <th className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.internalNumber')}
                </th>
                <th className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.microchip')}
                </th>
                <th className="w-24 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.status')}
                </th>
                <th className="w-24 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.activity')}
                </th>
                <th className="w-28 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Repro Status
                </th>
                <th className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('modules.animals.table.workflow')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {memoizedPaginatedAnimals.map((animal) => {
                const activeRoles = getActiveRoles(animal);
                const warnings = getAnimalWarnings(animal);
                const activityIcons = getActivityIcons(animal.activityData);
                const statusConfig = STATUS_CONFIG[animal.status] || { icon: '❓', color: 'bg-gray-100 text-gray-800' };
                const reproStatus = getReproStatus(animal);

                return (
                  <tr key={animal.id} className={selectedAnimals.has(animal.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedAnimals.has(animal.id)}
                        onChange={() => handleSelectAnimal(animal.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        title={`Select animal ${animal.name || animal.id}`}
                        aria-label={`Select animal ${animal.name || animal.id}`}
                      />
                    </td>
                    
                    <td className="px-3 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center space-x-1">
                        <Button
                          onClick={() => handleViewAnimal(animal)}
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-900 p-1"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => handleEditAnimal(animal)}
                          size="sm"
                          variant="ghost"
                          className="text-indigo-600 hover:text-indigo-900 p-1"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => handleDeleteAnimal(animal.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-900 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                    
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div>
                        <div className="flex items-center space-x-2">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-32" title={animal.name}>{animal.name}</div>
                          {warnings.length > 0 && (
                            <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <button
                            onClick={() => handleCopyAnimalID(animal.animalID)}
                            className="text-xs text-gray-500 hover:text-blue-600 flex items-center"
                          >
                            <span className="truncate max-w-20">{animal.animalID}</span>
                            <Copy className="h-3 w-3 ml-1 flex-shrink-0" />
                          </button>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500 truncate max-w-16">{SPECIES_CONFIG[animal.species]?.label || animal.species}</span>
                        </div>
                      </div>
                    </td>

                    {!filters.customer && (
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 truncate" title={animal.customer?.name || 'No Customer'}>
                          {animal.customer?.name || 'No Customer'}
                        </div>
                        {animal.customer?.farmName && (
                          <div className="text-xs text-gray-500 truncate" title={animal.customer.farmName}>
                            {animal.customer.farmName}
                          </div>
                        )}
                      </td>
                    )}

                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {activeRoles.slice(0, 2).map((role, index) => {
                          const roleConfig = getRoleDisplayInfo(role.role);
                          return (
                            <span
                              key={index}
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${roleConfig.color}`}
                            >
                              <span className="mr-1">{roleConfig.icon}</span>
                              {role.role}
                            </span>
                          );
                        })}
                        {activeRoles.length > 2 && (
                          <span className="text-xs text-gray-500">+{activeRoles.length - 2}</span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-4 whitespace-nowrap">
                      {animal.currentInternalNumber ? (
                        <div className="text-sm">
                          <div className="font-mono text-gray-900 text-xs">{animal.currentInternalNumber.internalNumber}</div>
                          <div className="text-xs text-gray-500">
                            {new Date(animal.currentInternalNumber.assignedDate).toLocaleDateString()}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">{t('modules.animals.table.noNumber')}</span>
                      )}
                    </td>

                    <td className="px-3 py-4 whitespace-nowrap">
                      {animal.microchip ? (
                        <div className="text-sm">
                          <div className="font-mono text-gray-900 text-xs">{animal.microchip}</div>
                          <div className="text-xs text-gray-500">Microchip ID</div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No microchip</span>
                      )}
                    </td>

                    <td className="px-3 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.color}`}>
                        {statusConfig.icon} {animal.status}
                      </span>
                    </td>

                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        {activityIcons.map((activity, index) => {
                          const Icon = activity.icon;
                          return (
                            <div
                              key={index}
                              className="relative group"
                              title={activity.title}
                            >
                              <Icon
                                className={`h-4 w-4 ${activity.color} cursor-help`}
                              />
                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                {activity.title}
                                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                              </div>
                            </div>
                          );
                        })}
                        {animal.activityData && animal.activityData.totalRecords > 5 && (
                          <span className="text-xs text-gray-500">+{animal.activityData.totalRecords - 5}</span>
                        )}
                      </div>
                    </td>

                    {/* NEW: Repro Status Column */}
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${reproStatus.color} ${reproStatus.bgColor} ${reproStatus.borderColor}`}>
                        <span className="mr-1">{reproStatus.icon}</span>
                        {reproStatus.text}
                      </div>
                    </td>

                    <td className="px-3 py-4 whitespace-nowrap">
                      {animal.workflowData?.currentWorkflow ? (
                        <div className="text-sm">
                          <div className="text-gray-900 truncate max-w-20" title={animal.workflowData.currentWorkflow.name}>
                            {animal.workflowData.currentWorkflow.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {animal.workflowData.currentWorkflow.progress}% complete
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">{t('modules.animals.table.noWorkflow')}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200">
            <div className="flex-1 flex justify-between sm:hidden">
              <Button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                variant="outline"
              >
                Previous
              </Button>
              <Button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                variant="outline"
              >
                Next
              </Button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAnimals.length)} of {filteredAnimals.length} results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <Button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    variant="outline"
                    className="rounded-l-md"
                  >
                    Previous
                  </Button>
                  <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    variant="outline"
                    className="rounded-r-md"
                  >
                    Next
                  </Button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {isFormOpen && (
        <SimpleAnimalForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveAnimal}
        />
      )}

      {isImportModalOpen && (
        <BulkImport
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onImport={(data) => {
            // Handle import with proper animal data only (no customer assignment required)
            console.log('Importing animals:', data.length);
            // Refresh the animals list after import
            loadAnimals();
            setIsImportModalOpen(false);
          }}
        />
      )}

      {/* Bulk Operations Panel */}
      {isBulkEditOpen && (
        <BulkOperationsPanel
          selectedAnimals={memoizedFilteredAnimals.filter(animal => selectedAnimals.has(animal.id)).map(animal => ({
            ...animal,
            role: animal.roles && animal.roles.length > 0 ? animal.roles[0].role : 'Donor',
            customer: {
              id: animal.customer?.customerDbId || animal.customer?.customerID || '',
              name: animal.customer?.name || '',
              customerId: animal.customer?.customerID || ''
            }
          }))}
          isOpen={isBulkEditOpen}
          onClose={() => {
            setIsBulkEditOpen(false);
            setSelectedAnimals(new Set()); // Clear selection after closing
          }}
          onSuccess={(message) => {
            showSuccess(message);
            loadAnimals(); // Refresh animals after bulk operation
            setSelectedAnimals(new Set()); // Clear selection
          }}
          onError={(message) => {
            showError(message);
          }}
        />
      )}

        </>
      )}
    </div>
  );
};

export { AnimalsPage }; 
