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
  FlaskConical,
  Plus,
  Trash2,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Info,
  Save,
  RotateCcw,
  Eye,
  Search,
  Filter,
  Download,
  Upload,
  Beaker,
  Thermometer,
  ShieldAlert,
  Clock
} from 'lucide-react';

import {
  FormulatedMedia,
  FormulatedMediaIngredient,
  CreateFormulatedMediaRequest,
  FormulatedMediaCalculation,
  FormulatedMediaStatus
} from '../types/mediaTypes';
import { InventoryItem } from '@/modules/inventory/types/inventoryTypes';
import { formulatedMediaApi, OsmolarityCalculationService, formulatedMediaUtils } from '../services/formulatedMediaService';
import { inventoryConsumptionService } from '@/modules/inventory/services/inventoryConsumptionService';

interface FormulatedMediaManagerProps {
  onSave?: (media: FormulatedMedia) => void;
  onCancel?: () => void;
  editingMedia?: FormulatedMedia | null;
}

export const FormulatedMediaManager: React.FC<FormulatedMediaManagerProps> = ({
  onSave,
  onCancel,
  editingMedia
}) => {
  const [formData, setFormData] = useState<CreateFormulatedMediaRequest>({
    name: '',
    formulationCode: '',
    linkedIngredients: [],
    totalVolume: 1000,
    notes: '',
    sourceFormulaId: '',
    storageLocation: ''
  });

  const [ingredients, setIngredients] = useState<FormulatedMediaIngredient[]>([]);
  const [availableInventory, setAvailableInventory] = useState<InventoryItem[]>([]);
  const [calculations, setCalculations] = useState<FormulatedMediaCalculation | null>(null);
  const [estimatedCost, setEstimatedCost] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Load inventory items on component mount
  useEffect(() => {
    loadAvailableInventory();
  }, []);

  // Initialize form with editing data
  useEffect(() => {
    if (editingMedia) {
      setFormData({
        name: editingMedia.name,
        formulationCode: editingMedia.formulationCode,
        linkedIngredients: editingMedia.linkedIngredients.map(ing => ({
          inventoryItemId: ing.inventoryItemId,
          amountUsed: ing.amountUsed,
          unit: ing.unit
        })),
        totalVolume: editingMedia.totalVolume,
        notes: editingMedia.notes || '',
        sourceFormulaId: editingMedia.sourceFormulaId,
        storageLocation: editingMedia.storageLocation || ''
      });
      setIngredients(editingMedia.linkedIngredients);
    } else {
      // Generate new codes for new media
      setFormData(prev => ({
        ...prev,
        formulationCode: formulatedMediaUtils.generateFormulationCode(prev.name || 'Media')
      }));
    }
  }, [editingMedia]);

  // Recalculate when ingredients or volume change
  useEffect(() => {
    if (ingredients.length > 0) {
      recalculateFormulation();
    }
  }, [ingredients, formData.totalVolume]);

  const loadAvailableInventory = async () => {
    try {
      // Mock inventory data with chemical properties from our enhanced inventory system
      const mockInventory: InventoryItem[] = [
        {
          id: 'inv-001',
          itemName: 'Sodium Chloride',
          category: 'REAGENT',
          subCategory: 'Salt',
          unitOfMeasure: 'g',
          packageSize: 500,
          modules: ['MEDIA_PREP', 'LAB'],
          preferredSupplier: 'Sigma-Aldrich',
          minLevel: 100,
          maxLevel: 1000,
          shelfLife: 1825,
          storageConditions: 'Room Temperature',
          costPrice: 25.50,
          barcode: 'NaCl-500g-001',
          status: 'ACTIVE',
          createdAt: '2025-01-01',
          images: [],
          barcodeFormat: 'CODE128',
          alternativeBarcodes: [],
          tags: ['salt', 'electrolyte'],
          updatedAt: '2025-01-01',
          createdBy: 'admin',
          lastModifiedBy: 'admin',
          // Chemical properties
          molecularWeight: 58.44,
          osmolarity: 2.0, // NaCl dissociates into 2 ions
          concentration: 0,
          unitType: 'g/L',
          hazardClass: 'non-hazardous',
          chemicalGroup: 'Inorganic Salt',
          casNumber: '7647-14-5',
          storageTemperature: 'Room Temp'
        },
        {
          id: 'inv-002',
          itemName: 'Glucose',
          category: 'MEDIA',
          subCategory: 'Sugar',
          unitOfMeasure: 'g',
          packageSize: 250,
          modules: ['MEDIA_PREP', 'CULTURE'],
          preferredSupplier: 'Life Technologies',
          minLevel: 50,
          maxLevel: 500,
          shelfLife: 1095,
          storageConditions: '4°C',
          costPrice: 45.00,
          barcode: 'GLC-250g-002',
          status: 'ACTIVE',
          createdAt: '2025-01-01',
          images: [],
          barcodeFormat: 'CODE128',
          alternativeBarcodes: [],
          tags: ['sugar', 'energy'],
          updatedAt: '2025-01-01',
          createdBy: 'admin',
          lastModifiedBy: 'admin',
          // Chemical properties
          molecularWeight: 180.16,
          osmolarity: 1.0, // Glucose doesn't dissociate
          concentration: 0,
          unitType: 'g/L',
          hazardClass: 'non-hazardous',
          chemicalGroup: 'Carbohydrate',
          casNumber: '50-99-7',
          storageTemperature: '4°C'
        },
        {
          id: 'inv-003',
          itemName: 'Calcium Chloride',
          category: 'REAGENT',
          subCategory: 'Salt',
          unitOfMeasure: 'g',
          packageSize: 100,
          modules: ['MEDIA_PREP', 'LAB'],
          preferredSupplier: 'Merck',
          minLevel: 20,
          maxLevel: 200,
          shelfLife: 1460,
          storageConditions: 'Room Temperature',
          costPrice: 35.75,
          barcode: 'CaCl2-100g-003',
          status: 'ACTIVE',
          createdAt: '2025-01-01',
          images: [],
          barcodeFormat: 'CODE128',
          alternativeBarcodes: [],
          tags: ['calcium', 'electrolyte'],
          updatedAt: '2025-01-01',
          createdBy: 'admin',
          lastModifiedBy: 'admin',
          // Chemical properties
          molecularWeight: 110.98,
          osmolarity: 3.0, // CaCl2 dissociates into 3 ions
          concentration: 0,
          unitType: 'g/L',
          hazardClass: 'irritant',
          chemicalGroup: 'Inorganic Salt',
          casNumber: '10043-52-4',
          storageTemperature: 'Room Temp'
        }
      ];

      setAvailableInventory(mockInventory);
    } catch (error) {
      console.error('Error loading inventory:', error);
    }
  };

  const handleFormChange = (field: keyof CreateFormulatedMediaRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-generate formulation code when name changes
    if (field === 'name' && value && !editingMedia) {
      setFormData(prev => ({
        ...prev,
        formulationCode: formulatedMediaUtils.generateFormulationCode(value)
      }));
    }
  };

  const addIngredient = () => {
    const newIngredient: FormulatedMediaIngredient = {
      ingredientId: `ing-${Date.now()}`,
      inventoryItemId: '',
      chemicalName: '',
      amountUsed: 0,
      unit: 'g',
      percentageByWeight: 0,
      osmolarityContribution: 0
    };
    setIngredients(prev => [...prev, newIngredient]);
  };

  const removeIngredient = (ingredientId: string) => {
    setIngredients(prev => prev.filter(ing => ing.ingredientId !== ingredientId));
  };

  const updateIngredient = (ingredientId: string, field: keyof FormulatedMediaIngredient, value: any) => {
    setIngredients(prev => prev.map(ing => 
      ing.ingredientId === ingredientId 
        ? { ...ing, [field]: value }
        : ing
    ));
  };

  const handleInventoryItemSelect = (ingredientId: string, inventoryItemId: string) => {
    const inventoryItem = availableInventory.find(item => item.id === inventoryItemId);
    if (inventoryItem) {
      updateIngredient(ingredientId, 'inventoryItemId', inventoryItemId);
      updateIngredient(ingredientId, 'chemicalName', inventoryItem.itemName);
      updateIngredient(ingredientId, 'molecularWeight', (inventoryItem as any).molecularWeight);
      updateIngredient(ingredientId, 'osmolarityContribution', (inventoryItem as any).osmolarity || 1);
      updateIngredient(ingredientId, 'hazardClass', (inventoryItem as any).hazardClass);
      updateIngredient(ingredientId, 'storageTemperature', (inventoryItem as any).storageTemperature);
    }
  };

  const recalculateFormulation = async () => {
    if (ingredients.length === 0) {
      setCalculations(null);
      setEstimatedCost(0);
      return;
    }

    try {
      const calc = OsmolarityCalculationService.calculateTotalOsmolarity(ingredients, formData.totalVolume);
      setCalculations(calc);
      
      // Update percentage by weight for each ingredient
      const totalWeight = ingredients.reduce((sum, ing) => sum + ing.amountUsed, 0);
      setIngredients(prev => prev.map(ing => ({
        ...ing,
        percentageByWeight: totalWeight > 0 ? (ing.amountUsed / totalWeight) * 100 : 0
      })));

      // Calculate estimated cost
      const consumedItems = ingredients
        .filter(ing => ing.inventoryItemId) // Only include items with valid inventory references
        .map(ing => ({
          itemId: ing.inventoryItemId,
          quantityConsumed: ing.amountUsed,
          unitOfMeasure: ing.unit,
          consumptionType: 'PREPARATION' as const
        }));

      if (consumedItems.length > 0) {
        const cost = await inventoryConsumptionService.calculateEstimatedCost(consumedItems);
        setEstimatedCost(cost);
      } else {
        setEstimatedCost(0);
      }
    } catch (error) {
      console.error('Error calculating formulation:', error);
    }
  };

  const validateFormulation = (): boolean => {
    const validation = formulatedMediaUtils.validateFormulation(formData);
    setValidationErrors(validation.errors);
    return validation.isValid;
  };

  const handleSave = async () => {
    if (!validateFormulation()) {
      return;
    }

    setLoading(true);
    try {
      // First validate inventory availability
      const consumedItems = ingredients.map(ing => ({
        itemId: ing.inventoryItemId,
        quantityConsumed: ing.amountUsed,
        unitOfMeasure: ing.unit,
        consumptionType: 'PREPARATION' as const
      }));

      const validationResult = await inventoryConsumptionService.validateStockAvailability({
        procedureId: formData.formulationCode,
        procedureType: 'Media Preparation Batch',
        module: 'MEDIA_PREPARATION',
        performedBy: 'Current User',
        consumedItems,
        batchId: formData.formulationCode,
        notes: `Prepared ${formData.totalVolume}mL of ${formData.name}`
      });

      if (!validationResult.isValid) {
        setValidationErrors([
          ...validationErrors,
          ...validationResult.insufficientItems.map(item => 
            `Insufficient stock for ${item.itemName}: need ${item.requestedQuantity}${item.unitOfMeasure}, have ${item.availableQuantity}${item.unitOfMeasure}`
          )
        ]);
        return;
      }

      // Show warnings if any
      if (validationResult.warnings.length > 0) {
        const warnings = validationResult.warnings.map(warning => warning.message).join('\n');
        const proceed = confirm(`Warnings detected:\n${warnings}\n\nDo you want to proceed?`);
        if (!proceed) return;
      }

      // Process media creation
      const dataToSave = {
        ...formData,
        linkedIngredients: ingredients.map(ing => ({
          inventoryItemId: ing.inventoryItemId,
          amountUsed: ing.amountUsed,
          unit: ing.unit
        }))
      };

      const response = await formulatedMediaApi.createFormulatedMedia(dataToSave);
      if (response.success) {
        // Process inventory consumption
        const consumptionRecord = await inventoryConsumptionService.processMediaPreparationConsumption({
          batchId: response.data.formulationCode,
          formulaId: response.data.mediaId,
          ingredients: ingredients.map(ing => ({
            itemId: ing.inventoryItemId,
            quantityUsed: ing.amountUsed,
            unit: ing.unit
          })),
          preparedBy: 'Current User',
          batchSize: 1,
          targetVolume: formData.totalVolume
        });

        console.log('Inventory consumption processed:', consumptionRecord);
        console.log('Total cost of media preparation:', `$${consumptionRecord.totalCost.toFixed(2)}`);

        // Show success message with cost information
        alert(`Media prepared successfully!\nTotal ingredient cost: $${consumptionRecord.totalCost.toFixed(2)}\nConsumption ID: ${consumptionRecord.consumptionId}`);

        onSave?.(response.data);
      }
    } catch (error) {
      console.error('Error saving formulated media:', error);
      if (error instanceof Error) {
        setValidationErrors([...validationErrors, error.message]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      formulationCode: '',
      linkedIngredients: [],
      totalVolume: 1000,
      notes: '',
      sourceFormulaId: '',
      storageLocation: ''
    });
    setIngredients([]);
    setCalculations(null);
    setEstimatedCost(0);
    setValidationErrors([]);
  };

  const getStatusIcon = (status?: FormulatedMediaStatus) => {
    switch (status) {
      case 'QC_Passed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'QC_Failed':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'QC_Pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <FlaskConical className="h-4 w-4 text-blue-500" />;
    }
  };

  const getHazardColor = (hazardClass?: string) => {
    switch (hazardClass) {
      case 'non-hazardous':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'irritant':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'toxic':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'corrosive':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'flammable':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'biohazard':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <FlaskConical className="h-6 w-6 mr-2 text-blue-600" />
            {editingMedia ? 'Edit Formulated Media' : 'Create Formulated Media'}
          </h2>
          <p className="text-gray-600 mt-1">
            Design custom media formulations with automated osmolarity calculations
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Inventory Integration
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Auto Calculation
          </Badge>
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Validation Errors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1">
              {validationErrors.map((error, index) => (
                <li key={index} className="text-red-700 text-sm">{error}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Basic Information & Ingredients */}
        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Define the basic properties of the formulated media
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Media Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    placeholder="e.g., Custom IVF Medium"
                  />
                </div>
                <div>
                  <Label htmlFor="formulationCode">Formulation Code</Label>
                  <Input
                    id="formulationCode"
                    value={formData.formulationCode}
                    onChange={(e) => handleFormChange('formulationCode', e.target.value)}
                    placeholder="Auto-generated"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="totalVolume">Total Volume (mL) *</Label>
                  <Input
                    id="totalVolume"
                    type="number"
                    value={formData.totalVolume}
                    onChange={(e) => handleFormChange('totalVolume', parseInt(e.target.value) || 0)}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="storageLocation">Storage Location</Label>
                  <Select 
                    value={formData.storageLocation} 
                    onValueChange={(value) => handleFormChange('storageLocation', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="refrigerator-a">Refrigerator A (4°C)</SelectItem>
                      <SelectItem value="freezer-b">Freezer B (-20°C)</SelectItem>
                      <SelectItem value="incubator-c">Incubator C (37°C)</SelectItem>
                      <SelectItem value="room-temp">Room Temperature</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  placeholder="Additional notes about this formulation..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Ingredients */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Ingredients</CardTitle>
                  <CardDescription>
                    Select ingredients from inventory with automatic chemical property lookup
                  </CardDescription>
                </div>
                <Button onClick={addIngredient} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Ingredient
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ingredients.map((ingredient, index) => (
                  <div key={ingredient.ingredientId} className="p-4 border rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Ingredient {index + 1}</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeIngredient(ingredient.ingredientId)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <Label>Inventory Item *</Label>
                        <Select 
                          value={ingredient.inventoryItemId} 
                          onValueChange={(value) => handleInventoryItemSelect(ingredient.ingredientId, value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select chemical" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableInventory.map(item => (
                              <SelectItem key={item.id} value={item.id}>
                                <div className="flex items-center space-x-2">
                                  <span>{item.itemName}</span>
                                  <Badge className={getHazardColor((item as any).hazardClass)}>
                                    {(item as any).hazardClass || 'unknown'}
                                  </Badge>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label>Amount</Label>
                          <Input
                            type="number"
                            step="0.001"
                            value={ingredient.amountUsed}
                            onChange={(e) => updateIngredient(ingredient.ingredientId, 'amountUsed', parseFloat(e.target.value) || 0)}
                            min="0"
                          />
                        </div>
                        <div>
                          <Label>Unit</Label>
                          <Select 
                            value={ingredient.unit} 
                            onValueChange={(value) => updateIngredient(ingredient.ingredientId, 'unit', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="g">g</SelectItem>
                              <SelectItem value="mg">mg</SelectItem>
                              <SelectItem value="μg">μg</SelectItem>
                              <SelectItem value="mL">mL</SelectItem>
                              <SelectItem value="μL">μL</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Chemical Properties Display */}
                    {ingredient.inventoryItemId && (
                      <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">MW:</span>
                            <span className="ml-1 font-medium">
                              {ingredient.molecularWeight?.toFixed(2)} g/mol
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Osmol Factor:</span>
                            <span className="ml-1 font-medium">{ingredient.osmolarityContribution}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Weight %:</span>
                            <span className="ml-1 font-medium">{ingredient.percentageByWeight?.toFixed(1)}%</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Storage:</span>
                            <span className="ml-1 font-medium">{ingredient.storageTemperature}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {ingredients.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FlaskConical className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No ingredients added yet</p>
                    <p className="text-sm">Click "Add Ingredient" to start building your formulation</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Calculations & Preview */}
        <div className="space-y-6">
          {/* Real-time Calculations */}
          {calculations && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calculator className="h-5 w-5 mr-2" />
                  Real-time Calculations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Osmolarity */}
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-blue-900">Total Osmolarity</span>
                    <span className="text-2xl font-bold text-blue-700">
                      {calculations.totalOsmolarity.toFixed(1)} mOsm/kg
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-blue-700">
                    Target range: 280-320 mOsm/kg
                  </div>
                </div>

                {/* Cost */}
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-green-900">Estimated Cost</span>
                    <span className="text-2xl font-bold text-green-700">
                      ${estimatedCost.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-green-700">
                    Cost per mL: ${formData.totalVolume > 0 ? (estimatedCost / formData.totalVolume).toFixed(4) : '0.0000'}
                  </div>
                  <div className="mt-1 text-xs text-green-600">
                    Based on current inventory prices
                  </div>
                </div>

                {/* Quality Score */}
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-purple-900">Quality Score</span>
                    <span className="text-2xl font-bold text-purple-700">
                      {calculations.qualityAssessment.overallScore.toFixed(1)}/10
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {calculations.qualityAssessment.factors.map((factor, index) => (
                      <div key={index} className="flex justify-between text-sm text-purple-700">
                        <span>{factor.factor}</span>
                        <span>{factor.score.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Warnings & Recommendations */}
          {calculations && (calculations.compatibilityWarnings.length > 0 || calculations.qualityAssessment.recommendations.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-yellow-500" />
                  Warnings & Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {calculations.compatibilityWarnings.length > 0 && (
                  <div>
                    <h4 className="font-medium text-red-900 mb-2">Compatibility Warnings</h4>
                    <div className="space-y-2">
                      {calculations.compatibilityWarnings.map((warning, index) => (
                        <div key={index} className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                          {warning}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {calculations.qualityAssessment.recommendations.length > 0 && (
                  <div>
                    <h4 className="font-medium text-blue-900 mb-2">Recommendations</h4>
                    <div className="space-y-2">
                      {calculations.qualityAssessment.recommendations.map((rec, index) => (
                        <div key={index} className="p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Preparation Instructions */}
          {calculations && calculations.preparationInstructions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Info className="h-5 w-5 mr-2 text-blue-500" />
                  Preparation Instructions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {calculations.preparationInstructions.map((instruction, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <span className="text-blue-600 font-medium">{index + 1}.</span>
                      <span className="text-sm text-gray-700">{instruction}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-4 pt-6 border-t">
        <Button variant="outline" onClick={handleReset}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset
        </Button>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button onClick={handleSave} disabled={loading || ingredients.length === 0}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Saving...' : (editingMedia ? 'Update Media' : 'Create Media')}
        </Button>
      </div>
    </div>
  );
};

export default FormulatedMediaManager; 