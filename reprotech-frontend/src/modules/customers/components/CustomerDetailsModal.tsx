import React, { useState, useEffect } from 'react';
import { 
  X, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  User, 
  Tag, 
  DollarSign,
  Calendar,
  Users,
  Settings,
  Star,
  CreditCard,
  Globe,
  Clock,
  Shield,
  FileText,
  TrendingUp,
  Activity,
  ChevronRight,
  Edit,
  Trash2,
  Download,
  Eye,
  MessageCircle,
  History,
  BarChart3,
  PieChart,
  Receipt,
  FileCheck,
  Database,
  Plus
} from 'lucide-react';
import { CustomerProfile, InteractionRecord } from '../types/crmTypes';
import { crmApiService } from '../services/crmApiService';
import realApiService from '@/services/realApiService';
import CustomerActivityTimeline from './CustomerActivityTimeline';
import CustomerAuditLog from './CustomerAuditLog';

interface CustomerDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: CustomerProfile | null;
  onEdit: (customer: CustomerProfile) => void;
  onDelete: (customerId: string) => void;
}

type DetailTab = 'overview' | 'contact' | 'interactions' | 'timeline' | 'projects' | 'financial' | 'documents' | 'audit' | 'analytics';

export const CustomerDetailsModal: React.FC<CustomerDetailsModalProps> = ({
  isOpen,
  onClose,
  customer,
  onEdit,
  onDelete
}) => {
  console.log('🔍 DEBUG: CustomerDetailsModal rendered - isOpen:', isOpen, 'customer:', customer);
  
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [interactions, setInteractions] = useState<InteractionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [linkedAnimals, setLinkedAnimals] = useState<any[]>([]);
  const [loadingAnimals, setLoadingAnimals] = useState(false);

  useEffect(() => {
    if (customer && isOpen) {
      console.log('🔍 DEBUG: Customer data passed to modal:', customer);
      console.log('🔍 DEBUG: Customer ID:', customer.id);
      console.log('🔍 DEBUG: Customer customerId:', customer.customerId);
      fetchCustomerInteractions();
      fetchLinkedAnimals();
    }
  }, [customer, isOpen]);

  const fetchCustomerInteractions = async () => {
    if (!customer) return;
    
    setLoading(true);
    try {
      // TODO: Implement when CRM interactions backend is ready
      // const response = await crmApiService.getCustomerInteractions(customer.id);
      // if (response.success) {
      //   setInteractions(response.data);
      // }
      
      // Use empty array for now since backend doesn't have interactions endpoint
      setInteractions([]);
    } catch (error) {
      console.error('Error fetching interactions:', error);
      setInteractions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLinkedAnimals = async () => {
    if (!customer) return;
    
    console.log('🔍 DEBUG: fetchLinkedAnimals called for customer:', customer.id);
    setLoadingAnimals(true);
    try {
      // Test API call first
      console.log('🔍 DEBUG: Testing animals API...');
      const animalsResponse = await realApiService.getAnimals({});
      console.log('🔍 DEBUG: Animals API response:', animalsResponse);
      
      const allAnimals = animalsResponse.items || animalsResponse.data?.animals || [];
      console.log('🔍 DEBUG: All animals array:', allAnimals);
      
      console.log('🔍 DEBUG: Customer ID:', customer.id);
      console.log('🔍 DEBUG: Customer ID type:', typeof customer.id);
      
      if (allAnimals.length > 0) {
        console.log('🔍 DEBUG: First animal:', allAnimals[0]);
        console.log('🔍 DEBUG: First animal customerId:', allAnimals[0]?.customerId);
        console.log('🔍 DEBUG: First animal customerId type:', typeof allAnimals[0]?.customerId);
        console.log('🔍 DEBUG: First animal customer_id:', allAnimals[0]?.customer_id);
        console.log('🔍 DEBUG: First animal customer_id type:', typeof allAnimals[0]?.customer_id);
      }
      
      // Filter animals that belong to this customer
      // animal.customerId references customer.id (database ID)
      const customerAnimals = allAnimals.filter(animal => {
        // The animal.customerId field references the customer's database ID (customer.id)
        const matches = animal.customerId === customer.id || 
                       animal.customer_id === customer.id ||
                       // Also check if the animal has a customer object with matching ID
                       (animal.customer && (animal.customer.id === customer.id || animal.customer.customerId === customer.id));
        
        console.log(`🔍 DEBUG: Animal ${animal.name} - animal.customerId: ${animal.customerId}, customer.id: ${customer.id}, customer.customerId: ${customer.customerId}, matches: ${matches}`);
        return matches;
      });
      
      console.log('🔍 DEBUG: Filtered animals:', customerAnimals);
      setLinkedAnimals(customerAnimals);
    } catch (error) {
      console.error('🔍 DEBUG: Error fetching linked animals:', error);
      setLinkedAnimals([]);
    } finally {
      setLoadingAnimals(false);
    }
  };

  const handleDelete = () => {
    if (customer && confirm(`Are you sure you want to delete ${customer.legalBusinessName}?`)) {
      onDelete(customer.id);
      onClose();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-yellow-100 text-yellow-800';
      case 'SUSPENDED': return 'bg-red-100 text-red-800';
      case 'PROSPECT': return 'bg-blue-100 text-blue-800';
      case 'FORMER': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'INDIVIDUAL': return 'bg-blue-100 text-blue-800';
      case 'CORPORATE': return 'bg-purple-100 text-purple-800';
      case 'GOVERNMENTAL': return 'bg-green-100 text-green-800';
      case 'RESEARCH_INSTITUTION': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Building },
    { id: 'contact', name: 'Contact & Address', icon: Phone },
    { id: 'interactions', name: 'Interactions', icon: MessageCircle },
    { id: 'timeline', name: 'Activity Timeline', icon: History },
    { id: 'projects', name: 'Projects & Animals', icon: Activity },
    { id: 'financial', name: 'Financial', icon: DollarSign },
    { id: 'documents', name: 'Documents', icon: FileText },
    { id: 'audit', name: 'Audit Log', icon: Database },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 }
  ];

  if (!isOpen || !customer) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Building className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {customer.legalBusinessName || 'Unknown Customer'}
              </h2>
              <p className="text-gray-600">
                {customer.customerId || 'No ID'} • {customer.primaryContactPerson || 'No contact person'}
              </p>
              <div className="flex items-center space-x-3 mt-2">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(customer.status)}`}>
                  {customer.status}
                </span>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(customer.category)}`}>
                  {customer.category}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit(customer)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-full"
              title="Edit Customer"
            >
              <Edit className="h-5 w-5" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-red-600 hover:bg-red-50 rounded-full"
              title="Delete Customer"
            >
              <Trash2 className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as DetailTab)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <IconComponent className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    <span className="text-sm text-blue-600">Lifetime Value</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-900">
                    {formatCurrency(customer.customerLifetimeValue || 0)}
                  </p>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-green-600" />
                    <span className="text-sm text-green-600">Animals</span>
                  </div>
                  <p className="text-2xl font-bold text-green-900">
                    {linkedAnimals.length}
                  </p>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-purple-600" />
                    <span className="text-sm text-purple-600">Risk Score</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-900">
                    {customer.riskAssessmentScore || 0}/10
                  </p>
                </div>

                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5 text-orange-600" />
                    <span className="text-sm text-orange-600">Credit Rating</span>
                  </div>
                  <p className="text-2xl font-bold text-orange-900">
                    {customer.creditRating || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Basic Information */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Legal Business Name</label>
                    <p className="mt-1 text-sm text-gray-900">{customer.legalBusinessName}</p>
                  </div>
                  {customer.tradingName && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Trading Name</label>
                      <p className="mt-1 text-sm text-gray-900">{customer.tradingName}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Primary Contact</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {customer.primaryContactPerson} - {customer.primaryContactRole}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Account Manager</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {customer.accountManager?.name || 'Not assigned'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Created</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {customer.createdAt ? formatDate(customer.createdAt) : 'Unknown'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Last Updated</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {customer.updatedAt ? formatDate(customer.updatedAt) : 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {customer.tags && customer.tags.length > 0 && (
                <div className="bg-white border rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {customer.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                      >
                        <Tag className="h-3 w-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Specializations */}
              {customer.specializations && customer.specializations.length > 0 && (
                <div className="bg-white border rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Specializations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {customer.specializations.map((spec, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{spec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Contact & Address Tab */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              {/* Contact Methods */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Methods</h3>
                <div className="space-y-4">
                  {customer.contactMethods && customer.contactMethods.length > 0 ? customer.contactMethods.map((contact, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          {contact.type === 'EMAIL' && <Mail className="h-5 w-5 text-blue-600" />}
                          {contact.type === 'PHONE' && <Phone className="h-5 w-5 text-green-600" />}
                          {contact.type === 'MOBILE' && <Phone className="h-5 w-5 text-purple-600" />}
                          {contact.type === 'FAX' && <Phone className="h-5 w-5 text-orange-600" />}
                          {contact.type === 'WHATSAPP' && <MessageCircle className="h-5 w-5 text-green-600" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{contact.value}</p>
                          <p className="text-xs text-gray-500">{contact.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {contact.isPrimary && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                            Primary
                          </span>
                        )}
                        {contact.isActive && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8">
                      <Phone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No contact methods available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Addresses */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Addresses</h3>
                <div className="space-y-4">
                  {customer.addresses && customer.addresses.length > 0 ? customer.addresses.map((address, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-5 w-5 text-purple-600" />
                          <span className="text-sm font-medium text-gray-900">{address.type}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {address.isPrimary && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                              Primary
                            </span>
                          )}
                          {address.isActive && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                              Active
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-700">
                        <p>{address.street}</p>
                        <p>{address.city}, {address.state} {address.postalCode}</p>
                        <p>{address.country}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8">
                      <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No addresses available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Interactions Tab */}
          {activeTab === 'interactions' && (
            <div className="space-y-6">
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Interactions</h3>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : interactions.length > 0 ? (
                  <div className="space-y-4">
                    {interactions.map((interaction, index) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <MessageCircle className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{interaction.subject}</p>
                              <p className="text-xs text-gray-500">
                                {interaction.type} • {interaction.staffMember?.name || 'Unknown staff'}
                              </p>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(interaction.date)}
                          </div>
                        </div>
                        <p className="text-sm text-gray-700">{interaction.summary}</p>
                        {interaction.outcome && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Outcome:</span> {interaction.outcome}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No interactions recorded yet</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Activity Timeline Tab */}
          {activeTab === 'timeline' && customer && (
            <CustomerActivityTimeline customerId={customer.customerId || customer.id} />
          )}

          {/* Projects & Animals Tab */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {/* Linked Animals */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Linked Animals</h3>
                {loadingAnimals ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                    <span className="ml-2 text-gray-600">Loading animals...</span>
                  </div>
                ) : linkedAnimals && linkedAnimals.length > 0 ? (
                  <div className="space-y-3">
                    {linkedAnimals.map((animal, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Activity className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{animal.name}</p>
                            <p className="text-xs text-gray-500">
                              {animal.species || 'Unknown Species'} • {animal.animalId || 'No ID'} • {animal.breed || 'Unknown Breed'}
                            </p>
                            <p className="text-xs text-gray-400">
                              Status: {animal.status} • Internal #: {animal.internalNumber || 'Not assigned'}
                            </p>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          Created {formatDate(animal.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No animals linked yet</p>
                    <p className="text-xs text-gray-400 mt-1">Animals will appear here when assigned to this customer</p>
                  </div>
                )}
              </div>

              {/* Breeding Programs */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Breeding Programs</h3>
                {customer.breedingProgramAssociations && customer.breedingProgramAssociations.length > 0 ? (
                  <div className="space-y-3">
                    {customer.breedingProgramAssociations.map((program, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Users className="h-5 w-5 text-purple-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{program.programName}</p>
                            <p className="text-xs text-gray-500">Role: {program.role}</p>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {program.status}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No breeding programs yet</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Financial Tab */}
          {activeTab === 'financial' && (
            <div className="space-y-6">
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-blue-600" />
                      <span className="text-sm text-blue-600">Lifetime Value</span>
                    </div>
                    <p className="text-xl font-bold text-blue-900">
                      {formatCurrency(customer.customerLifetimeValue)}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <CreditCard className="h-5 w-5 text-green-600" />
                      <span className="text-sm text-green-600">Credit Rating</span>
                    </div>
                    <p className="text-xl font-bold text-green-900">
                      {customer.creditRating}
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                      <span className="text-sm text-purple-600">Risk Score</span>
                    </div>
                    <p className="text-xl font-bold text-purple-900">
                      {customer.riskAssessmentScore}/10
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment History */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Payment History</h3>
                {customer.paymentHistory && customer.paymentHistory.length > 0 ? (
                  <div className="space-y-3">
                    {customer.paymentHistory.map((payment, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Receipt className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {formatCurrency(payment.amount)}
                            </p>
                            <p className="text-xs text-gray-500">{payment.description}</p>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDate(payment.date)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No payment history available</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="bg-white border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Documents</h3>
                  <button className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <Plus className="h-4 w-4" />
                    <span>Upload Document</span>
                  </button>
                </div>
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No documents uploaded yet</p>
                  <p className="text-sm text-gray-400">Upload contracts, communications, and other files</p>
                </div>
              </div>
            </div>
          )}

          {/* Audit Log Tab */}
          {activeTab === 'audit' && customer && (
            <CustomerAuditLog customerId={customer.customerId || customer.id} />
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Analytics</h3>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Analytics dashboard coming soon</p>
                  <p className="text-sm text-gray-400">Track customer engagement, financial performance, and more</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}; 
