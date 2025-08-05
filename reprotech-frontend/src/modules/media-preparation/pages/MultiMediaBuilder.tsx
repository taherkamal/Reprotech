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
  Layers,
  Plus,
  Minus,
  Calculator,
  Save,
  Eye,
  Download,
  FlaskConical,
  Beaker,
  TestTube,
  Activity,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Settings,
  Copy,
  Trash2,
  ArrowRight,
  GitBranch,
  Package
} from 'lucide-react';

// Interfaces
interface BaseMediaFormula {
  media_id: string;
  media_name: string;
  category: string;
  default_volume: number;
  target_pH: { min: number; max: number };
  target_osmolarity: { min: number; max: number };
  ingredients: MediaIngredient[];
  status: 'Draft' | 'Approved' | 'Deprecated';
  created_by: string;
  created_at: string;
}

interface MediaIngredient {
  ingredient_id: string;
  inventory_item_id: string;
  chemical_name: string;
  amount_value: number;
  amount_unit: string;
  amount_type: 'fixed_per_volume' | 'osmole_based';
  molecular_weight?: number;
  osmolar_contribution?: number;
  hazard_class: 'Safe' | 'Toxic' | 'Irritant' | 'Corrosive' | 'Flammable' | 'Oxidizer';
  is_critical: boolean;
  notes?: string;
  calculated_mass?: number;
  warnings?: string[];
}

interface SubFormula {
  subformula_id: string;
  subformula_name: string;
  subformula_type: 'Supplement' | 'Antibiotic' | 'Enzyme' | 'Buffer' | 'Custom';
  contribution_type: 'percentage' | 'fixed_volume';
  contribution_value: number;
  target_volume: number;
  ingredients: MediaIngredient[];
  selected: boolean;
}

interface MultiMediaFormula {
  multi_media_id: string;
  name: string;
  description?: string;
  base_media: BaseMediaFormula | null;
  sub_formulas: SubFormula[];
  target_volume: number;
  final_pH?: { min: number; max: number };
  final_osmolarity?: { min: number; max: number };
  sterility_level: 'Standard' | 'High' | 'Ultra';
  storage_condition: '+4°C' | '-20°C' | '-80°C' | 'Room Temperature';
  expiry_days: number;
  preparation_notes?: string;
  combined_ingredients: CombinedIngredient[];
  is_composite: boolean;
  variant_of?: string;
  status: 'Draft' | 'Validated' | 'Active';
  created_by: string;
  created_at: string;
}

interface CombinedIngredient {
  ingredient_id: string;
  chemical_name: string;
  final_amount: number;
  final_unit: string;
  source_formulas: string[];
  hazard_class: string;
  is_critical: boolean;
  concentration_per_liter: number;
}

const MultiMediaBuilder: React.FC = () => {
  // State management
  const [multiFormula, setMultiFormula] = useState<MultiMediaFormula>({
    multi_media_id: `MULTI-${Date.now().toString().slice(-6)}`,
    name: '',
    description: '',
    base_media: null,
    sub_formulas: [],
    target_volume: 1000,
    sterility_level: 'Standard',
    storage_condition: '+4°C',
    expiry_days: 30,
    combined_ingredients: [],
    is_composite: true,
    status: 'Draft',
    created_by: 'Current User',
    created_at: new Date().toISOString()
  });

  const [availableBaseMedia, setAvailableBaseMedia] = useState<BaseMediaFormula[]>([]);
  const [availableSubFormulas, setAvailableSubFormulas] = useState<SubFormula[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('base-selection');
  const [showPreview, setShowPreview] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Load available formulas
  useEffect(() => {
    loadAvailableFormulas();
  }, []);

  // Recalculate combined ingredients when formulas change
  useEffect(() => {
    calculateCombinedFormula();
  }, [multiFormula.base_media, multiFormula.sub_formulas, multiFormula.target_volume]);

  const loadAvailableFormulas = async () => {
    setIsLoading(true);
    try {
      // Mock data - in real app, fetch from Media Master API
      const mockBaseMedia: BaseMediaFormula[] = [
        {
          media_id: 'MED-BASE-001',
          media_name: 'SOF (Synthetic Oviductal Fluid)',
          category: 'IVF',
          default_volume: 1000,
          target_pH: { min: 7.2, max: 7.4 },
          target_osmolarity: { min: 290, max: 310 },
          ingredients: [
            {
              ingredient_id: 'ING-001',
              inventory_item_id: 'INV-001',
              chemical_name: 'Sodium Chloride',
              amount_value: 6.2,
              amount_unit: 'g/L',
              amount_type: 'fixed_per_volume',
              molecular_weight: 58.44,
              hazard_class: 'Safe',
              is_critical: true
            },
            {
              ingredient_id: 'ING-002',
              inventory_item_id: 'INV-002',
              chemical_name: 'D-Glucose',
              amount_value: 2.0,
              amount_unit: 'g/L',
              amount_type: 'fixed_per_volume',
              molecular_weight: 180.16,
              hazard_class: 'Safe',
              is_critical: true
            }
          ],
          status: 'Approved',
          created_by: 'Lab Manager',
          created_at: '2025-01-01T10:00:00Z'
        },
        {
          media_id: 'MED-BASE-002',
          media_name: 'Ham\'s F-10 Medium',
          category: 'Culture',
          default_volume: 1000,
          target_pH: { min: 7.0, max: 7.4 },
          target_osmolarity: { min: 280, max: 320 },
          ingredients: [
            {
              ingredient_id: 'ING-003',
              inventory_item_id: 'INV-003',
              chemical_name: 'Sodium Bicarbonate',
              amount_value: 1.2,
              amount_unit: 'g/L',
              amount_type: 'fixed_per_volume',
              molecular_weight: 84.01,
              hazard_class: 'Safe',
              is_critical: true
            }
          ],
          status: 'Approved',
          created_by: 'Senior Technician',
          created_at: '2025-01-02T14:30:00Z'
        }
      ];

      const mockSubFormulas: SubFormula[] = [
        {
          subformula_id: 'SUB-001',
          subformula_name: 'BSA Supplement',
          subformula_type: 'Supplement',
          contribution_type: 'percentage',
          contribution_value: 5,
          target_volume: 50,
          selected: false,
          ingredients: [
            {
              ingredient_id: 'ING-004',
              inventory_item_id: 'INV-004',
              chemical_name: 'BSA (Bovine Serum Albumin)',
              amount_value: 4.0,
              amount_unit: 'g/L',
              amount_type: 'fixed_per_volume',
              molecular_weight: 66500,
              hazard_class: 'Safe',
              is_critical: false
            }
          ]
        },
        {
          subformula_id: 'SUB-002',
          subformula_name: 'Antibiotic Mix',
          subformula_type: 'Antibiotic',
          contribution_type: 'fixed_volume',
          contribution_value: 10,
          target_volume: 10,
          selected: false,
          ingredients: [
            {
              ingredient_id: 'ING-005',
              inventory_item_id: 'INV-005',
              chemical_name: 'Penicillin-Streptomycin',
              amount_value: 100,
              amount_unit: 'units/mL',
              amount_type: 'fixed_per_volume',
              hazard_class: 'Safe',
              is_critical: false
            }
          ]
        }
      ];

      setAvailableBaseMedia(mockBaseMedia);
      setAvailableSubFormulas(mockSubFormulas);
    } catch (error) {
      console.error('Error loading formulas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateCombinedFormula = () => {
    if (!multiFormula.base_media) return;

    const combinedIngredients: CombinedIngredient[] = [];
    const targetVolume = multiFormula.target_volume;

    // Calculate base media contribution
    const basePercentage = 100 - multiFormula.sub_formulas
      .filter(sub => sub.selected && sub.contribution_type === 'percentage')
      .reduce((sum, sub) => sum + sub.contribution_value, 0);

    // Process base media ingredients
    multiFormula.base_media.ingredients.forEach(ingredient => {
      const scalingFactor = (basePercentage / 100) * (targetVolume / multiFormula.base_media!.default_volume);
      const finalAmount = ingredient.amount_value * scalingFactor;

      combinedIngredients.push({
        ingredient_id: ingredient.ingredient_id,
        chemical_name: ingredient.chemical_name,
        final_amount: finalAmount,
        final_unit: ingredient.amount_unit,
        source_formulas: [multiFormula.base_media!.media_name],
        hazard_class: ingredient.hazard_class,
        is_critical: ingredient.is_critical,
        concentration_per_liter: (finalAmount / targetVolume) * 1000
      });
    });

    // Process sub-formula ingredients
    multiFormula.sub_formulas.filter(sub => sub.selected).forEach(subFormula => {
      let scalingFactor = 1;
      
      if (subFormula.contribution_type === 'percentage') {
        scalingFactor = (subFormula.contribution_value / 100) * (targetVolume / subFormula.target_volume);
      } else {
        scalingFactor = subFormula.contribution_value / subFormula.target_volume;
      }

      subFormula.ingredients.forEach(ingredient => {
        const finalAmount = ingredient.amount_value * scalingFactor;
        const existingIndex = combinedIngredients.findIndex(ci => ci.chemical_name === ingredient.chemical_name);

        if (existingIndex >= 0) {
          // Merge with existing ingredient
          combinedIngredients[existingIndex].final_amount += finalAmount;
          combinedIngredients[existingIndex].source_formulas.push(subFormula.subformula_name);
          combinedIngredients[existingIndex].concentration_per_liter = 
            (combinedIngredients[existingIndex].final_amount / targetVolume) * 1000;
        } else {
          // Add new ingredient
          combinedIngredients.push({
            ingredient_id: ingredient.ingredient_id,
            chemical_name: ingredient.chemical_name,
            final_amount: finalAmount,
            final_unit: ingredient.amount_unit,
            source_formulas: [subFormula.subformula_name],
            hazard_class: ingredient.hazard_class,
            is_critical: ingredient.is_critical,
            concentration_per_liter: (finalAmount / targetVolume) * 1000
          });
        }
      });
    });

    setMultiFormula(prev => ({
      ...prev,
      combined_ingredients: combinedIngredients
    }));

    validateFormula(combinedIngredients);
  };

  const validateFormula = (ingredients: CombinedIngredient[]) => {
    const errors: string[] = [];

    // Check total percentage
    const totalPercentage = multiFormula.sub_formulas
      .filter(sub => sub.selected && sub.contribution_type === 'percentage')
      .reduce((sum, sub) => sum + sub.contribution_value, 0);

    if (totalPercentage > 100) {
      errors.push(`Total sub-formula percentage (${totalPercentage}%) exceeds 100%`);
    }

    // Check for critical ingredient conflicts
    const criticalIngredients = ingredients.filter(ing => ing.is_critical);
    if (criticalIngredients.length === 0) {
      errors.push('No critical ingredients detected - formula may be incomplete');
    }

    // Check for hazardous combinations
    const hazardousIngredients = ingredients.filter(ing => 
      ing.hazard_class === 'Toxic' || ing.hazard_class === 'Corrosive'
    );
    if (hazardousIngredients.length > 2) {
      errors.push('Multiple hazardous chemicals detected - review safety protocols');
    }

    setValidationErrors(errors);
  };

  const handleSaveMultiMedia = async () => {
    try {
      // Basic validation
      if (!multiFormula.name) {
        alert('❌ Please provide a formula name before saving.');
        return;
      }

      if (!multiFormula.base_media) {
        alert('❌ Please select a base media formula before saving.');
        return;
      }

      if (validationErrors.length > 0) {
        alert(`❌ Please fix validation errors before saving:\n\n${validationErrors.join('\n')}`);
        return;
      }

      // Enhanced inventory linkage validation for base media
      const baseMediaUnlinkedIngredients = multiFormula.base_media.ingredients.filter(ing => 
        !ing.inventory_item_id || ing.inventory_item_id.trim() === ''
      );
      if (baseMediaUnlinkedIngredients.length > 0) {
        alert(`❌ Cannot save multi-media formula: Base media contains ${baseMediaUnlinkedIngredients.length} ingredient(s) not linked to inventory.\n\nUnlinked base ingredients:\n${baseMediaUnlinkedIngredients.map(ing => `• ${ing.chemical_name}`).join('\n')}\n\nAll ingredients must be linked to inventory items.`);
        return;
      }

      // Enhanced inventory linkage validation for sub-formulas
      for (const subFormula of multiFormula.sub_formulas.filter(sub => sub.selected)) {
        const unlinkedIngredients = subFormula.ingredients.filter(ing => 
          !ing.inventory_item_id || ing.inventory_item_id.trim() === ''
        );
        if (unlinkedIngredients.length > 0) {
          alert(`❌ Cannot save multi-media formula: Sub-formula "${subFormula.subformula_name}" contains ${unlinkedIngredients.length} ingredient(s) not linked to inventory.\n\nUnlinked ingredients:\n${unlinkedIngredients.map(ing => `• ${ing.chemical_name}`).join('\n')}\n\nAll ingredients must be linked to inventory items.`);
          return;
        }
      }

      // Validate all combined ingredients have inventory linkage
      const allUnlinkedIngredients = multiFormula.combined_ingredients.filter(ing => {
        // Check if this ingredient has valid inventory linkage in base media or sub-formulas
        const baseIngredient = multiFormula.base_media?.ingredients.find(baseIng => 
          baseIng.chemical_name === ing.chemical_name
        );
        const subIngredients = multiFormula.sub_formulas
          .filter(sub => sub.selected)
          .flatMap(sub => sub.ingredients)
          .filter(subIng => subIng.chemical_name === ing.chemical_name);

        const hasValidInventoryLink = 
          (baseIngredient && baseIngredient.inventory_item_id && baseIngredient.inventory_item_id.trim() !== '') ||
          subIngredients.some(subIng => subIng.inventory_item_id && subIng.inventory_item_id.trim() !== '');

        return !hasValidInventoryLink;
      });

      if (allUnlinkedIngredients.length > 0) {
        alert(`❌ Cannot save multi-media formula: ${allUnlinkedIngredients.length} combined ingredient(s) lack inventory linkage.\n\nUnlinked combined ingredients:\n${allUnlinkedIngredients.map(ing => `• ${ing.chemical_name}`).join('\n')}\n\nPlease ensure all source formulas have proper inventory links.`);
        return;
      }

      // Save the multi-media formula
      console.log('Saving multi-media formula:', multiFormula);
      
      // Here you would call the API to save the formula
      // await mediaFormulaService.saveMultiMediaFormula(multiFormula);

      alert(`✅ Multi-media formula "${multiFormula.name}" saved successfully!\n\nFormula Details:\n• Base Media: ${multiFormula.base_media.media_name}\n• Sub-Formulas: ${multiFormula.sub_formulas.filter(sub => sub.selected).length}\n• Total Ingredients: ${multiFormula.combined_ingredients.length}\n• Target Volume: ${multiFormula.target_volume} mL\n\nAll ingredients properly linked to inventory.`);

      // Update status to validated
      setMultiFormula(prev => ({ ...prev, status: 'Validated' }));

    } catch (error) {
      console.error('Error saving multi-media formula:', error);
      alert('❌ Error saving multi-media formula. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading multi-media builder...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Layers className="h-8 w-8 mr-3 text-blue-600" />
            Multi-Media Formulation Builder
          </h1>
          <p className="text-gray-600 mt-2">
            Create layered media formulations by combining base media with supplements and additives
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            Step 7: Multi-Layer
          </Badge>
          <Badge variant="outline" className={
            multiFormula.status === 'Active' ? 'bg-green-100 text-green-800 border-green-200' :
            multiFormula.status === 'Validated' ? 'bg-blue-100 text-blue-800 border-blue-200' :
            'bg-gray-100 text-gray-800 border-gray-200'
          }>
            {multiFormula.status}
          </Badge>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'base-selection', label: 'Base Media', icon: FlaskConical },
            { id: 'sub-formulas', label: 'Sub-Formulas', icon: TestTube },
            { id: 'formula-preview', label: 'Formula Preview', icon: Eye },
            { id: 'properties', label: 'Properties', icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <div className="font-medium text-red-800 mb-2">Formula Validation Issues</div>
                <ul className="text-sm text-red-700 space-y-1">
                  {validationErrors.map((error, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{error}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab Content */}
      {activeTab === 'base-selection' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FlaskConical className="h-5 w-5 mr-2" />
              Select Base Media Formula
            </CardTitle>
            <CardDescription>
              Choose an existing approved media formula as the foundation for your multi-media formulation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {multiFormula.base_media ? (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-blue-900">{multiFormula.base_media.media_name}</div>
                    <div className="text-sm text-blue-700">
                      Category: {multiFormula.base_media.category} | 
                      Default Volume: {multiFormula.base_media.default_volume} mL |
                      Ingredients: {multiFormula.base_media.ingredients.length}
                    </div>
                    <div className="text-xs text-blue-600 mt-1">
                      pH: {multiFormula.base_media.target_pH.min}-{multiFormula.base_media.target_pH.max} | 
                      Osmolarity: {multiFormula.base_media.target_osmolarity.min}-{multiFormula.base_media.target_osmolarity.max} mOsm/kg
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setMultiFormula(prev => ({ ...prev, base_media: null }))}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {availableBaseMedia.map(media => (
                  <div 
                    key={media.media_id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
                    onClick={() => setMultiFormula(prev => ({ ...prev, base_media: media }))}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">{media.media_name}</span>
                          <Badge variant="outline" className="bg-green-100 text-green-800">
                            {media.status}
                          </Badge>
                          <Badge variant="outline" className="bg-blue-100 text-blue-800">
                            {media.category}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {media.ingredients.length} ingredients | {media.default_volume} mL default | 
                          Created by {media.created_by}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          pH: {media.target_pH.min}-{media.target_pH.max} | 
                          Osmolarity: {media.target_osmolarity.min}-{media.target_osmolarity.max} mOsm/kg
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'sub-formulas' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <TestTube className="h-5 w-5 mr-2" />
                Sub-Formula Selection
              </div>
              <div className="text-sm text-gray-600">
                Selected: {multiFormula.sub_formulas.filter(sub => sub.selected).length} / {availableSubFormulas.length}
              </div>
            </CardTitle>
            <CardDescription>
              Add supplements, antibiotics, enzymes, and other additives to your base media
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!multiFormula.base_media ? (
              <div className="text-center py-8 text-gray-500">
                <FlaskConical className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">Select Base Media First</p>
                <p className="text-sm">You need to select a base media formula before adding sub-formulas</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Volume Calculation Summary */}
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Target Volume:</span>
                      <div className="font-medium">{multiFormula.target_volume} mL</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Base Media:</span>
                      <div className="font-medium">
                        {100 - multiFormula.sub_formulas
                          .filter(sub => sub.selected && sub.contribution_type === 'percentage')
                          .reduce((sum, sub) => sum + sub.contribution_value, 0)}%
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Sub-Formulas:</span>
                      <div className="font-medium">
                        {multiFormula.sub_formulas
                          .filter(sub => sub.selected && sub.contribution_type === 'percentage')
                          .reduce((sum, sub) => sum + sub.contribution_value, 0)}%
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Fixed Volume:</span>
                      <div className="font-medium">
                        {multiFormula.sub_formulas
                          .filter(sub => sub.selected && sub.contribution_type === 'fixed_volume')
                          .reduce((sum, sub) => sum + sub.contribution_value, 0)} mL
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-Formula Selection */}
                <div className="space-y-3">
                  {availableSubFormulas.map(subFormula => {
                    const isSelected = multiFormula.sub_formulas.some(sub => 
                      sub.subformula_id === subFormula.subformula_id && sub.selected
                    );
                    const selectedSubFormula = multiFormula.sub_formulas.find(sub => 
                      sub.subformula_id === subFormula.subformula_id
                    );

                    return (
                      <div 
                        key={subFormula.subformula_id}
                        className={`p-4 border rounded-lg transition-colors ${
                          isSelected ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              id={`subformula-${subFormula.subformula_id}`}
                              name={`subformula-${subFormula.subformula_id}`}
                              checked={isSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setMultiFormula(prev => ({
                                    ...prev,
                                    sub_formulas: [...prev.sub_formulas, { ...subFormula, selected: true }]
                                  }));
                                } else {
                                  setMultiFormula(prev => ({
                                    ...prev,
                                    sub_formulas: prev.sub_formulas.filter(sub => sub.subformula_id !== subFormula.subformula_id)
                                  }));
                                }
                              }}
                              className="h-4 w-4 text-blue-600 rounded"
                            />
                            <label htmlFor={`subformula-${subFormula.subformula_id}`} className="cursor-pointer">
                              <div className="font-medium text-gray-900">{subFormula.subformula_name}</div>
                              <div className="text-sm text-gray-600">
                                Type: {subFormula.subformula_type} | {subFormula.ingredients.length} ingredients
                              </div>
                            </label>
                          </div>
                          <Badge variant="outline" className={
                            subFormula.subformula_type === 'Supplement' ? 'bg-green-100 text-green-800' :
                            subFormula.subformula_type === 'Antibiotic' ? 'bg-red-100 text-red-800' :
                            subFormula.subformula_type === 'Enzyme' ? 'bg-purple-100 text-purple-800' :
                            subFormula.subformula_type === 'Buffer' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {subFormula.subformula_type}
                          </Badge>
                        </div>

                        {isSelected && selectedSubFormula && (
                          <div className="mt-4 pt-4 border-t border-blue-200">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor={`contribution-type-${subFormula.subformula_id}`}>Contribution Type</Label>
                                <Select 
                                  value={selectedSubFormula.contribution_type}
                                  onValueChange={(value: 'percentage' | 'fixed_volume') => {
                                    setMultiFormula(prev => ({
                                      ...prev,
                                      sub_formulas: prev.sub_formulas.map(sub =>
                                        sub.subformula_id === subFormula.subformula_id
                                          ? { ...sub, contribution_type: value }
                                          : sub
                                      )
                                    }));
                                  }}
                                >
                                  <SelectTrigger id={`contribution-type-${subFormula.subformula_id}`}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                                    <SelectItem value="fixed_volume">Fixed Volume (mL)</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`contribution-value-${subFormula.subformula_id}`}>
                                  {selectedSubFormula.contribution_type === 'percentage' ? 'Percentage' : 'Volume (mL)'}
                                </Label>
                                <Input
                                  id={`contribution-value-${subFormula.subformula_id}`}
                                  type="number"
                                  value={selectedSubFormula.contribution_value}
                                  onChange={(e) => {
                                    const value = parseFloat(e.target.value) || 0;
                                    setMultiFormula(prev => ({
                                      ...prev,
                                      sub_formulas: prev.sub_formulas.map(sub =>
                                        sub.subformula_id === subFormula.subformula_id
                                          ? { ...sub, contribution_value: value }
                                          : sub
                                      )
                                    }));
                                  }}
                                  min="0"
                                  max={selectedSubFormula.contribution_type === 'percentage' ? 100 : 1000}
                                  step={selectedSubFormula.contribution_type === 'percentage' ? 1 : 0.1}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Calculated Amount</Label>
                                <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm">
                                  {selectedSubFormula.contribution_type === 'percentage'
                                    ? `${(selectedSubFormula.contribution_value * multiFormula.target_volume / 100).toFixed(1)} mL`
                                    : `${selectedSubFormula.contribution_value} mL`
                                  }
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'formula-preview' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Eye className="h-5 w-5 mr-2" />
                Combined Formula Preview
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)}>
                <Calculator className="h-4 w-4 mr-2" />
                Recalculate
              </Button>
            </CardTitle>
            <CardDescription>
              Preview of the final combined formula with merged ingredients and concentrations
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!multiFormula.base_media ? (
              <div className="text-center py-8 text-gray-500">
                <FlaskConical className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">No Formula to Preview</p>
                <p className="text-sm">Select a base media and sub-formulas to preview the combined formula</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Formula Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{multiFormula.combined_ingredients.length}</div>
                    <div className="text-sm text-gray-600">Total Ingredients</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{multiFormula.target_volume}</div>
                    <div className="text-sm text-gray-600">Target Volume (mL)</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {multiFormula.sub_formulas.filter(sub => sub.selected).length}
                    </div>
                    <div className="text-sm text-gray-600">Sub-Formulas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {multiFormula.combined_ingredients.filter(ing => ing.is_critical).length}
                    </div>
                    <div className="text-sm text-gray-600">Critical Ingredients</div>
                  </div>
                </div>

                {/* Combined Ingredients Table */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Combined Ingredients</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="text-left p-3">Ingredient</th>
                          <th className="text-left p-3">Final Amount</th>
                          <th className="text-left p-3">Concentration/L</th>
                          <th className="text-left p-3">Source Formula(s)</th>
                          <th className="text-left p-3">Hazard Class</th>
                          <th className="text-left p-3">Critical</th>
                        </tr>
                      </thead>
                      <tbody>
                        {multiFormula.combined_ingredients.map((ingredient, index) => (
                          <tr key={index} className="border-b border-gray-100">
                            <td className="p-3 font-medium text-gray-900">
                              {ingredient.chemical_name}
                            </td>
                            <td className="p-3">
                              <span className="font-medium">{ingredient.final_amount.toFixed(3)}</span>
                              <span className="text-gray-500 ml-1">{ingredient.final_unit}</span>
                            </td>
                            <td className="p-3">
                              <span className="font-medium">{ingredient.concentration_per_liter.toFixed(3)}</span>
                              <span className="text-gray-500 ml-1">{ingredient.final_unit}/L</span>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1">
                                {ingredient.source_formulas.map((source, i) => (
                                  <Badge key={i} variant="outline" className="text-xs">
                                    {source}
                                  </Badge>
                                ))}
                              </div>
                            </td>
                            <td className="p-3">
                              <Badge variant="outline" className={
                                ingredient.hazard_class === 'Safe' ? 'bg-green-100 text-green-800' :
                                ingredient.hazard_class === 'Toxic' ? 'bg-red-100 text-red-800' :
                                ingredient.hazard_class === 'Irritant' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }>
                                {ingredient.hazard_class}
                              </Badge>
                            </td>
                            <td className="p-3">
                              {ingredient.is_critical ? (
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'properties' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Multi-Media Properties
            </CardTitle>
            <CardDescription>
              Configure properties and metadata for the combined formula
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="formula-name">Formula Name *</Label>
                  <Input
                    id="formula-name"
                    value={multiFormula.name}
                    onChange={(e) => setMultiFormula(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., SOF + BSA + Antibiotics"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={multiFormula.description || ''}
                    onChange={(e) => setMultiFormula(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Optional description of the formula purpose and usage"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="target-volume">Target Volume (mL) *</Label>
                  <Input
                    id="target-volume"
                    type="number"
                    value={multiFormula.target_volume}
                    onChange={(e) => setMultiFormula(prev => ({ 
                      ...prev, 
                      target_volume: parseInt(e.target.value) || 1000 
                    }))}
                    min="1"
                    max="10000"
                  />
                </div>
              </div>

              {/* Formula Properties */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Sterility Level</Label>
                  <Select 
                    value={multiFormula.sterility_level}
                    onValueChange={(value: 'Standard' | 'High' | 'Ultra') => 
                      setMultiFormula(prev => ({ ...prev, sterility_level: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Standard">Standard</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Ultra">Ultra</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Storage Condition</Label>
                  <Select 
                    value={multiFormula.storage_condition}
                    onValueChange={(value: '+4°C' | '-20°C' | '-80°C' | 'Room Temperature') => 
                      setMultiFormula(prev => ({ ...prev, storage_condition: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="+4°C">+4°C (Refrigerated)</SelectItem>
                      <SelectItem value="-20°C">-20°C (Frozen)</SelectItem>
                      <SelectItem value="-80°C">-80°C (Ultra-frozen)</SelectItem>
                      <SelectItem value="Room Temperature">Room Temperature</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry-days">Expiry Period (days)</Label>
                  <Input
                    id="expiry-days"
                    type="number"
                    value={multiFormula.expiry_days}
                    onChange={(e) => setMultiFormula(prev => ({ 
                      ...prev, 
                      expiry_days: parseInt(e.target.value) || 30 
                    }))}
                    min="1"
                    max="365"
                  />
                </div>
              </div>
            </div>

            {/* Preparation Notes */}
            <div className="space-y-2">
              <Label htmlFor="prep-notes">Preparation Instructions</Label>
              <Textarea
                id="prep-notes"
                value={multiFormula.preparation_notes || ''}
                onChange={(e) => setMultiFormula(prev => ({ ...prev, preparation_notes: e.target.value }))}
                placeholder="Special instructions for combining the base media with sub-formulas..."
                rows={4}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
              <Button variant="outline">
                <Copy className="h-4 w-4 mr-2" />
                Clone Formula
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Preview
              </Button>
              <Button 
                onClick={handleSaveMultiMedia}
                disabled={!multiFormula.name || !multiFormula.base_media || validationErrors.length > 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Save to Media Master
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MultiMediaBuilder; 