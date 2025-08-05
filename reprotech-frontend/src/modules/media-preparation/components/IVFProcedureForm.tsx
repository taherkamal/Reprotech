import React, { useState, useCallback } from 'react';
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
  TestTube,
  Save,
  Calendar,
  User,
  Microscope,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import MediaSelectorComponent from './MediaSelectorComponent';

interface IVFProcedureData {
  procedure_id: string;
  patient_id: string;
  technician: string;
  procedure_date: string;
  oocyte_count: number;
  sperm_concentration: number;
  incubation_conditions: {
    temperature: number;
    co2_percentage: number;
    humidity: number;
  };
  media_usage?: {
    batch_id: string;
    volume_used: number;
    used_by: string;
  };
  notes?: string;
  status: 'Planned' | 'In Progress' | 'Completed' | 'Failed';
}

const IVFProcedureForm: React.FC = () => {
  const [procedureData, setProcedureData] = useState<IVFProcedureData>({
    procedure_id: `IVF-${Date.now().toString().slice(-6)}`,
    patient_id: '',
    technician: 'Current User',
    procedure_date: new Date().toISOString().slice(0, 16),
    oocyte_count: 0,
    sperm_concentration: 0,
    incubation_conditions: {
      temperature: 37.0,
      co2_percentage: 6.0,
      humidity: 95.0
    },
    status: 'Planned'
  });

  const [mediaSelected, setMediaSelected] = useState(false);
  const [selectedMediaInfo, setSelectedMediaInfo] = useState<{
    batchId: string | null;
    availableVolume: number;
  }>({
    batchId: null,
    availableVolume: 0
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setProcedureData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleIncubationChange = (field: keyof IVFProcedureData['incubation_conditions'], value: number) => {
    setProcedureData(prev => ({
      ...prev,
      incubation_conditions: {
        ...prev.incubation_conditions,
        [field]: value
      }
    }));
  };

  const handleMediaUsageLogged = useCallback((usage: any) => {
    setProcedureData(prev => ({
      ...prev,
      media_usage: {
        batch_id: usage.media_batch_id,
        volume_used: usage.volume_used,
        used_by: usage.used_by
      }
    }));
    setMediaSelected(true);
  }, []);

  const handleMediaSelectionChange = useCallback((batchId: string | null, availableVolume: number) => {
    setSelectedMediaInfo({ batchId, availableVolume });
  }, []);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Validate required fields
      if (!procedureData.patient_id || !procedureData.technician || procedureData.oocyte_count <= 0) {
        alert('Please fill in all required fields');
        return;
      }

      if (!mediaSelected) {
        alert('Please select and log media usage before submitting');
        return;
      }

      // TODO: Submit to API
      console.log('Submitting IVF procedure:', procedureData);
      
      setProcedureData(prev => ({ ...prev, status: 'Completed' }));
      alert('IVF procedure recorded successfully!');

    } catch (error) {
      console.error('Error submitting procedure:', error);
      alert('Error submitting procedure. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return (
      procedureData.patient_id &&
      procedureData.technician &&
      procedureData.oocyte_count > 0 &&
      mediaSelected
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <TestTube className="h-8 w-8 mr-3 text-blue-600" />
            IVF Procedure Form
          </h1>
          <p className="text-gray-600 mt-2">Record IVF procedure with media tracking</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className={
            procedureData.status === 'Completed' ? 'bg-green-100 text-green-800 border-green-200' :
            procedureData.status === 'In Progress' ? 'bg-blue-100 text-blue-800 border-blue-200' :
            procedureData.status === 'Failed' ? 'bg-red-100 text-red-800 border-red-200' :
            'bg-gray-100 text-gray-800 border-gray-200'
          }>
            {procedureData.status}
          </Badge>
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            Example Integration
          </Badge>
        </div>
      </div>

      {/* Procedure Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="h-5 w-5 mr-2" />
            Procedure Information
          </CardTitle>
          <CardDescription>
            Basic procedure details and parameters
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="procedure-id">Procedure ID</Label>
              <Input
                id="procedure-id"
                value={procedureData.procedure_id}
                disabled
                className="bg-gray-50 font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient-id">Patient ID *</Label>
              <Input
                id="patient-id"
                value={procedureData.patient_id}
                onChange={(e) => handleInputChange('patient_id', e.target.value)}
                placeholder="PAT-12345"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="technician">Technician *</Label>
              <Select 
                value={procedureData.technician} 
                onValueChange={(value) => handleInputChange('technician', value)}
              >
                <SelectTrigger id="technician">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Current User">Current User</SelectItem>
                  <SelectItem value="Dr. Smith">Dr. Smith</SelectItem>
                  <SelectItem value="Dr. Johnson">Dr. Johnson</SelectItem>
                  <SelectItem value="Lab Tech 1">Lab Tech 1</SelectItem>
                  <SelectItem value="Lab Tech 2">Lab Tech 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="procedure-date">Procedure Date & Time</Label>
              <Input
                id="procedure-date"
                type="datetime-local"
                value={procedureData.procedure_date}
                onChange={(e) => handleInputChange('procedure_date', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="oocyte-count">Oocyte Count *</Label>
              <Input
                id="oocyte-count"
                type="number"
                value={procedureData.oocyte_count}
                onChange={(e) => handleInputChange('oocyte_count', parseInt(e.target.value) || 0)}
                min="0"
                max="50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sperm-concentration">Sperm Concentration (million/mL)</Label>
              <Input
                id="sperm-concentration"
                type="number"
                step="0.1"
                value={procedureData.sperm_concentration}
                onChange={(e) => handleInputChange('sperm_concentration', parseFloat(e.target.value) || 0)}
                min="0"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Incubation Conditions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Microscope className="h-5 w-5 mr-2" />
            Incubation Conditions
          </CardTitle>
          <CardDescription>
            Environmental parameters for embryo culture
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="temperature">Temperature (°C)</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                value={procedureData.incubation_conditions.temperature}
                onChange={(e) => handleIncubationChange('temperature', parseFloat(e.target.value) || 37.0)}
                min="35"
                max="40"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="co2">CO₂ Percentage (%)</Label>
              <Input
                id="co2"
                type="number"
                step="0.1"
                value={procedureData.incubation_conditions.co2_percentage}
                onChange={(e) => handleIncubationChange('co2_percentage', parseFloat(e.target.value) || 6.0)}
                min="5"
                max="10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="humidity">Humidity (%)</Label>
              <Input
                id="humidity"
                type="number"
                step="0.1"
                value={procedureData.incubation_conditions.humidity}
                onChange={(e) => handleIncubationChange('humidity', parseFloat(e.target.value) || 95.0)}
                min="90"
                max="100"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Media Selection Component */}
      <MediaSelectorComponent
        procedure_id={procedureData.procedure_id}
        procedure_type="IVF"
        onMediaUsageLogged={handleMediaUsageLogged}
        onMediaSelectionChange={handleMediaSelectionChange}
        required={true}
      />

      {/* Media Usage Status */}
      {mediaSelected && procedureData.media_usage && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span className="font-medium text-green-800">Media Usage Recorded</span>
            </div>
            <div className="mt-2 text-sm text-green-700">
              Batch: {procedureData.media_usage.batch_id} | 
              Volume: {procedureData.media_usage.volume_used} mL | 
              Used by: {procedureData.media_usage.used_by}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Procedure Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Procedure Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={procedureData.notes || ''}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Record any observations, complications, or additional details..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Validation Messages */}
      {!isFormValid() && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <span className="font-medium text-yellow-800">Form Incomplete</span>
            </div>
            <div className="mt-2 text-sm text-yellow-700">
              Please complete all required fields and log media usage before submitting.
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button variant="outline">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!isFormValid() || isSubmitting}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Save className="h-4 w-4 mr-2" />
          {isSubmitting ? 'Submitting...' : 'Complete Procedure'}
        </Button>
      </div>
    </div>
  );
};

export default IVFProcedureForm; 