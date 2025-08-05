import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle, 
  Circle, 
  Clock, 
  User, 
  Calendar, 
  AlertTriangle,
  FileText,
  Edit,
  Save,
  Trash2,
  Plus
} from 'lucide-react';
import { Candidate, OnboardingChecklistItem, OnboardingCategory } from '../types/recruitmentTypes';
import recruitmentService from '../services/recruitmentService';

interface OnboardingChecklistProps {
  isOpen: boolean;
  candidateId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const OnboardingChecklist: React.FC<OnboardingChecklistProps> = ({ 
  isOpen, 
  candidateId, 
  onClose, 
  onSuccess 
}) => {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [checklistItems, setChecklistItems] = useState<OnboardingChecklistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [itemNotes, setItemNotes] = useState<{ [key: string]: string }>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    title: '',
    description: '',
    category: 'Documentation' as OnboardingCategory,
    required: true,
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    dueDate: ''
  });

  const categories: OnboardingCategory[] = [
    'Documentation',
    'System Access',
    'Orientation',
    'Safety',
    'Medical',
    'Equipment',
    'Training'
  ];

  const priorityColors = {
    'Low': 'bg-green-100 text-green-800',
    'Medium': 'bg-yellow-100 text-yellow-800',
    'High': 'bg-red-100 text-red-800'
  };

  const categoryIcons = {
    'Documentation': <FileText className="h-5 w-5" />,
    'System Access': <User className="h-5 w-5" />,
    'Orientation': <Calendar className="h-5 w-5" />,
    'Safety': <AlertTriangle className="h-5 w-5" />,
    'Medical': <Plus className="h-5 w-5" />,
    'Equipment': <Circle className="h-5 w-5" />,
    'Training': <Clock className="h-5 w-5" />
  };

  useEffect(() => {
    if (isOpen && candidateId) {
      loadOnboardingData();
    }
  }, [isOpen, candidateId]);

  const loadOnboardingData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [candidateData, checklistData] = await Promise.all([
        recruitmentService.getCandidateById(candidateId!),
        recruitmentService.getOnboardingChecklist(candidateId!)
      ]);
      
      if (candidateData) {
        setCandidate(candidateData);
      }
      
      setChecklistItems(checklistData);
      
      // Initialize notes state
      const notes: { [key: string]: string } = {};
      checklistData.forEach(item => {
        if (item.notes) {
          notes[item.id] = item.notes;
        }
      });
      setItemNotes(notes);
    } catch (err) {
      setError('Failed to load onboarding data');
      console.error('Error loading onboarding data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleItemToggle = async (itemId: string) => {
    try {
      const item = checklistItems.find(i => i.id === itemId);
      if (!item) return;

      const newCompleted = !item.completed;
      const notes = itemNotes[itemId] || '';

      await recruitmentService.updateOnboardingItem(candidateId!, itemId, newCompleted, notes);
      
      // Update local state
      setChecklistItems(prev => 
        prev.map(item => 
          item.id === itemId 
            ? { 
                ...item, 
                completed: newCompleted,
                completedAt: newCompleted ? new Date().toISOString() : undefined,
                completedBy: newCompleted ? 'HR Team' : undefined,
                notes: notes
              }
            : item
        )
      );
      
      onSuccess();
    } catch (error) {
      console.error('Error updating onboarding item:', error);
    }
  };

  const handleNotesChange = (itemId: string, notes: string) => {
    setItemNotes(prev => ({
      ...prev,
      [itemId]: notes
    }));
  };

  const handleSaveNotes = async (itemId: string) => {
    try {
      const item = checklistItems.find(i => i.id === itemId);
      if (!item) return;

      const notes = itemNotes[itemId] || '';
      
      await recruitmentService.updateOnboardingItem(candidateId!, itemId, item.completed, notes);
      
      // Update local state
      setChecklistItems(prev => 
        prev.map(item => 
          item.id === itemId 
            ? { ...item, notes: notes }
            : item
        )
      );
      
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const handleAddNewItem = () => {
    // In a real implementation, this would call the API to add a new item
    const newItem: OnboardingChecklistItem = {
      id: Date.now().toString(),
      title: newItemForm.title,
      description: newItemForm.description,
      category: newItemForm.category,
      required: newItemForm.required,
      completed: false,
      priority: newItemForm.priority,
      dueDate: newItemForm.dueDate
    };

    setChecklistItems(prev => [...prev, newItem]);
    setNewItemForm({
      title: '',
      description: '',
      category: 'Documentation',
      required: true,
      priority: 'Medium',
      dueDate: ''
    });
    setShowAddForm(false);
  };

  const handleDeleteItem = (itemId: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      setChecklistItems(prev => prev.filter(item => item.id !== itemId));
    }
  };

  const getProgress = () => {
    const completed = checklistItems.filter(item => item.completed).length;
    const total = checklistItems.length;
    return total > 0 ? (completed / total) * 100 : 0;
  };

  const getItemsByCategory = () => {
    const itemsByCategory: { [key: string]: OnboardingChecklistItem[] } = {};
    
    categories.forEach(category => {
      itemsByCategory[category] = checklistItems.filter(item => item.category === category);
    });
    
    return itemsByCategory;
  };

  const getStatusColor = (item: OnboardingChecklistItem) => {
    if (item.completed) return 'text-green-600';
    if (item.required && item.priority === 'High') return 'text-red-600';
    return 'text-gray-600';
  };

  const handleClose = () => {
    setEditingItem(null);
    setShowAddForm(false);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Onboarding Checklist</h2>
            {candidate && (
              <p className="text-sm text-gray-500 mt-1">
                {candidate.name} - {candidate.position}
              </p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Overview */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Progress Overview</h3>
              <p className="text-sm text-gray-500">
                {checklistItems.filter(item => item.completed).length} of {checklistItems.length} items completed
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">{Math.round(getProgress())}%</div>
              <div className="text-sm text-gray-500">Complete</div>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-6 bg-red-50 border-b border-red-200">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Checklist Items */}
        {!loading && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-gray-900">Checklist Items</h3>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </button>
            </div>

            {/* Add New Item Form */}
            {showAddForm && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Add New Checklist Item</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={newItemForm.title}
                      onChange={(e) => setNewItemForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter item title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={newItemForm.category}
                      onChange={(e) => setNewItemForm(prev => ({ ...prev, category: e.target.value as OnboardingCategory }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                      value={newItemForm.priority}
                      onChange={(e) => setNewItemForm(prev => ({ ...prev, priority: e.target.value as 'Low' | 'Medium' | 'High' }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                    <input
                      type="text"
                      value={newItemForm.dueDate}
                      onChange={(e) => setNewItemForm(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Day 1, Week 1"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newItemForm.description}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter item description"
                  />
                </div>
                <div className="mt-4 flex items-center">
                  <input
                    type="checkbox"
                    checked={newItemForm.required}
                    onChange={(e) => setNewItemForm(prev => ({ ...prev, required: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">Required Item</label>
                </div>
                <div className="mt-4 flex justify-end space-x-2">
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddNewItem}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Item
                  </button>
                </div>
              </div>
            )}

            {/* Items by Category */}
            {Object.entries(getItemsByCategory()).map(([category, items]) => (
              items.length > 0 && (
                <div key={category} className="mb-8">
                  <div className="flex items-center mb-4">
                    <div className="text-gray-600 mr-2">
                      {categoryIcons[category as OnboardingCategory]}
                    </div>
                    <h4 className="text-md font-medium text-gray-900">{category}</h4>
                    <div className="ml-auto text-sm text-gray-500">
                      {items.filter(item => item.completed).length} of {items.length} complete
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {items.map(item => (
                      <div
                        key={item.id}
                        className={`border rounded-lg p-4 transition-all ${
                          item.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            <button
                              onClick={() => handleItemToggle(item.id)}
                              className={`mt-1 transition-colors ${getStatusColor(item)}`}
                            >
                              {item.completed ? (
                                <CheckCircle className="h-5 w-5" />
                              ) : (
                                <Circle className="h-5 w-5" />
                              )}
                            </button>
                            
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h5 className={`font-medium ${
                                  item.completed ? 'text-green-800 line-through' : 'text-gray-900'
                                }`}>
                                  {item.title}
                                </h5>
                                
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${priorityColors[item.priority]}`}>
                                  {item.priority}
                                </span>
                                
                                {item.required && (
                                  <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                                    Required
                                  </span>
                                )}
                              </div>
                              
                              <p className={`text-sm mt-1 ${
                                item.completed ? 'text-green-600' : 'text-gray-600'
                              }`}>
                                {item.description}
                              </p>
                              
                              {item.dueDate && (
                                <div className="flex items-center text-sm text-gray-500 mt-2">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  Due: {item.dueDate}
                                </div>
                              )}
                              
                              {item.completed && item.completedAt && (
                                <div className="flex items-center text-sm text-green-600 mt-2">
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Completed on {new Date(item.completedAt).toLocaleDateString()}
                                  {item.completedBy && ` by ${item.completedBy}`}
                                </div>
                              )}
                              
                              {/* Notes Section */}
                              <div className="mt-3">
                                {editingItem === item.id ? (
                                  <div className="space-y-2">
                                    <textarea
                                      value={itemNotes[item.id] || ''}
                                      onChange={(e) => handleNotesChange(item.id, e.target.value)}
                                      rows={3}
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      placeholder="Add notes..."
                                    />
                                    <div className="flex space-x-2">
                                      <button
                                        onClick={() => handleSaveNotes(item.id)}
                                        className="flex items-center px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                                      >
                                        <Save className="h-3 w-3 mr-1" />
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingItem(null)}
                                        className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    {item.notes && (
                                      <div className="bg-gray-50 rounded p-2 text-sm text-gray-700 mb-2">
                                        <strong>Notes:</strong> {item.notes}
                                      </div>
                                    )}
                                    <button
                                      onClick={() => setEditingItem(item.id)}
                                      className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                                    >
                                      <Edit className="h-3 w-3 mr-1" />
                                      {item.notes ? 'Edit Notes' : 'Add Notes'}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ))}
            
            {checklistItems.length === 0 && (
              <div className="text-center py-8">
                <div className="text-gray-500">No checklist items available</div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingChecklist; 