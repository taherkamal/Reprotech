import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/Select';
import { 
  Beaker, 
  Save, 
  RotateCcw, 
  FileText, 
  Calendar,
  User,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Trash2,
  Package,
  Calculator,
  AlertCircle,
  Search,
  Eye,
  Download,
  Table as TableIcon,
  Grid,
  Filter,
  Edit,
  FlaskConical
} from 'lucide-react';
import { inventoryIntegrationService } from '@/shared/services';
import type { ChemicalInventoryItem } from '@/modules/inventory/types/inventoryTypes';
import FormulatedMediaManager from '../components/FormulatedMediaManager';
import { FormulatedMedia, FormulatedMediaStatus } from '../types/mediaTypes';
import { formulatedMediaApi } from '../services/formulatedMediaService';

interface MediaIngredient {
  ingredient_id: string;
  inventory_item_id: string;
  chemical_name: string;
  amount_value: number;
  amount_unit: 'mg' | 'g' | 'mL' | 'μL' | '%' | 'mmol' | 'mM';
  amount_type: 'Fixed amount per volume' | 'Osmole-based';
  molecular_weight?: number;
  osmolar_contribution: number;
  hazard_class?: 'Safe' | 'Toxic' | 'Irritant' | 'Corrosive' | 'Flammable' | 'Oxidizer';
  is_critical: boolean;
  notes?: string;
  // Auto-calculated fields
  calculated_mass?: number;
  inventory_item?: ChemicalInventoryItem;
  warnings?: string[];
}

interface MediaFormula {
  media_id: string;
  media_name: string;
  category: string;
  default_volume: number;
  target_pH: {
    min: number;
    max: number;
  };
  target_osmolarity: {
    min: number;
    max: number;
  };
  expiry_period_days: number;
  preparation_instructions: string;
  status: 'Draft' | 'Approved' | 'Deprecated';
  created_by: string;
  created_at: string;
  approved_by?: string;
  approved_at?: string;
  ingredients: MediaIngredient[];
}

const MediaMasterPage: React.FC = () => {
  const [formula, setFormula] = useState<MediaFormula>({
    media_id: `MED-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
    media_name: '',
    category: '',
    default_volume: 100,
    target_pH: { min: 7.2, max: 7.4 },
    target_osmolarity: { min: 290, max: 310 },
    expiry_period_days: 7,
    preparation_instructions: '',
    status: 'Draft',
    created_by: 'Current User', // This would come from auth context
    created_at: new Date().toISOString(),
    approved_by: undefined,
    approved_at: undefined,
    ingredients: []
  });

  const [isEditing, setIsEditing] = useState(true);
  const [availableChemicals, setAvailableChemicals] = useState<ChemicalInventoryItem[]>([]);
  const [loadingChemicals, setLoadingChemicals] = useState(true);

  // Saved formulas state for table view
  const [savedFormulas, setSavedFormulas] = useState<MediaFormula[]>([]);
  const [filteredFormulas, setFilteredFormulas] = useState<MediaFormula[]>([]);
  const [formulaSearchQuery, setFormulaSearchQuery] = useState('');
  const [formulaFilters, setFormulaFilters] = useState({
    status: '',
    category: '',
    created_by: ''
  });
  const [showFormulaTable, setShowFormulaTable] = useState(false);

  // NEW: Formulated Media state
  const [activeTab, setActiveTab] = useState<'formulas' | 'formulated-media'>('formulas');
  const [formulatedMediaList, setFormulatedMediaList] = useState<FormulatedMedia[]>([]);
  const [showFormulatedMediaManager, setShowFormulatedMediaManager] = useState(false);
  const [editingFormulatedMedia, setEditingFormulatedMedia] = useState<FormulatedMedia | null>(null);

  // Load available chemicals on component mount
  useEffect(() => {
    const loadChemicals = async () => {
      try {
        const chemicals = await inventoryIntegrationService.getChemicalInventory();
        setAvailableChemicals(chemicals);
      } catch (error) {
        console.error('Error loading chemicals:', error);
      } finally {
        setLoadingChemicals(false);
      }
    };
    loadChemicals();
  }, []);

  // Load mock saved formulas data
  useEffect(() => {
    const loadSavedFormulas = async () => {
      const mockSavedFormulas: MediaFormula[] = [
        {
          media_id: 'MED-2025-001234',
          media_name: 'IVF Culture Medium Plus',
          category: 'IVF',
          default_volume: 1000,
          target_pH: { min: 7.2, max: 7.4 },
          target_osmolarity: { min: 290, max: 310 },
          expiry_period_days: 30,
          preparation_instructions: 'Standard IVF medium preparation protocol with enhanced growth factors',
          status: 'Approved',
          created_by: 'Dr. Smith',
          created_at: '2024-11-15T09:00:00Z',
          approved_by: 'Dr. Johnson',
          approved_at: '2024-11-16T14:30:00Z',
          ingredients: [
            {
              ingredient_id: 'ING-001',
              inventory_item_id: 'CHEM-001',
              chemical_name: 'Sodium Chloride',
              amount_value: 5.84,
              amount_unit: 'g',
              amount_type: 'Fixed amount per volume',
              molecular_weight: 58.44,
              osmolar_contribution: 2,
              hazard_class: 'Safe',
              is_critical: false
            }
          ]
        },
        {
          media_id: 'MED-2025-001235',
          media_name: 'Embryo Transfer Medium',
          category: 'Embryo_Transfer',
          default_volume: 500,
          target_pH: { min: 7.3, max: 7.5 },
          target_osmolarity: { min: 280, max: 300 },
          expiry_period_days: 14,
          preparation_instructions: 'Embryo transfer medium with optimized bicarbonate buffering',
          status: 'Approved',
          created_by: 'Lab Tech A',
          created_at: '2024-11-20T10:15:00Z',
          approved_by: 'Dr. Smith',
          approved_at: '2024-11-21T08:45:00Z',
          ingredients: []
        },
        {
          media_id: 'MED-2025-001236',
          media_name: 'ICSI Washing Medium',
          category: 'ICSI',
          default_volume: 250,
          target_pH: { min: 7.2, max: 7.4 },
          target_osmolarity: { min: 285, max: 295 },
          expiry_period_days: 21,
          preparation_instructions: 'Specialized washing medium for ICSI procedures',
          status: 'Draft',
          created_by: 'Dr. Johnson',
          created_at: '2024-12-01T11:00:00Z',
          ingredients: []
        },
        {
          media_id: 'MED-2025-001237',
          media_name: 'Research Culture Medium v2',
          category: 'Research',
          default_volume: 100,
          target_pH: { min: 7.1, max: 7.3 },
          target_osmolarity: { min: 270, max: 290 },
          expiry_period_days: 7,
          preparation_instructions: 'Experimental medium for research protocols',
          status: 'Deprecated',
          created_by: 'Lab Tech B',
          created_at: '2024-10-10T16:20:00Z',
          ingredients: []
        }
      ];
      setSavedFormulas(mockSavedFormulas);
      setFilteredFormulas(mockSavedFormulas);
    };

    loadSavedFormulas();
    loadFormulatedMedia();
  }, []);

  // Filter formulas when search or filters change
  useEffect(() => {
    let filtered = [...savedFormulas];

    // Search filter
    if (formulaSearchQuery) {
      filtered = filtered.filter(formula =>
        formula.media_id.toLowerCase().includes(formulaSearchQuery.toLowerCase()) ||
        formula.media_name.toLowerCase().includes(formulaSearchQuery.toLowerCase()) ||
        formula.created_by.toLowerCase().includes(formulaSearchQuery.toLowerCase()) ||
        formula.preparation_instructions.toLowerCase().includes(formulaSearchQuery.toLowerCase())
      );
    }

    // Status filter
    if (formulaFilters.status) {
      filtered = filtered.filter(formula => formula.status === formulaFilters.status);
    }

    // Category filter
    if (formulaFilters.category) {
      filtered = filtered.filter(formula => formula.category === formulaFilters.category);
    }

    // Created by filter
    if (formulaFilters.created_by) {
      filtered = filtered.filter(formula => formula.created_by === formulaFilters.created_by);
    }

    setFilteredFormulas(filtered);
  }, [savedFormulas, formulaSearchQuery, formulaFilters]);

  // NEW: Load formulated media data
  const loadFormulatedMedia = async () => {
    try {
      // Mock formulated media data
      const mockFormulatedMedia: FormulatedMedia[] = [
        {
          mediaId: 'FM-2025-001',
          name: 'Custom IVF Medium v1.2',
          formulationCode: 'CUS-789123',
          linkedIngredients: [
            {
              ingredientId: 'ing-001',
              inventoryItemId: 'inv-001',
              chemicalName: 'Sodium Chloride',
              amountUsed: 8.5,
              unit: 'g',
              percentageByWeight: 45.2,
              osmolarityContribution: 291.2,
              molecularWeight: 58.44,
              hazardClass: 'non-hazardous',
              storageTemperature: 'Room Temp'
            },
            {
              ingredientId: 'ing-002',
              inventoryItemId: 'inv-002',
              chemicalName: 'Glucose',
              amountUsed: 2.0,
              unit: 'g',
              percentageByWeight: 10.6,
              osmolarityContribution: 11.1,
              molecularWeight: 180.16,
              hazardClass: 'non-hazardous',
              storageTemperature: '4°C'
            }
          ],
          compositionPercentages: [45.2, 10.6, 44.2],
          batchPreparedDate: new Date('2025-01-10'),
          osmolarityCalculated: 302.3,
          preparedBy: 'Dr. Smith',
          notes: 'Optimized for bovine embryo culture',
          totalVolume: 1000,
          costPerML: 0.085,
          expiryDate: new Date('2025-01-17'),
          status: 'QC_Passed' as FormulatedMediaStatus,
          qualityScore: 8.7,
          createdAt: new Date('2025-01-10'),
          updatedAt: new Date('2025-01-10'),
          lastModifiedBy: 'Dr. Smith',
          batchNumber: 'FM-20250110-001',
          storageLocation: 'Refrigerator A (4°C)'
        },
        {
          mediaId: 'FM-2025-002',
          name: 'Research Medium Beta',
          formulationCode: 'RES-456789',
          linkedIngredients: [
            {
              ingredientId: 'ing-003',
              inventoryItemId: 'inv-003',
              chemicalName: 'Calcium Chloride',
              amountUsed: 1.2,
              unit: 'g',
              percentageByWeight: 75.0,
              osmolarityContribution: 97.8,
              molecularWeight: 110.98,
              hazardClass: 'irritant',
              storageTemperature: 'Room Temp'
            }
          ],
          compositionPercentages: [75.0, 25.0],
          batchPreparedDate: new Date('2025-01-08'),
          osmolarityCalculated: 97.8,
          preparedBy: 'Lab Tech A',
          notes: 'Experimental formulation for research protocols',
          totalVolume: 500,
          costPerML: 0.125,
          expiryDate: new Date('2025-01-15'),
          status: 'QC_Pending' as FormulatedMediaStatus,
          qualityScore: 6.4,
          createdAt: new Date('2025-01-08'),
          updatedAt: new Date('2025-01-08'),
          lastModifiedBy: 'Lab Tech A',
          batchNumber: 'FM-20250108-002',
          storageLocation: 'Freezer B (-20°C)'
        }
      ];

      setFormulatedMediaList(mockFormulatedMedia);
    } catch (error) {
      console.error('Error loading formulated media:', error);
    }
  };

  const handleInputChange = (field: keyof MediaFormula, value: any) => {
    setFormula(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRangeChange = (field: 'target_pH' | 'target_osmolarity', type: 'min' | 'max', value: number) => {
    setFormula(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [type]: value
      }
    }));
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving formula:', formula);
    setIsEditing(false);
  };

  const handleReset = () => {
    setFormula({
      media_id: `MED-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
      media_name: '',
      category: '',
      default_volume: 100,
      target_pH: { min: 7.2, max: 7.4 },
      target_osmolarity: { min: 290, max: 310 },
      expiry_period_days: 7,
      preparation_instructions: '',
      status: 'Draft',
      created_by: 'Current User',
      created_at: new Date().toISOString(),
      approved_by: undefined,
      approved_at: undefined,
      ingredients: []
    });
    setIsEditing(true);
  };

  // Ingredient management functions
  const generateIngredientId = () => {
    return `ING-${Date.now().toString().slice(-6)}`;
  };

  const addIngredient = () => {
    const newIngredient: MediaIngredient = {
      ingredient_id: generateIngredientId(),
      inventory_item_id: '',
      chemical_name: '',
      amount_value: 0,
      amount_unit: 'mg',
      amount_type: 'Fixed amount per volume',
      osmolar_contribution: 1,
      is_critical: false,
      warnings: []
    };
    setFormula(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, newIngredient]
    }));
  };

  const removeIngredient = (ingredientId: string) => {
    setFormula(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter(ing => ing.ingredient_id !== ingredientId)
    }));
  };

  const updateIngredient = (ingredientId: string, field: keyof MediaIngredient, value: any) => {
    setFormula(prev => ({
      ...prev,
      ingredients: prev.ingredients.map(ing => 
        ing.ingredient_id === ingredientId 
          ? { ...ing, [field]: value }
          : ing
      )
    }));
  };

  const handleInventoryItemSelect = (ingredientId: string, itemId: string) => {
    const inventoryItem = availableChemicals.find(chem => chem.id === itemId);
    if (inventoryItem) {
      const updatedIngredient = {
        inventory_item_id: itemId,
        chemical_name: inventoryItem.chemical_name || inventoryItem.itemName,
        molecular_weight: inventoryItem.molecular_weight,
        hazard_class: inventoryItem.hazard_class,
        inventory_item: inventoryItem
      };
      
      Object.entries(updatedIngredient).forEach(([field, value]) => {
        updateIngredient(ingredientId, field as keyof MediaIngredient, value);
      });
      
      // Calculate warnings
      calculateIngredientWarnings(ingredientId);
    }
  };

  const calculateIngredientWarnings = (ingredientId: string) => {
    const ingredient = formula.ingredients.find(ing => ing.ingredient_id === ingredientId);
    if (!ingredient) return;
    
    const warnings: string[] = [];
    
    // Check for missing molecular weight for osmole-based calculations
    if (ingredient.amount_type === 'Osmole-based' && !ingredient.molecular_weight) {
      warnings.push('Molecular weight required for osmole-based calculation');
    }
    
    // Check for unit compatibility
    if (ingredient.amount_type === 'Osmole-based' && !['mmol', 'mM'].includes(ingredient.amount_unit)) {
      warnings.push('Use mmol or mM units for osmole-based calculations');
    }
    
    // Check for missing purity data
    if (ingredient.inventory_item && !ingredient.inventory_item.purity_percent) {
      warnings.push('Purity percentage not available - may affect calculations');
    }
    
    // Check for insufficient stock (warning only)
    if (ingredient.inventory_item && ingredient.inventory_item.available_quantity < 10) {
      warnings.push('Low inventory stock - check availability before preparation');
    }
    
    updateIngredient(ingredientId, 'warnings', warnings);
  };

  const calculateMass = (ingredient: MediaIngredient) => {
    if (ingredient.amount_type === 'Fixed amount per volume') {
      return ingredient.amount_value;
    } else if (ingredient.amount_type === 'Osmole-based') {
      if (!ingredient.molecular_weight) return 0;
      
      // Calculate: (molarity in mM × molecular_weight × volume) / 1000
      const molarityInMM = ingredient.amount_unit === 'mM' ? ingredient.amount_value : ingredient.amount_value;
      const massInMg = (molarityInMM * ingredient.molecular_weight * formula.default_volume) / 1000;
      return massInMg;
    }
    return 0;
  };

  const getHazardColor = (hazardClass?: string) => {
    switch (hazardClass) {
      case 'Safe':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Toxic':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Irritant':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Corrosive':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Flammable':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Oxidizer':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'Draft':
        return <Clock className="h-4 w-4" />;
      case 'Deprecated':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Draft':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Deprecated':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // NEW: Formulated Media handlers
  const handleCreateFormulatedMedia = () => {
    setEditingFormulatedMedia(null);
    setShowFormulatedMediaManager(true);
  };

  const handleEditFormulatedMedia = (media: FormulatedMedia) => {
    setEditingFormulatedMedia(media);
    setShowFormulatedMediaManager(true);
  };

  const handleFormulatedMediaSave = (media: FormulatedMedia) => {
    if (editingFormulatedMedia) {
      setFormulatedMediaList(prev => prev.map(item => 
        item.mediaId === media.mediaId ? media : item
      ));
    } else {
      setFormulatedMediaList(prev => [...prev, media]);
    }
    setShowFormulatedMediaManager(false);
    setEditingFormulatedMedia(null);
  };

  const handleFormulatedMediaCancel = () => {
    setShowFormulatedMediaManager(false);
    setEditingFormulatedMedia(null);
  };

  const getFormulatedMediaStatusColor = (status: FormulatedMediaStatus) => {
    switch (status) {
      case 'QC_Passed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'QC_Failed':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'QC_Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'In_Use':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Preparing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Expired':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Discarded':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderFormulatedMediaList = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Formulated Media</h3>
          <p className="text-gray-600">Inventory-integrated media formulations with calculated properties</p>
        </div>
        <Button onClick={handleCreateFormulatedMedia}>
          <Plus className="h-4 w-4 mr-2" />
          Create New Formulation
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {formulatedMediaList.map(media => (
          <Card key={media.mediaId} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{media.name}</CardTitle>
                <Badge className={getFormulatedMediaStatusColor(media.status)}>
                  {media.status.replace('_', ' ')}
                </Badge>
              </div>
              <CardDescription>
                Code: {media.formulationCode} | Batch: {media.batchNumber}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Volume:</span>
                  <span className="ml-1 font-medium">{media.totalVolume} mL</span>
                </div>
                <div>
                  <span className="text-gray-600">Cost/mL:</span>
                  <span className="ml-1 font-medium">${media.costPerML.toFixed(3)}</span>
                </div>
                <div>
                  <span className="text-gray-600">Osmolarity:</span>
                  <span className="ml-1 font-medium">{media.osmolarityCalculated.toFixed(1)} mOsm/kg</span>
                </div>
                <div>
                  <span className="text-gray-600">Quality:</span>
                  <span className="ml-1 font-medium">{media.qualityScore?.toFixed(1)}/10</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm">
                  <span className="text-gray-600">Ingredients: </span>
                  <span className="font-medium">{media.linkedIngredients.length}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {media.linkedIngredients.slice(0, 3).map(ing => (
                    <Badge key={ing.ingredientId} variant="outline" className="text-xs">
                      {ing.chemicalName}
                    </Badge>
                  ))}
                  {media.linkedIngredients.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{media.linkedIngredients.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              <div className="text-sm text-gray-600">
                <div>Prepared: {media.batchPreparedDate.toLocaleDateString()}</div>
                <div>Expires: {media.expiryDate.toLocaleDateString()}</div>
                <div>By: {media.preparedBy}</div>
              </div>

              <div className="flex space-x-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleEditFormulatedMedia(media)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleEditFormulatedMedia(media)}
                >
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {formulatedMediaList.length === 0 && (
        <div className="text-center py-12">
          <FlaskConical className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Formulated Media</h3>
          <p className="text-gray-600 mb-4">
            Create your first inventory-integrated media formulation
          </p>
          <Button onClick={handleCreateFormulatedMedia}>
            <Plus className="h-4 w-4 mr-2" />
            Create First Formulation
          </Button>
        </div>
      )}
    </div>
  );

  // Render formulated media manager if active
  if (showFormulatedMediaManager) {
    return (
      <div className="p-6">
        <FormulatedMediaManager
          editingMedia={editingFormulatedMedia}
          onSave={handleFormulatedMediaSave}
          onCancel={handleFormulatedMediaCancel}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Beaker className="h-8 w-8 mr-3 text-blue-600" />
            Media Preparation Hub
          </h1>
          <p className="text-gray-600 mt-2">
            {activeTab === 'formulas' 
              ? 'Define reusable media formulas with chemical specifications and preparation protocols'
              : 'Create inventory-integrated media formulations with automated osmolarity calculations'
            }
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {/* NEW: Tab Navigation */}
          <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
            <Button
              variant={activeTab === 'formulas' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => {
                setActiveTab('formulas');
                setShowFormulaTable(false);
              }}
              className="text-sm"
            >
              <FileText className="h-4 w-4 mr-2" />
              Formula Templates
            </Button>
            <Button
              variant={activeTab === 'formulated-media' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('formulated-media')}
              className="text-sm"
            >
              <FlaskConical className="h-4 w-4 mr-2" />
              Formulated Media
            </Button>
          </div>
          
          {activeTab === 'formulas' && (
            <Button
              variant="outline"
              onClick={() => setShowFormulaTable(!showFormulaTable)}
              className="flex items-center space-x-2"
            >
              {showFormulaTable ? (
                <>
                  <Grid className="h-4 w-4" />
                  <span>Formula Editor</span>
                </>
              ) : (
                <>
                  <TableIcon className="h-4 w-4" />
                  <span>View All Formulas</span>
                </>
              )}
            </Button>
          )}
          <Badge 
            variant="outline" 
            className={`${getStatusColor(formula.status)} flex items-center space-x-1`}
          >
            {getStatusIcon(formula.status)}
            <span>{formula.status}</span>
          </Badge>
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            Part 2: Composition Table
          </Badge>
        </div>
      </div>

      {/* NEW: Conditional Content Based on Active Tab */}
      {activeTab === 'formulated-media' ? (
        // Render Formulated Media List
        renderFormulatedMediaList()
      ) : (
        // Original Formula Editor Content
        <>
          {/* Media Formula Definition Card */}
          {!showFormulaTable && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Media Formula Properties
            </CardTitle>
            <CardDescription>
              Define the basic properties and specifications for this media formula
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Media ID */}
              <div className="space-y-2">
                <Label htmlFor="media_id">Media ID</Label>
                <Input
                  id="media_id"
                  value={formula.media_id}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500">Auto-generated unique identifier</p>
              </div>

              {/* Media Name */}
              <div className="space-y-2">
                <Label htmlFor="media_name">Media Name *</Label>
                <Input
                  id="media_name"
                  value={formula.media_name}
                  onChange={(e) => handleInputChange('media_name', e.target.value)}
                  placeholder="e.g., IVF Culture Medium Plus"
                  disabled={!isEditing}
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select 
                  value={formula.category} 
                  onValueChange={(value) => handleInputChange('category', value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IVF">IVF - In Vitro Fertilization</SelectItem>
                    <SelectItem value="ICSI">ICSI - Intracytoplasmic Sperm Injection</SelectItem>
                    <SelectItem value="SCNT">SCNT - Somatic Cell Nuclear Transfer</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="Oocyte_Collection">Oocyte Collection</SelectItem>
                    <SelectItem value="Sperm_Preparation">Sperm Preparation</SelectItem>
                    <SelectItem value="Embryo_Culture">Embryo Culture</SelectItem>
                    <SelectItem value="Embryo_Transfer">Embryo Transfer</SelectItem>
                    <SelectItem value="Cryopreservation">Cryopreservation</SelectItem>
                    <SelectItem value="Quality_Control">Quality Control</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Volume and Specifications Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Default Volume */}
              <div className="space-y-2">
                <Label htmlFor="default_volume">Default Volume (mL) *</Label>
                <Input
                  id="default_volume"
                  type="number"
                  value={formula.default_volume}
                  onChange={(e) => handleInputChange('default_volume', parseInt(e.target.value) || 0)}
                  placeholder="100"
                  disabled={!isEditing}
                  min="1"
                  max="10000"
                />
              </div>

              {/* Expiry Period */}
              <div className="space-y-2">
                <Label htmlFor="expiry_period_days">Expiry Period (Days) *</Label>
                <Input
                  id="expiry_period_days"
                  type="number"
                  value={formula.expiry_period_days}
                  onChange={(e) => handleInputChange('expiry_period_days', parseInt(e.target.value) || 0)}
                  placeholder="7"
                  disabled={!isEditing}
                  min="1"
                  max="365"
                />
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formula.status} 
                  onValueChange={(value) => handleInputChange('status', value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Deprecated">Deprecated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* pH Range */}
            <div className="space-y-2">
              <Label>Target pH Range *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ph_min">Minimum pH</Label>
                  <Input
                    id="ph_min"
                    type="number"
                    step="0.1"
                    value={formula.target_pH.min}
                    onChange={(e) => handleRangeChange('target_pH', 'min', parseFloat(e.target.value) || 0)}
                    placeholder="7.2"
                    disabled={!isEditing}
                    min="1"
                    max="14"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ph_max">Maximum pH</Label>
                  <Input
                    id="ph_max"
                    type="number"
                    step="0.1"
                    value={formula.target_pH.max}
                    onChange={(e) => handleRangeChange('target_pH', 'max', parseFloat(e.target.value) || 0)}
                    placeholder="7.4"
                    disabled={!isEditing}
                    min="1"
                    max="14"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Current range: {formula.target_pH.min} - {formula.target_pH.max}
              </p>
            </div>

            {/* Osmolarity Range */}
            <div className="space-y-2">
              <Label>Target Osmolarity Range (mOsm/kg) *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="osmolarity_min">Minimum Osmolarity</Label>
                  <Input
                    id="osmolarity_min"
                    type="number"
                    value={formula.target_osmolarity.min}
                    onChange={(e) => handleRangeChange('target_osmolarity', 'min', parseInt(e.target.value) || 0)}
                    placeholder="290"
                    disabled={!isEditing}
                    min="200"
                    max="400"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="osmolarity_max">Maximum Osmolarity</Label>
                  <Input
                    id="osmolarity_max"
                    type="number"
                    value={formula.target_osmolarity.max}
                    onChange={(e) => handleRangeChange('target_osmolarity', 'max', parseInt(e.target.value) || 0)}
                    placeholder="310"
                    disabled={!isEditing}
                    min="200"
                    max="400"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Current range: {formula.target_osmolarity.min} - {formula.target_osmolarity.max} mOsm/kg
              </p>
            </div>

            {/* Preparation Instructions */}
            <div className="space-y-2">
              <Label htmlFor="preparation_instructions">Preparation Instructions (SOP) *</Label>
              <Textarea
                id="preparation_instructions"
                value={formula.preparation_instructions}
                onChange={(e) => handleInputChange('preparation_instructions', e.target.value)}
                placeholder="Enter detailed step-by-step preparation instructions...&#10;1. Prepare sterile workspace&#10;2. Weigh chemicals according to formula&#10;3. Dissolve in order specified&#10;4. Adjust pH to target range&#10;5. Check osmolarity&#10;6. Filter sterilize&#10;7. Quality control testing"
                disabled={!isEditing}
                rows={8}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                Detailed multi-line standard operating procedures for media preparation
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Audit Trail Card */}
      {!showFormulaTable && (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="h-5 w-5 mr-2" />
            Audit Trail
          </CardTitle>
          <CardDescription>
            Track creation and approval history for this formula
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Creation Information */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Creation Information
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Created By:</span>
                  <span className="text-sm font-medium">{formula.created_by}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Created At:</span>
                  <span className="text-sm font-medium">
                    {new Date(formula.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Approval Information */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Approval Information
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Approved By:</span>
                  <span className="text-sm font-medium">
                    {formula.approved_by || 'Not yet approved'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Approved At:</span>
                  <span className="text-sm font-medium">
                    {formula.approved_at ? new Date(formula.approved_at).toLocaleString() : 'Pending approval'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
              </Card>
      )}

      {/* Media Composition Section */}
      {!showFormulaTable && (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Package className="h-5 w-5 mr-2" />
              Media Composition
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                {formula.ingredients.length} Ingredients
              </Badge>
              <Button
                onClick={addIngredient}
                disabled={!isEditing}
                size="sm"
                className="flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Add Ingredient</span>
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Define the chemical composition using inventory-linked items with automatic calculations
          </CardDescription>
        </CardHeader>
        <CardContent>
          {formula.ingredients.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No ingredients added yet</p>
              <p className="text-sm">Click "Add Ingredient" to start building your media formula</p>
            </div>
          ) : (
            <div className="space-y-4">
              {formula.ingredients.map((ingredient, index) => (
                <div key={ingredient.ingredient_id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">
                        Ingredient #{index + 1}
                      </span>
                      <span className="text-xs text-gray-500">
                        ID: {ingredient.ingredient_id}
                      </span>
                      {ingredient.is_critical && (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                          Critical
                        </Badge>
                      )}
                      {ingredient.hazard_class && (
                        <Badge variant="outline" className={getHazardColor(ingredient.hazard_class)}>
                          {ingredient.hazard_class}
                        </Badge>
                      )}
                    </div>
                    <Button
                      onClick={() => removeIngredient(ingredient.ingredient_id)}
                      disabled={!isEditing}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Inventory Item Selection */}
                    <div className="space-y-2">
                      <Label htmlFor={`inventory-item-${ingredient.ingredient_id}`}>Inventory Item *</Label>
                      <Select
                        value={ingredient.inventory_item_id}
                        onValueChange={(value) => handleInventoryItemSelect(ingredient.ingredient_id, value)}
                        disabled={!isEditing || loadingChemicals}
                      >
                        <SelectTrigger id={`inventory-item-${ingredient.ingredient_id}`}>
                          <SelectValue placeholder={loadingChemicals ? "Loading..." : "Select chemical"} />
                        </SelectTrigger>
                        <SelectContent>
                          {availableChemicals.map((chemical) => (
                            <SelectItem key={chemical.id} value={chemical.id}>
                              {chemical.chemical_name || chemical.itemName} ({chemical.cas_number})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Chemical Name (Auto-filled) */}
                    <div className="space-y-2">
                      <Label htmlFor={`chemical-name-${ingredient.ingredient_id}`}>Chemical Name</Label>
                      <Input
                        id={`chemical-name-${ingredient.ingredient_id}`}
                        value={ingredient.chemical_name}
                        disabled
                        className="bg-gray-100"
                        placeholder="Auto-filled from inventory"
                      />
                    </div>

                    {/* Amount Type */}
                    <div className="space-y-2">
                      <Label htmlFor={`amount-type-${ingredient.ingredient_id}`}>Amount Type *</Label>
                      <Select
                        value={ingredient.amount_type}
                        onValueChange={(value) => {
                          updateIngredient(ingredient.ingredient_id, 'amount_type', value);
                          calculateIngredientWarnings(ingredient.ingredient_id);
                        }}
                        disabled={!isEditing}
                      >
                        <SelectTrigger id={`amount-type-${ingredient.ingredient_id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Fixed amount per volume">Fixed amount per volume</SelectItem>
                          <SelectItem value="Osmole-based">Osmole-based (uses MW & molarity)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                    {/* Amount Value */}
                    <div className="space-y-2">
                      <Label htmlFor={`amount-value-${ingredient.ingredient_id}`}>Amount Value *</Label>
                      <Input
                        id={`amount-value-${ingredient.ingredient_id}`}
                        type="number"
                        step="0.001"
                        value={ingredient.amount_value}
                        onChange={(e) => {
                          updateIngredient(ingredient.ingredient_id, 'amount_value', parseFloat(e.target.value) || 0);
                          calculateIngredientWarnings(ingredient.ingredient_id);
                        }}
                        disabled={!isEditing}
                        placeholder="0.000"
                      />
                    </div>

                    {/* Amount Unit */}
                    <div className="space-y-2">
                      <Label htmlFor={`amount-unit-${ingredient.ingredient_id}`}>Unit *</Label>
                      <Select
                        value={ingredient.amount_unit}
                        onValueChange={(value) => {
                          updateIngredient(ingredient.ingredient_id, 'amount_unit', value);
                          calculateIngredientWarnings(ingredient.ingredient_id);
                        }}
                        disabled={!isEditing}
                      >
                        <SelectTrigger id={`amount-unit-${ingredient.ingredient_id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mg">mg</SelectItem>
                          <SelectItem value="g">g</SelectItem>
                          <SelectItem value="mL">mL</SelectItem>
                          <SelectItem value="μL">μL</SelectItem>
                          <SelectItem value="%">%</SelectItem>
                          <SelectItem value="mmol">mmol</SelectItem>
                          <SelectItem value="mM">mM</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Molecular Weight (Auto-filled) */}
                    <div className="space-y-2">
                      <Label htmlFor={`molecular-weight-${ingredient.ingredient_id}`}>Molecular Weight (g/mol)</Label>
                      <Input
                        id={`molecular-weight-${ingredient.ingredient_id}`}
                        value={ingredient.molecular_weight || ''}
                        disabled
                        className="bg-gray-100"
                        placeholder="Auto-filled"
                      />
                    </div>

                    {/* Osmolar Contribution */}
                    <div className="space-y-2">
                      <Label htmlFor={`osmolar-contribution-${ingredient.ingredient_id}`}>Osmolar Contribution</Label>
                      <Input
                        id={`osmolar-contribution-${ingredient.ingredient_id}`}
                        type="number"
                        step="0.1"
                        value={ingredient.osmolar_contribution}
                        onChange={(e) => updateIngredient(ingredient.ingredient_id, 'osmolar_contribution', parseFloat(e.target.value) || 1)}
                        disabled={!isEditing}
                        placeholder="1.0"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {/* Critical Checkbox */}
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`critical-${ingredient.ingredient_id}`}
                        checked={ingredient.is_critical}
                        onChange={(e) => updateIngredient(ingredient.ingredient_id, 'is_critical', e.target.checked)}
                        disabled={!isEditing}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor={`critical-${ingredient.ingredient_id}`}>
                        Critical ingredient (buffer, antibiotic, etc.)
                      </Label>
                    </div>

                    {/* Calculated Mass Display */}
                    <div className="space-y-2">
                      <Label className="flex items-center">
                        <Calculator className="h-4 w-4 mr-1" />
                        Calculated Mass (mg)
                      </Label>
                      <Input
                        value={calculateMass(ingredient).toFixed(3)}
                        disabled
                        className="bg-blue-50 font-medium"
                        placeholder="Auto-calculated"
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-4 space-y-2">
                    <Label htmlFor={`notes-${ingredient.ingredient_id}`}>Notes</Label>
                    <Textarea
                      id={`notes-${ingredient.ingredient_id}`}
                      value={ingredient.notes || ''}
                      onChange={(e) => updateIngredient(ingredient.ingredient_id, 'notes', e.target.value)}
                      disabled={!isEditing}
                      placeholder="Optional notes about this ingredient..."
                      rows={2}
                      className="resize-none"
                    />
                  </div>

                  {/* Warnings */}
                  {ingredient.warnings && ingredient.warnings.length > 0 && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <AlertCircle className="h-4 w-4 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-yellow-800">Warnings</span>
                      </div>
                      <ul className="text-sm text-yellow-700 space-y-1">
                        {ingredient.warnings.map((warning, i) => (
                          <li key={i} className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>{warning}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
              </Card>
      )}

      {/* Action Buttons */}
      {!showFormulaTable && (
      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <strong>Part 2:</strong> Formula Definition & Composition Table Complete
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            variant="outline" 
            onClick={handleReset}
            disabled={!isEditing}
            className="flex items-center space-x-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!formula.media_name || !formula.category}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700"
          >
            <Save className="h-4 w-4" />
            <span>Save Formula</span>
          </Button>
        </div>
      </div>
      )}

      {/* Formula Table View */}
      {showFormulaTable && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TableIcon className="h-5 w-5 text-purple-600" />
              Saved Media Formulas
              <Badge variant="outline" className="ml-2">
                {filteredFormulas.length} Formulas
              </Badge>
            </CardTitle>
            <CardDescription>
              Complete library of all saved media formulas with composition details and approval status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search and Filters */}
            <div className="mb-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search formulas..."
                    value={formulaSearchQuery}
                    onChange={(e) => setFormulaSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Select 
                  value={formulaFilters.status} 
                  onValueChange={(value) => setFormulaFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Deprecated">Deprecated</SelectItem>
                  </SelectContent>
                </Select>
                <Select 
                  value={formulaFilters.category} 
                  onValueChange={(value) => setFormulaFilters(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Categories</SelectItem>
                    <SelectItem value="IVF">IVF</SelectItem>
                    <SelectItem value="ICSI">ICSI</SelectItem>
                    <SelectItem value="SCNT">SCNT</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="Embryo_Transfer">Embryo Transfer</SelectItem>
                    <SelectItem value="Oocyte_Collection">Oocyte Collection</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setFormulaSearchQuery('');
                    setFormulaFilters({ status: '', category: '', created_by: '' });
                  }}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            </div>

            {/* Formula Table */}
            <div className="rounded-md border">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-900">Formula ID</th>
                    <th className="text-left p-4 font-medium text-gray-900">Name</th>
                    <th className="text-left p-4 font-medium text-gray-900">Category</th>
                    <th className="text-left p-4 font-medium text-gray-900">Volume (mL)</th>
                    <th className="text-left p-4 font-medium text-gray-900">pH Range</th>
                    <th className="text-left p-4 font-medium text-gray-900">Osmolarity</th>
                    <th className="text-left p-4 font-medium text-gray-900">Status</th>
                    <th className="text-left p-4 font-medium text-gray-900">Created By</th>
                    <th className="text-left p-4 font-medium text-gray-900">Created Date</th>
                    <th className="text-left p-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFormulas.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center p-8 text-gray-500">
                        <Beaker className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-lg font-medium">No formulas found</p>
                        <p className="text-sm">Try adjusting your search criteria</p>
                      </td>
                    </tr>
                  ) : (
                    filteredFormulas.map((savedFormula, index) => (
                      <tr key={savedFormula.media_id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-4">
                          <div className="font-medium text-purple-600">{savedFormula.media_id}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{savedFormula.media_name}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {savedFormula.ingredients.length} ingredients
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            {savedFormula.category.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{savedFormula.default_volume}</div>
                          <div className="text-xs text-gray-500">
                            {savedFormula.expiry_period_days} day expiry
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">
                            {savedFormula.target_pH.min} - {savedFormula.target_pH.max}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">
                            {savedFormula.target_osmolarity.min} - {savedFormula.target_osmolarity.max}
                          </div>
                          <div className="text-xs text-gray-500">mOsm/kg</div>
                        </td>
                        <td className="p-4">
                          <Badge className={getStatusColor(savedFormula.status)}>
                            {savedFormula.status}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2 text-gray-400" />
                            <span className="font-medium">{savedFormula.created_by}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                            <span>{new Date(savedFormula.created_at).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Download className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Summary Stats */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {filteredFormulas.filter(f => f.status === 'Approved').length}
                      </div>
                      <div className="text-sm text-gray-600">Approved Formulas</div>
                    </div>
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {filteredFormulas.filter(f => f.status === 'Draft').length}
                      </div>
                      <div className="text-sm text-gray-600">Draft Formulas</div>
                    </div>
                    <FileText className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        {filteredFormulas.filter(f => f.status === 'Deprecated').length}
                      </div>
                      <div className="text-sm text-gray-600">Deprecated</div>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        {[...new Set(filteredFormulas.map(f => f.category))].length}
                      </div>
                      <div className="text-sm text-gray-600">Categories</div>
                    </div>
                    <Package className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}
        </>
      )}
    </div>
  );
};

export default MediaMasterPage; 