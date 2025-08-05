import React, { useState, useEffect } from 'react';
import { X, Save, FileText, User, Users, Mail, Calendar, Eye, CheckCircle, AlertCircle, Shield, Send } from 'lucide-react';
import { CustomerSelector, EmployeeSelector } from '@/shared/components/selectors';
import useEntityAutoFill from '../../../hooks/useEntityAutoFill';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  city?: string;
}

interface Employee {
  id: string;
  name: string;
  employeeNumber: string;
  position: string;
  department: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  avatar?: string;
  specializations?: string[];
}

interface LetterFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (letter: any) => void;
  letter?: any;
  mode: 'add' | 'edit';
}

export const LetterForm: React.FC<LetterFormProps> = ({
  isOpen,
  onClose,
  onSave,
  letter,
  mode
}) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedCreatedBy, setSelectedCreatedBy] = useState<Employee | null>(null);
  const [selectedApprovedBy, setSelectedApprovedBy] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    letterType: 'General',
    content: '',
    urgency: 'Normal',
    deliveryMethod: 'Email',
    requestedDeliveryDate: '',
    ccRecipients: [] as string[],
    bccRecipients: [] as string[],
    attachments: [] as string[],
    status: 'Draft',
    approvalRequired: false,
    language: 'English',
    letterhead: 'Standard',
    signature: 'Digital',
    notes: '',
    tags: [] as string[]
  });

  // Auto-fill hooks
  const customerAutoFill = useEntityAutoFill('Customer', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });

  const employeeAutoFill = useEntityAutoFill('Employee', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });
  const [newCcRecipient, setNewCcRecipient] = useState('');
  const [newBccRecipient, setNewBccRecipient] = useState('');
  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (letter && mode === 'edit') {
      setFormData({
        title: letter.title || '',
        letterType: letter.letterType || 'General',
        content: letter.content || '',
        urgency: letter.urgency || 'Normal',
        deliveryMethod: letter.deliveryMethod || 'Email',
        requestedDeliveryDate: letter.requestedDeliveryDate || '',
        ccRecipients: letter.ccRecipients || [],
        bccRecipients: letter.bccRecipients || [],
        attachments: letter.attachments || [],
        status: letter.status || 'Draft',
        approvalRequired: letter.approvalRequired || false,
        language: letter.language || 'English',
        letterhead: letter.letterhead || 'Standard',
        signature: letter.signature || 'Digital',
        notes: letter.notes || '',
        tags: letter.tags || []
      });
      setSelectedCustomer(letter.customer || null);
      setSelectedCreatedBy(letter.createdBy || null);
      setSelectedApprovedBy(letter.approvedBy || null);
    }
  }, [letter, mode]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when field is updated
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const addCcRecipient = () => {
    if (newCcRecipient.trim() && !formData.ccRecipients.includes(newCcRecipient.trim())) {
      setFormData(prev => ({
        ...prev,
        ccRecipients: [...prev.ccRecipients, newCcRecipient.trim()]
      }));
      setNewCcRecipient('');
    }
  };

  const removeCcRecipient = (recipient: string) => {
    setFormData(prev => ({
      ...prev,
      ccRecipients: prev.ccRecipients.filter(r => r !== recipient)
    }));
  };

  const addBccRecipient = () => {
    if (newBccRecipient.trim() && !formData.bccRecipients.includes(newBccRecipient.trim())) {
      setFormData(prev => ({
        ...prev,
        bccRecipients: [...prev.bccRecipients, newBccRecipient.trim()]
      }));
      setNewBccRecipient('');
    }
  };

  const removeBccRecipient = (recipient: string) => {
    setFormData(prev => ({
      ...prev,
      bccRecipients: prev.bccRecipients.filter(r => r !== recipient)
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedCustomer) {
      newErrors.customer = 'Target customer is required';
    }

    if (!selectedCreatedBy) {
      newErrors.createdBy = 'Created by employee is required';
    }

    if (formData.approvalRequired && !selectedApprovedBy) {
      newErrors.approvedBy = 'Approved by employee is required when approval is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Letter title is required';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Letter content is required';
    }

    if (!formData.requestedDeliveryDate) {
      newErrors.requestedDeliveryDate = 'Requested delivery date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const letterData = {
        id: letter?.id || `LTR-${Date.now()}`,
        letterNumber: letter?.letterNumber || `LTR-${Date.now()}`,
        ...formData,
        customer: selectedCustomer,
        createdBy: selectedCreatedBy,
        approvedBy: selectedApprovedBy,
        createdAt: letter?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastModifiedBy: 'current-user',
        deliveryStatus: 'Pending'
      };

      // Mock API call - in real implementation would use actual API
      setTimeout(() => {
        onSave(letterData);
        onClose();
        setLoading(false);
        // Reset form
        setFormData({
          title: '',
          letterType: 'General',
          content: '',
          urgency: 'Normal',
          deliveryMethod: 'Email',
          requestedDeliveryDate: '',
          ccRecipients: [],
          bccRecipients: [],
          attachments: [],
          status: 'Draft',
          approvalRequired: false,
          language: 'English',
          letterhead: 'Standard',
          signature: 'Digital',
          notes: '',
          tags: []
        });
        setSelectedCustomer(null);
        setSelectedCreatedBy(null);
        setSelectedApprovedBy(null);
      }, 1000);

    } catch (error) {
      console.error('Error saving letter:', error);
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High': return 'text-red-600 bg-red-50';
      case 'Normal': return 'text-blue-600 bg-blue-50';
      case 'Low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Sent': return 'text-green-600 bg-green-50';
      case 'Approved': return 'text-blue-600 bg-blue-50';
      case 'Draft': return 'text-yellow-600 bg-yellow-50';
      case 'Rejected': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {mode === 'add' ? 'Create Letter' : 'Edit Letter'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Customer and Staff Assignment */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span>Recipients & Assignment</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <CustomerSelector
                onSelect={(customer) => {
                  setSelectedCustomer(customer);
                  if (customer) {
                    customerAutoFill.autoFillFields(customer, formData);
                  }
                }}
                defaultValue={selectedCustomer}
                label="Target Customer"
                required
                placeholder="Select customer to send letter to..."
                error={errors.customer}
              />

              <EmployeeSelector
                onSelect={(employee) => {
                  setSelectedCreatedBy(employee);
                  if (employee) {
                    employeeAutoFill.autoFillFields(employee, formData);
                  }
                }}
                defaultValue={selectedCreatedBy}
                label="Created By"
                required
                placeholder="Select letter author..."
                error={errors.createdBy}
              />

              <EmployeeSelector
                onSelect={(employee) => {
                  setSelectedApprovedBy(employee);
                  if (employee) {
                    employeeAutoFill.autoFillFields(employee, formData);
                  }
                }}
                defaultValue={selectedApprovedBy}
                label="Approved By"
                required={formData.approvalRequired}
                placeholder="Select approver..."
                disabled={!formData.approvalRequired}
                error={errors.approvedBy}
              />
            </div>
          </div>

          {/* Letter Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <FileText className="h-5 w-5 text-green-600" />
              <span>Letter Details</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Letter Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter letter title"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Letter Type
                </label>
                <select
                  value={formData.letterType}
                  onChange={(e) => handleInputChange('letterType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="General">General</option>
                  <option value="Service Agreement">Service Agreement</option>
                  <option value="Invoice">Invoice</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Reminder">Reminder</option>
                  <option value="Complaint Response">Complaint Response</option>
                  <option value="Technical Report">Technical Report</option>
                  <option value="Certification">Certification</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Letter Content *
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter letter content"
                />
                {errors.content && (
                  <p className="text-red-500 text-sm mt-1">{errors.content}</p>
                )}
              </div>
            </div>
          </div>

          {/* Delivery Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Send className="h-5 w-5 text-purple-600" />
              <span>Delivery Settings</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Method
                </label>
                <select
                  value={formData.deliveryMethod}
                  onChange={(e) => handleInputChange('deliveryMethod', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Email">Email</option>
                  <option value="Post">Post</option>
                  <option value="Hand Delivery">Hand Delivery</option>
                  <option value="Fax">Fax</option>
                  <option value="Courier">Courier</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Requested Delivery Date *
                </label>
                <input
                  type="date"
                  value={formData.requestedDeliveryDate}
                  onChange={(e) => handleInputChange('requestedDeliveryDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.requestedDeliveryDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.requestedDeliveryDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Language
                </label>
                <select
                  value={formData.language}
                  onChange={(e) => handleInputChange('language', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="English">English</option>
                  <option value="Arabic">Arabic</option>
                  <option value="Bilingual">Bilingual</option>
                </select>
              </div>
            </div>
          </div>

          {/* CC/BCC Recipients */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Mail className="h-5 w-5 text-indigo-600" />
              <span>Additional Recipients</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CC Recipients
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.ccRecipients.map((recipient, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {recipient}
                      <button
                        type="button"
                        onClick={() => removeCcRecipient(recipient)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="email"
                    value={newCcRecipient}
                    onChange={(e) => setNewCcRecipient(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCcRecipient())}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter email address"
                  />
                  <button
                    type="button"
                    onClick={addCcRecipient}
                    className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  BCC Recipients
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.bccRecipients.map((recipient, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-800 text-sm rounded-full"
                    >
                      {recipient}
                      <button
                        type="button"
                        onClick={() => removeBccRecipient(recipient)}
                        className="ml-1 text-gray-600 hover:text-gray-800"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="email"
                    value={newBccRecipient}
                    onChange={(e) => setNewBccRecipient(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBccRecipient())}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter email address"
                  />
                  <button
                    type="button"
                    onClick={addBccRecipient}
                    className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Settings and Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Shield className="h-5 w-5 text-orange-600" />
              <span>Settings & Status</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Urgency
                </label>
                <select
                  value={formData.urgency}
                  onChange={(e) => handleInputChange('urgency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="High">High</option>
                  <option value="Normal">Normal</option>
                  <option value="Low">Low</option>
                </select>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getUrgencyColor(formData.urgency)}`}>
                    {formData.urgency} Priority
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Draft">Draft</option>
                  <option value="Approved">Approved</option>
                  <option value="Sent">Sent</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(formData.status)}`}>
                    {formData.status}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Letterhead
                </label>
                <select
                  value={formData.letterhead}
                  onChange={(e) => handleInputChange('letterhead', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Standard">Standard</option>
                  <option value="Official">Official</option>
                  <option value="Executive">Executive</option>
                  <option value="None">None</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Signature
                </label>
                <select
                  value={formData.signature}
                  onChange={(e) => handleInputChange('signature', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Digital">Digital</option>
                  <option value="Manual">Manual</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="approvalRequired"
                checked={formData.approvalRequired}
                onChange={(e) => handleInputChange('approvalRequired', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="approvalRequired" className="text-sm font-medium text-gray-700">
                Approval Required
              </label>
            </div>
          </div>

          {/* Tags and Notes */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Tags & Notes</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-sm rounded-full"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 text-purple-600 hover:text-purple-800"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter tag"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Internal Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Internal notes (not visible to customer)"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                // Preview functionality
                console.log('Preview letter');
              }}
              className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-300 rounded-md hover:bg-blue-100 flex items-center space-x-2"
            >
              <Eye className="h-4 w-4" />
              <span>Preview</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{mode === 'add' ? 'Create Letter' : 'Update Letter'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LetterForm; 