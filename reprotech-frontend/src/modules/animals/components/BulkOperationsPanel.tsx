import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/Badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Users, Trash2, Edit3, ArrowRightLeft, AlertTriangle, CheckCircle } from 'lucide-react';
import realApiService from '@/services/realApiService';

interface Animal {
  id: string;
  name: string;
  species: string;
  breed?: string;
  sex: string;
  role: string;
  status: string;
  customer: {
    id: string;
    name: string;
    customerId: string;
  };
}

interface Customer {
  id: string;
  name: string;
  customerId: string;
}

interface BulkOperationsPanelProps {
  selectedAnimals: Animal[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const BulkOperationsPanel: React.FC<BulkOperationsPanelProps> = ({
  selectedAnimals,
  isOpen,
  onClose,
  onSuccess,
  onError
}) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'delete' | 'transfer'>('edit');
  const [isLoading, setIsLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  // Bulk Edit State
  const [editData, setEditData] = useState({
    status: '',
    species: '',
    breed: '',
    branch: '',
    role: ''
  });

  // Transfer State
  const [transferData, setTransferData] = useState({
    customerId: '',
    transferReason: ''
  });

  // Delete Confirmation State
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  // Load customers when component mounts
  useEffect(() => {
    if (isOpen) {
      loadCustomers();
    }
  }, [isOpen]);

  const loadCustomers = async () => {
    try {
      setLoadingCustomers(true);
      const response = await realApiService.getCustomers();
      setCustomers(response.data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
      onError('Failed to load customers');
    } finally {
      setLoadingCustomers(false);
    }
  };

  const handleBulkEdit = async () => {
    try {
      setIsLoading(true);
      
      // Filter out empty values
      const updateData = Object.fromEntries(
        Object.entries(editData).filter(([_, value]) => value !== '')
      );

      if (Object.keys(updateData).length === 0) {
        onError('Please select at least one field to update');
        return;
      }

      const animalIds = selectedAnimals.map(animal => animal.id);
      const result = await realApiService.bulkUpdateAnimals(animalIds, updateData);

      onSuccess(`Successfully updated ${result.updatedCount} animals`);
      onClose();
    } catch (error: any) {
      console.error('Bulk edit error:', error);
      onError(error.message || 'Failed to update animals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    try {
      if (deleteConfirmation !== 'DELETE') {
        onError('Please type "DELETE" to confirm');
        return;
      }

      setIsLoading(true);
      const animalIds = selectedAnimals.map(animal => animal.id);
      const result = await realApiService.bulkDeleteAnimals(animalIds);

      onSuccess(`Successfully deleted ${result.deletedCount} animals`);
      onClose();
    } catch (error: any) {
      console.error('Bulk delete error:', error);
      onError(error.message || 'Failed to delete animals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomerTransfer = async () => {
    try {
      if (!transferData.customerId) {
        onError('Please select a customer');
        return;
      }

      setIsLoading(true);
      const animalIds = selectedAnimals.map(animal => animal.id);
      const result = await realApiService.bulkAssignCustomer(
        animalIds, 
        transferData.customerId, 
        transferData.transferReason
      );

      onSuccess(`Successfully transferred ${result.transferredCount} animals to ${result.newCustomer.name}`);
      onClose();
    } catch (error: any) {
      console.error('Customer transfer error:', error);
      onError(error.message || 'Failed to transfer animals');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditData({ status: '', species: '', breed: '', branch: '', role: '' });
    setTransferData({ customerId: '', transferReason: '' });
    setDeleteConfirmation('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="h-5 w-5" />
            Bulk Operations - {selectedAnimals.length} Animals Selected
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Selected Animals Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium mb-2">Selected Animals:</h3>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {selectedAnimals.map(animal => (
                <Badge key={animal.id} variant="outline" className="text-xs">
                  {animal.name} ({animal.species})
                </Badge>
              ))}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-4 border-b">
            <button
              className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'edit'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('edit')}
            >
              <Edit3 className="h-4 w-4 inline mr-1" />
              Bulk Edit
            </button>
            <button
              className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'transfer'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('transfer')}
            >
              <ArrowRightLeft className="h-4 w-4 inline mr-1" />
              Transfer Owner
            </button>
            <button
              className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'delete'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('delete')}
            >
              <Trash2 className="h-4 w-4 inline mr-1" />
              Bulk Delete
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'edit' && (
            <div className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Only fill in the fields you want to update. Empty fields will be ignored.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select value={editData.status} onValueChange={(value) => setEditData({...editData, status: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Change</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                      <SelectItem value="QUARANTINED">Quarantined</SelectItem>
                      <SelectItem value="SOLD">Sold</SelectItem>
                      <SelectItem value="TRANSFERRED">Transferred</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Role</label>
                  <Select value={editData.role} onValueChange={(value) => setEditData({...editData, role: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Change</SelectItem>
                      <SelectItem value="DONOR">Donor</SelectItem>
                      <SelectItem value="RECIPIENT">Recipient</SelectItem>
                      <SelectItem value="SIRE">Sire</SelectItem>
                      <SelectItem value="CALF">Calf</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Species</label>
                  <Select value={editData.species} onValueChange={(value) => setEditData({...editData, species: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select species (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Change</SelectItem>
                      <SelectItem value="BOVINE">Bovine (Cattle)</SelectItem>
                      <SelectItem value="CAMEL">Camel</SelectItem>
                      <SelectItem value="EQUINE">Equine (Horse)</SelectItem>
                      <SelectItem value="OVINE">Ovine (Sheep)</SelectItem>
                      <SelectItem value="CAPRINE">Caprine (Goat)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Branch</label>
                  <Input
                    placeholder="Branch (optional)"
                    value={editData.branch}
                    onChange={(e) => setEditData({...editData, branch: e.target.value})}
                  />
                </div>

                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-medium">Breed</label>
                  <Input
                    placeholder="Breed (optional)"
                    value={editData.breed}
                    onChange={(e) => setEditData({...editData, breed: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button onClick={handleBulkEdit} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Edit3 className="mr-2 h-4 w-4" />
                      Update {selectedAnimals.length} Animals
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'transfer' && (
            <div className="space-y-4">
              <Alert>
                <Users className="h-4 w-4" />
                <AlertDescription>
                  Transfer ownership of selected animals to a different customer. This action updates customer assignments and can be tracked for audit purposes.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">New Customer *</label>
                  {loadingCustomers ? (
                    <div className="flex items-center p-2 text-sm text-gray-500">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading customers...
                    </div>
                  ) : (
                    <Select value={transferData.customerId} onValueChange={(value) => setTransferData({...transferData, customerId: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select new customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map(customer => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name} ({customer.customerId})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Transfer Reason</label>
                  <Textarea
                    placeholder="Reason for transfer (optional)"
                    value={transferData.transferReason}
                    onChange={(e) => setTransferData({...transferData, transferReason: e.target.value})}
                    rows={3}
                  />
                </div>

                {/* Current vs New Customer Summary */}
                {transferData.customerId && (
                  <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                    <h4 className="font-medium text-blue-900">Transfer Summary:</h4>
                    <div className="text-sm text-blue-800">
                      Moving {selectedAnimals.length} animals to:{' '}
                      <strong>{customers.find(c => c.id === transferData.customerId)?.name}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button onClick={handleCustomerTransfer} disabled={isLoading || !transferData.customerId}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Transferring...
                    </>
                  ) : (
                    <>
                      <ArrowRightLeft className="mr-2 h-4 w-4" />
                      Transfer {selectedAnimals.length} Animals
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'delete' && (
            <div className="space-y-4">
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <strong>Warning:</strong> This action cannot be undone. All selected animals and their data will be permanently deleted.
                </AlertDescription>
              </Alert>

              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-medium text-red-900 mb-2">Animals to be deleted:</h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {selectedAnimals.map(animal => (
                    <div key={animal.id} className="text-sm text-red-800">
                      • {animal.name} ({animal.species}) - Owner: {animal.customer.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-red-700">
                  Type "DELETE" to confirm deletion of {selectedAnimals.length} animals:
                </label>
                <Input
                  placeholder="Type DELETE to confirm"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  className="border-red-300 focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleBulkDelete} 
                  disabled={isLoading || deleteConfirmation !== 'DELETE'}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete {selectedAnimals.length} Animals
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BulkOperationsPanel; 
