import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Edit, 
  Phone, 
  Mail, 
  MapPin,
  DollarSign,
  Calendar,
  Trash2,
  Eye,
  Building,
  Star,
  TrendingUp,
  BarChart3,
  Zap,
  FileText,
  Shield,
  PieChart,
  Receipt,
  Send,
  Clock,
  Upload,
  UserPlus
} from 'lucide-react';
import { customerApiService, Customer, CustomerSearchParams, CustomerStats } from '../services/customerApiService';
import { RBACService, ROLES } from '../services/rbacService';
import type { Customer as SharedCustomer, CustomerStatus, CustomerCategory, CustomerType } from '@/shared/types/core/customer';
import { CustomerProfile } from '../types/crmTypes';
import { CustomerForm, CustomerDetailsModal, DocumentCenter, CustomerPortal, CustomerSelector, CustomerAnalytics, FinancialReference, FollowUpForm, LetterForm, CustomerAnimalSummary, CustomerAnimalStats, AnimalOwnershipTransfer, BulkAnimalTransfer } from '../components';
import CustomerAnimalList from '../components/CustomerAnimalList';
import AnimalOwnershipHistoryModal from '../components/AnimalOwnershipHistoryModal';
import BulkUploadModal from '../components/BulkUploadModal';
import { useNotifications } from '@/components/notifications/NotificationProvider';

// Remove local Customer interface
// Use shared type for all state and props

const CustomersPage: React.FC = () => {
  const { showSuccess, showError, showWarning } = useNotifications();
  
  const [customers, setCustomers] = useState<SharedCustomer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<SharedCustomer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [tagsFilter, setTagsFilter] = useState<string[]>([]);
  const [selectedCustomers, setSelectedCustomers] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [stats, setStats] = useState<CustomerStats | null>(null);

  // CRM Tab management
  type CRMTab = 'customers' | 'documents' | 'portal' | 'analytics' | 'finance-reference' | 'communication-tools' | 'animal-tools';
  const [activeTab, setActiveTab] = useState<CRMTab>('customers');

  // Customer Stats interface
  interface CustomerStats {
    total: number;
    thisMonth: number;
    categories: Record<string, number>;
    statuses: Record<string, number>;
    regions: Record<string, number>;
    riskLevels: Record<string, number>;
    totalCustomers: number;
    activeCustomers: number;
    premiumCustomers: number;
    totalRevenue: number;
    averageAnimalsPerCustomer: number;
    newCustomersThisMonth: number;
  }

// RBAC permissions
const permissions = RBACService.getUserPermissions();
const currentUser = RBACService.getCurrentUser();

// Modal states
const [showCustomerForm, setShowCustomerForm] = useState(false);
const [showCustomerDetails, setShowCustomerDetails] = useState(false);
const [selectedCustomer, setSelectedCustomer] = useState<SharedCustomer | null>(null);
const [formMode, setFormMode] = useState<'add' | 'edit'>('add');

// Customer selection for portal and document management
const [selectedCustomerForPortal, setSelectedCustomerForPortal] = useState<SharedCustomer | null>(null);
const [selectedCustomerForDocuments, setSelectedCustomerForDocuments] = useState<SharedCustomer | null>(null);

// Bulk upload modal
const [showBulkUpload, setShowBulkUpload] = useState(false);  // Follow-up and letter modals
  const [showFollowUpForm, setShowFollowUpForm] = useState(false);
  const [showLetterForm, setShowLetterForm] = useState(false);
  const [selectedFollowUp, setSelectedFollowUp] = useState<any>(null);
  const [followUpFormMode, setFollowUpFormMode] = useState<'add' | 'edit'>('add');

  // Animal transfer modal
  const [showAnimalTransfer, setShowAnimalTransfer] = useState(false);

// Load data on component mount
useEffect(() => {
  fetchCustomers();
}, []);

// Filter customers when search or filters change
useEffect(() => {
  filterCustomers();
}, [searchTerm, categoryFilter, statusFilter, regionFilter, riskFilter, tagsFilter, customers]);

// Calculate stats when customers change
useEffect(() => {
  calculateStats();
}, [customers]);

// Extract available tags from customers
useEffect(() => {
  const tags = new Set<string>();
  customers.forEach(customer => {
    if (customer.tags) {
      customer.tags.forEach(tag => tags.add(tag));
    }
  });
  setAvailableTags(Array.from(tags));
}, [customers]);

const mapFarmType = (frontendType: string | undefined): string => {
  if (!frontendType) return 'DAIRY';
  
  const typeMap: { [key: string]: string } = {
    'dairy': 'DAIRY',
    'beef': 'BEEF',
    'mixed': 'MIXED',
    'sheep': 'SHEEP',
    'goat': 'GOAT',
    'camel': 'CAMEL',
    'horse': 'HORSE',
    'poultry': 'POULTRY',
    'research': 'RESEARCH',
    'breeding': 'BREEDING',
    'commercial': 'COMMERCIAL',
    'government': 'GOVERNMENT',
    'veterinary': 'VETERINARY',
    'laboratory': 'LABORATORY',
    'export': 'EXPORT',
    'import': 'IMPORT'
  };
  
  return typeMap[frontendType.toLowerCase()] || 'DAIRY';
};

const fetchCustomers = async () => {
  try {
    setLoading(true);
    console.log('[CUSTOMER PAGE] Fetching customers...');
    
    // Clear any cached error states
    localStorage.removeItem('customer_fetch_error');
    sessionStorage.removeItem('customer_fetch_error');
    
    const response = await customerApiService.getCustomers({ limit: 1000 });
    console.log('[CUSTOMER PAGE] API Response:', response);
    
    // Response is now a paginated response with data array
    const backendCustomers = response.data || [];
    console.log('[CUSTOMER PAGE] Backend customers count:', backendCustomers.length);
    console.log('[CUSTOMER PAGE] Backend customers:', backendCustomers);
    
    // Convert backend customers to the expected Customer interface
    const convertedCustomers: SharedCustomer[] = backendCustomers.map((customer: any) => ({
      ...customer,
      // Map/convert fields as needed to match SharedCustomer
      status: (customer.status as CustomerStatus) || 'Active',
      category: (customer.category as CustomerCategory) || 'Commercial Farm',
      type: (customer.type as CustomerType) || 'Standard',
      legalBusinessName: customer.legal_business_name,
      displayName: customer.trading_name || customer.legal_business_name,
      primaryContactPerson: customer.primary_contact_person,
      primaryContactRole: customer.primary_contact_role || 'Owner',
      contactMethods: customer.contactMethods || [],
      addresses: customer.addresses || [],
      registrationNumbers: customer.registrationNumbers || [],
      accountManager: customer.accountManager || {
        id: 'default',
        name: 'Default Manager',
        role: 'Account Manager',
        email: 'manager@reprotech.com',
        phone: '+966-50-000-0000',
        department: 'Sales',
        isPrimary: true
      },
      secondaryContacts: customer.secondaryContacts || [],
      escalationHierarchy: customer.escalationHierarchy || [],
      preferredCommunicationMethods: customer.preferredCommunicationMethods || [],
      languagePreferences: customer.languagePreferences || ['English'],
      customerLifetimeValue: customer.customerLifetimeValue || 0,
      riskAssessmentScore: customer.riskAssessmentScore || 5,
      creditInfo: customer.creditInfo || {
        creditLimit: 10000,
        currentBalance: 0,
        availableCredit: 10000,
        creditRating: 'NR',
        paymentTerms: 'Net 30',
        lastCreditCheck: new Date().toISOString()
      },
      paymentHistory: customer.paymentHistory || [],
      regulatoryComplianceStatus: customer.regulatoryComplianceStatus || {
        veterinaryLicense: { isValid: true, expiryDate: '2025-12-31', licenseNumber: 'VL-001' },
        importPermits: { isValid: true, expiryDate: '2025-12-31', permitNumber: 'IP-001' },
        taxCompliance: { isValid: true, lastFiled: '2024-12-31', taxNumber: customer.taxId || '' }
      },
      preferredServiceTypes: customer.preferredServiceTypes || [],
      specializations: customer.specializations || [],
      linkedAnimals: customer.linkedAnimals || [],
      breedingProgramAssociations: customer.breedingProgramAssociations || [],
      genomicProjectParticipation: customer.genomicProjectParticipation || [],
      currentAnimalInventory: customer._count?.animals || 0,
      historicalAnimalCount: customer._count?.animals || 0,
      animalsCount: customer._count?.animals || 0,
      interactionHistory: customer.interactionHistory || [],
      projectAssociations: customer.projectAssociations || [],
      taxInfo: customer.taxInfo || {
        taxNumber: customer.taxId || '',
        taxExempt: false,
        taxRate: 15,
        taxRegion: customer.country || 'Saudi Arabia'
      },
      billingInfo: customer.billingInfo || {
        preferredPaymentMethod: 'Bank Transfer',
        billingCycle: 'Monthly',
        invoiceDeliveryMethod: 'Email'
      },
      isActive: customer.status === 'ACTIVE' || customer.status === 'Active',
      createdAt: customer.createdAt || new Date().toISOString(),
      updatedAt: customer.updatedAt || new Date().toISOString(),
      createdBy: customer.createdBy || 'system',
      lastModifiedBy: customer.lastModifiedBy || 'system',
      notes: customer.notes || '',
      region: customer.city || 'Unknown',
      totalRevenue: customer.totalRevenue || 0,
      financialInfo: customer.financialInfo || { totalRevenue: 0 },
      lastContactDate: customer.lastContactDate || new Date().toISOString(),
      serviceHistory: customer.serviceHistory || { lastOrderDate: new Date().toISOString() },
      riskScore: customer.riskScore || 5,
      creditRating: customer.creditRating || 'NR',
      joinDate: customer.joinDate || new Date().toISOString(),
    }));
    
    console.log('[CUSTOMER PAGE] Converted customers count:', convertedCustomers.length);
    console.log('[CUSTOMER PAGE] Converted customers:', convertedCustomers);
    setCustomers(convertedCustomers);
    
  } catch (error) {
    console.error('[CUSTOMER PAGE] Error fetching customers:', error);
    showError('Failed to fetch customers. Please try again.');
    
    // Store error state for debugging
    localStorage.setItem('customer_fetch_error', JSON.stringify({
      timestamp: new Date().toISOString(),
      error: error.message || 'Unknown error'
    }));
    
    // Retry once after a short delay
    setTimeout(() => {
      console.log('[CUSTOMER PAGE] Retrying customer fetch...');
      fetchCustomers();
    }, 2000);
  } finally {
    setLoading(false);
  }
};

const filterCustomers = () => {
  let filtered = customers;

  // Search filter
  if (searchTerm.trim()) {
    const searchLower = searchTerm.toLowerCase();
    filtered = filtered.filter(customer =>
      customer.name.toLowerCase().includes(searchLower) ||
      customer.customerId.toLowerCase().includes(searchLower) ||
      customer.email.toLowerCase().includes(searchLower) ||
      customer.contactNumber.toLowerCase().includes(searchLower) ||
      customer.region.toLowerCase().includes(searchLower) ||
      (customer.displayName && customer.displayName.toLowerCase().includes(searchLower))
    );
    
    // Debug logging for search
    console.log('[CUSTOMER SEARCH] Search term:', searchTerm);
    console.log('[CUSTOMER SEARCH] Total customers:', customers.length);
    console.log('[CUSTOMER SEARCH] Filtered customers:', filtered.length);
    console.log('[CUSTOMER SEARCH] Filtered results:', filtered.map(c => ({ name: c.name, customerId: c.customerId })));
  }

  // Category filter
  if (categoryFilter) {
    filtered = filtered.filter(customer => customer.category === categoryFilter);
  }

  // Status filter
  if (statusFilter) {
    filtered = filtered.filter(customer => customer.status === statusFilter);
  }

  // Region filter
  if (regionFilter) {
    filtered = filtered.filter(customer => customer.region === regionFilter);
  }

  // Risk filter
  if (riskFilter) {
    const riskScore = parseInt(riskFilter);
    filtered = filtered.filter(customer => customer.riskScore >= riskScore);
  }

  // Tags filter
  if (tagsFilter.length > 0) {
    filtered = filtered.filter(customer =>
      customer.tags && tagsFilter.some(tag => customer.tags.includes(tag))
    );
  }

  setFilteredCustomers(filtered);
};

const calculateStats = () => {
  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === 'Active').length;
  const premiumCustomers = customers.filter(c => c.type === 'Premium').length;
  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalRevenue || 0), 0);
  const averageAnimalsPerCustomer = totalCustomers > 0 ? customers.reduce((sum, c) => sum + (c.animalsCount || 0), 0) / totalCustomers : 0;
  
  const thisMonth = new Date().getMonth();
  const newCustomersThisMonth = customers.filter(c => {
    const joinDate = new Date(c.joinDate);
    return joinDate.getMonth() === thisMonth;
  }).length;

  // Category stats
  const categories: Record<string, number> = {};
  customers.forEach(c => {
    categories[c.category] = (categories[c.category] || 0) + 1;
  });

  // Status stats
  const statuses: Record<string, number> = {};
  customers.forEach(c => {
    statuses[c.status] = (statuses[c.status] || 0) + 1;
  });

  // Region stats
  const regions: Record<string, number> = {};
  customers.forEach(c => {
    if (c.region) {
      regions[c.region] = (regions[c.region] || 0) + 1;
    }
  });

  // Risk level stats
  const riskLevels: Record<string, number> = {};
  customers.forEach(c => {
    if (c.riskScore) {
      const level = c.riskScore <= 3 ? 'Low' : c.riskScore <= 6 ? 'Medium' : 'High';
      riskLevels[level] = (riskLevels[level] || 0) + 1;
    }
  });

  setStats({
    total: totalCustomers,
    thisMonth: newCustomersThisMonth,
    categories,
    statuses,
    regions,
    riskLevels,
    totalCustomers,
    activeCustomers,
    premiumCustomers,
    totalRevenue,
    averageAnimalsPerCustomer,
    newCustomersThisMonth
  });
};

const getCategoryColor = (category: CustomerCategory) => {
  switch (category) {
    case 'Commercial Farm': return 'bg-purple-100 text-purple-800';
    case 'Research Institution': return 'bg-blue-100 text-blue-800';
    case 'Veterinary Clinic': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'bg-green-100 text-green-800';
    case 'Inactive': return 'bg-red-100 text-red-800';
    case 'Suspended': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getRiskScoreColor = (riskScore: number) => {
  if (riskScore <= 3) return 'bg-green-100 text-green-800';
  if (riskScore <= 6) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
};

const getCreditRatingColor = (rating: string) => {
  if (['AAA', 'AA', 'A'].includes(rating)) return 'bg-green-100 text-green-800';
  if (['BBB', 'BB', 'B'].includes(rating)) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
};

const generateRiskScore = (customer: SharedCustomer): number => {
  let score = 5; // Base score
  
  // Factor in customer category
  if (customer.category === 'Individual') score += 1;
  else if (customer.category === 'Commercial Farm') score -= 1;
  else if (customer.category === 'Research Institution') score -= 2;
  
  // Factor in last contact (if available)
  const lastContactDate = customer.lastContactDate || customer.serviceHistory?.lastOrderDate;
  if (lastContactDate) {
    const daysSinceContact = Math.floor((new Date().getTime() - new Date(lastContactDate).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceContact > 90) score += 2;
    else if (daysSinceContact > 30) score += 1;
  }
  
  // Factor in payment history (if available)
  if (customer.paymentHistory && customer.paymentHistory.length > 0) {
    const overduePayments = customer.paymentHistory.filter(p => p.status === 'Overdue').length;
    score += overduePayments * 2;
  }
  
  // Factor in animal count
  const animalCount = customer.animalsCount || 0;
  if (animalCount === 0) score += 1;
  else if (animalCount > 100) score -= 1;
  
  // Ensure score is between 1 and 10
  return Math.max(1, Math.min(10, score));
};

const generateCreditRating = (customer: SharedCustomer): SharedCustomer['creditRating'] => {
  const riskScore = customer.riskScore || generateRiskScore(customer);
  
  if (riskScore <= 2) return 'AAA';
  if (riskScore <= 3) return 'AA';
  if (riskScore <= 4) return 'A';
  if (riskScore <= 5) return 'BBB';
  if (riskScore <= 6) return 'BB';
  if (riskScore <= 7) return 'B';
  if (riskScore <= 8) return 'CCC';
  if (riskScore <= 9) return 'CC';
  return 'C';
};

const generateTags = (customer: SharedCustomer): string[] => {
  const tags: string[] = [];
  
  // Category-based tags
  if (customer.category === 'Commercial Farm') tags.push('Commercial Client');
  if (customer.category === 'Research Institution') tags.push('Research Partner');
  if (customer.category === 'Veterinary Clinic') tags.push('Veterinary Partner');
  if (customer.category === 'Breeding Center') tags.push('Breeding Specialist');
  
  // Revenue-based tags
  const revenue = customer.totalRevenue || customer.financialInfo?.totalRevenue || 0;
  if (revenue > 100000) tags.push('High Value');
  else if (revenue > 50000) tags.push('Medium Value');
  else if (revenue > 10000) tags.push('Standard Value');
  
  // Animal count tags
  const animalCount = customer.animalsCount || 0;
  if (animalCount > 200) tags.push('Large Farm');
  else if (animalCount > 50) tags.push('Medium Farm');
  else if (animalCount > 10) tags.push('Small Farm');
  else if (animalCount === 0) tags.push('No Animals');
  
  // Status-based tags
  if (customer.status === 'Active') {
    const lastContactDate = customer.lastContactDate || customer.serviceHistory?.lastOrderDate;
    if (lastContactDate) {
      const daysSinceContact = Math.floor((new Date().getTime() - new Date(lastContactDate).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceContact <= 7) tags.push('Recently Active');
      else if (daysSinceContact > 90) tags.push('Needs Follow-up');
    }
  } else if (customer.status === 'Inactive') {
    tags.push('Inactive');
  }
  
  // Risk-based tags
  const riskScore = customer.riskScore || generateRiskScore(customer);
  if (riskScore >= 8) tags.push('High Risk');
  else if (riskScore <= 3) tags.push('Low Risk');
  
  // Region-based tags
  if (customer.region && ['Riyadh', 'Jeddah', 'Dammam'].includes(customer.region)) {
    tags.push('Major City');
  }
  
  // Credit rating tags
  if (['AAA', 'AA', 'A'].includes(customer.creditRating || '')) {
    tags.push('Excellent Credit');
  } else if (['CC', 'C', 'D'].includes(customer.creditRating || '')) {
    tags.push('Credit Risk');
  }
  
  return [...new Set(tags)]; // Remove duplicates
};

const handleSelectCustomer = (customerId: string) => {
  const newSelected = new Set(selectedCustomers);
  if (newSelected.has(customerId)) {
    newSelected.delete(customerId);
  } else {
    newSelected.add(customerId);
  }
  setSelectedCustomers(newSelected);
};

const handleSelectAll = () => {
  if (selectedCustomers.size === filteredCustomers.length) {
    setSelectedCustomers(new Set());
  } else {
    setSelectedCustomers(new Set(filteredCustomers.map(c => c.id)));
  }
};

const handleBulkDelete = async () => {
  if (!permissions.bulkOperations || !permissions.deleteCustomer) {
    showWarning('You do not have permission to perform bulk delete operations.', { title: 'Permission Denied' });
    return;
  }
  
  if (selectedCustomers.size === 0) return;
  
  if (confirm(`Are you sure you want to delete ${selectedCustomers.size} selected customer(s)?`)) {
    try {
      setLoading(true);
      console.log('[CUSTOMER PAGE] Starting bulk delete for', selectedCustomers.size, 'customers');
      
      // Delete each customer via API
      const deletePromises = Array.from(selectedCustomers).map(async (customerId) => {
        try {
          await customerApiService.deleteCustomer(Number(customerId));
          console.log('[CUSTOMER PAGE] Successfully deleted customer:', customerId);
          return { success: true, customerId };
        } catch (error) {
          console.error('[CUSTOMER PAGE] Failed to delete customer:', customerId, error);
          return { success: false, customerId, error };
        }
      });
      
      const results = await Promise.all(deletePromises);
      const successful = results.filter(r => r.success);
      const failed = results.filter(r => !r.success);
      
      // Update frontend state to remove successfully deleted customers
      const updatedCustomers = customers.filter(c => !selectedCustomers.has(c.id));
      setCustomers(updatedCustomers);
      setSelectedCustomers(new Set());
      
      // Show results
      if (successful.length > 0) {
        showSuccess(`Successfully deleted ${successful.length} customer(s)!`);
      }
      
      if (failed.length > 0) {
        showError(`Failed to delete ${failed.length} customer(s). Please try again.`, { title: 'Partial Delete Failed' });
      }
      
      console.log('[CUSTOMER PAGE] Bulk delete completed. Success:', successful.length, 'Failed:', failed.length);
      
    } catch (error) {
      console.error('[CUSTOMER PAGE] Error during bulk delete:', error);
      showError('Failed to perform bulk delete operation. Please try again.', { title: 'Bulk Delete Failed' });
    } finally {
      setLoading(false);
    }
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

const getPaginatedCustomers = () => {
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  return filteredCustomers.slice(startIndex, endIndex);
};

const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

// Customer action handlers
const handleAddCustomer = () => {
  if (!permissions.createCustomer) {
    showWarning('You do not have permission to create customers.', { title: 'Permission Denied' });
    return;
  }
  
  setSelectedCustomer(null);
  setFormMode('add');
  setShowCustomerForm(true);
};

const handleViewCustomer = (customer: SharedCustomer) => {
  setSelectedCustomer(customer);
  setShowCustomerDetails(true);
};

const handleConfigurePortal = (customer: SharedCustomer) => {
  if (!permissions.configurePortal) {
    showWarning('You do not have permission to configure customer portals.', { title: 'Permission Denied' });
    return;
  }
  
  setSelectedCustomerForPortal(customer);
  setActiveTab('portal');
};

const handleManageDocuments = (customer: SharedCustomer) => {
  if (!permissions.manageDocuments) {
    showWarning('You do not have permission to manage customer documents.', { title: 'Permission Denied' });
    return;
  }
  
  setSelectedCustomerForDocuments(customer);
  setActiveTab('documents');
};

const handleViewFinancials = (customer: SharedCustomer) => {
  if (!permissions.viewFinancial) {
    showWarning('You do not have permission to view customer financial information.', { title: 'Permission Denied' });
    return;
  }
  
  // Navigate to finance module with customer context
  window.location.href = `/finance?customerId=${customer.id}&customerName=${encodeURIComponent(customer.legalBusinessName)}`;
};

const handleViewContracts = (customer: SharedCustomer) => {
  if (!permissions.viewFinancial) {
    showWarning('You do not have permission to view customer contracts.', { title: 'Permission Denied' });
    return;
  }
  
  // Navigate to finance module contract tab with customer context
  window.location.href = `/finance?tab=contracts&customerId=${customer.id}&customerName=${encodeURIComponent(customer.legalBusinessName)}`;
};

const handleViewCustomerAnimals = (customer: SharedCustomer) => {
  // Navigate to animals page with customer filter
  const animalsUrl = `/modules/animals?customerId=${customer.id}&customerName=${encodeURIComponent(customer.legalBusinessName)}`;
  window.location.href = animalsUrl;
};

const handleEditCustomer = (customer: SharedCustomer) => {
  if (!permissions.editCustomer) {
    showWarning('You do not have permission to edit customers.', { title: 'Permission Denied' });
    return;
  }
  
  setSelectedCustomer(customer);
  setFormMode('edit');
  setShowCustomerForm(true);
};

const handleDeleteCustomer = async (customerId: string) => {
  if (!permissions.deleteCustomer) {
    showWarning('You do not have permission to delete customers.', { title: 'Permission Denied' });
    return;
  }
  
  if (confirm('Are you sure you want to delete this customer?')) {
    try {
      setLoading(true);
      console.log('[CUSTOMER PAGE] Deleting customer:', customerId);
      
      // Call the backend API to delete the customer
      await customerApiService.deleteCustomer(Number(customerId));
      
      // Remove from local state
      const updatedCustomers = customers.filter(c => c.id !== customerId);
      setCustomers(updatedCustomers);
      setSelectedCustomers(prev => {
        const newSet = new Set(prev);
        newSet.delete(customerId);
        return newSet;
      });
      
      showSuccess('Customer deleted successfully!');
      console.log('[CUSTOMER PAGE] Customer deleted successfully');
      
    } catch (error) {
      console.error('[CUSTOMER PAGE] Error deleting customer:', error);
      
      let errorMessage = 'Failed to delete customer';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      showError(errorMessage, { title: 'Delete Failed' });
    } finally {
      setLoading(false);
    }
  }
};

const handleSaveCustomer = async (customerData: any) => {
  try {
    setLoading(true);
    console.log('[CUSTOMER PAGE] Starting customer save process...');
    console.log('[CUSTOMER PAGE] Form mode:', formMode);
    console.log('[CUSTOMER PAGE] Raw customer data:', customerData);
    
    // Map frontend category to backend farmType enum values
    const mapCategoryToFarmType = (category: string): string => {
      const categoryMap: { [key: string]: string } = {
        'Standard': 'DAIRY',
        'Premium': 'BEEF', 
        'VIP': 'RESEARCH',
        'Research': 'RESEARCH',
        'Dairy': 'DAIRY',
        'Beef': 'BEEF',
        'Veterinary': 'VETERINARY',
        'Mixed': 'MIXED',
        'Other': 'OTHER'
      };
      
      // If the value is already a valid backend enum, return it
      const validEnums = ['DAIRY', 'BEEF', 'RESEARCH', 'VETERINARY', 'MIXED', 'OTHER'];
      if (validEnums.includes(category?.toUpperCase())) {
        return category.toUpperCase();
      }
      
      return categoryMap[category] || 'DAIRY'; // Default to DAIRY if no match
    };

    // Helper function to map frontend categories to backend categories
    const mapCategoryToBackendCategory = (category: string) => {
      const categoryMap: { [key: string]: 'INDIVIDUAL' | 'COMPANY' | 'PARTNERSHIP' | 'COOPERATIVE' } = {
        'Individual': 'INDIVIDUAL',
        'Company': 'COMPANY',
        'Commercial Farm': 'COMPANY',
        'Partnership': 'PARTNERSHIP',
        'Cooperative': 'COOPERATIVE',
        'Standard': 'COMPANY'
      };
      return categoryMap[category] || 'COMPANY';
    };

    // Helper function to map frontend types to backend types
    const mapTypeToBackendType = (type: string) => {
      const typeMap: { [key: string]: 'BREEDER' | 'VETERINARIAN' | 'SUPPLIER' | 'RESEARCH' | 'OTHER' } = {
        'Breeder': 'BREEDER',
        'Veterinarian': 'VETERINARIAN',
        'Supplier': 'SUPPLIER',
        'Research': 'RESEARCH',
        'Standard': 'BREEDER',
        'Other': 'OTHER'
      };
      return typeMap[type] || 'BREEDER';
    };
    
    if (formMode === 'add') {
      // Convert frontend form data to backend API format (using correct API schema)
      const backendCustomerData = {
        legal_business_name: customerData.name || customerData.legalBusinessName,
        trading_name: customerData.businessInfo?.businessName || customerData.displayName,
        primary_contact_person: customerData.contactInfo?.primaryContact?.name || customerData.primaryContactPerson || customerData.name,
        primary_contact_role: customerData.contactInfo?.primaryContact?.position || 'Owner',
        status: 'ACTIVE' as const,
        category: mapCategoryToBackendCategory(customerData.category || 'Standard'),
        type: mapTypeToBackendType(customerData.type || 'Standard'),
        tax_id: customerData.financialInfo?.vatNumber || customerData.businessInfo?.taxId,
        registration_number: customerData.businessInfo?.registrationNumber,
        website: customerData.businessInfo?.website,
        notes: customerData.notes || customerData.description,
      };

      console.log('[CUSTOMER PAGE] Converting to backend format:', backendCustomerData);
      
      // SIMPLIFIED VALIDATION - Only require essential fields
      if (!backendCustomerData.legal_business_name || !backendCustomerData.legal_business_name.trim()) {
        throw new Error('Customer name is required');
      }

      if (!backendCustomerData.primary_contact_person || !backendCustomerData.primary_contact_person.trim()) {
        throw new Error('Primary contact person is required');
      }
      
      // Call the actual backend API
      console.log('[CUSTOMER PAGE] Calling createCustomer API...');
      const response = await customerApiService.createCustomer(backendCustomerData);
      
      // Customer created successfully
      console.log('[CUSTOMER PAGE] Customer created successfully:', response);
      
      // Refresh customers list from backend
      console.log('[CUSTOMER PAGE] Refreshing customers list...');
      await fetchCustomers();
      console.log('[CUSTOMER PAGE] Customers list refreshed');
      
      // Show success message
      showSuccess(`Customer "${backendCustomerData.legal_business_name}" created successfully! Customer ID: ${response.id || 'Generated'}`);
      
    } else {
      // Update existing customer (using correct Prisma schema field names)
      const updateData = {
        name: customerData.name || customerData.legalBusinessName,
        email: customerData.email || customerData.contactMethods?.find((c: any) => c.type === 'EMAIL')?.value,
        phone: customerData.phone || customerData.contactMethods?.find((c: any) => c.type === 'PHONE')?.value,
        address: customerData.address?.street || customerData.addresses?.[0]?.street,
        city: customerData.address?.city || customerData.addresses?.[0]?.city,
        country: customerData.address?.country || customerData.addresses?.[0]?.country,
        farmName: customerData.businessInfo?.businessName || customerData.name,
        farmType: mapCategoryToFarmType(customerData.farmType || customerData.category || 'Standard'),
        registrationNumber: customerData.businessInfo?.registrationNumber,
        taxId: customerData.financialInfo?.vatNumber || customerData.businessInfo?.taxId,
        contactPerson: customerData.contactInfo?.primaryContact?.name || customerData.name,
        notes: customerData.notes || customerData.description,
        status: customerData.relationshipInfo?.accountStatus?.toUpperCase() || 'ACTIVE'
      };

      console.log('[CUSTOMER PAGE] Updating customer:', selectedCustomer?.id, updateData);
      
      if (selectedCustomer?.id) {
        const response = await customerApiService.updateCustomer(Number(selectedCustomer.id), updateData);
        
        // Customer updated successfully
        console.log('[CUSTOMER PAGE] Customer updated successfully:', response);
        
        // Refresh customers list from backend
        await fetchCustomers();
        
        showSuccess(`Customer "${updateData.name}" updated successfully!`);
      }
    }
    
    // Close form
    setShowCustomerForm(false);
    setSelectedCustomer(null);
    
  } catch (error) {
    console.error('[CUSTOMER PAGE] Error saving customer:', error);
    
    // Show detailed error message
    let errorMessage = 'Unknown error occurred';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (error && typeof error === 'object' && 'detail' in error) {
      errorMessage = (error as any).detail;
    }
    
    showError(`Error saving customer: ${errorMessage}`);
  } finally {
    setLoading(false);
  }
};

// Export CSV functionality
const handleExportCSV = () => {
  if (!permissions.exportData) {
    showWarning('You do not have permission to export data.', { title: 'Permission Denied' });
    return;
  }

  const csvHeaders = [
    'Customer ID',
    'Name',
    'Category',
    'Status',
    'Region',
    'Contact Number',
    'Email',
    'Animals Count',
    'Total Revenue',
    'Risk Score',
    'Credit Rating',
    'Tags',
    'Join Date',
    'Last Contact Date',
    'Notes'
  ];

  const csvData = filteredCustomers.map(customer => [
    customer.customerId,
    customer.name,
    customer.category,
    customer.status,
    customer.region,
    customer.contactNumber,
    customer.email,
    customer.animalsCount.toString(),
    customer.totalRevenue.toString(),
    (customer.riskScore || 5).toString(),
    customer.creditRating || 'NR',
    customer.tags?.join(';') || '',
    customer.joinDate,
    customer.lastContactDate || '',
    customer.notes || ''
  ]);

  const csvContent = [csvHeaders, ...csvData]
    .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

// Bulk upload functionality
const handleBulkUpload = async (csvData: string) => {
  if (!permissions.bulkOperations) {
    showWarning('You do not have permission to perform bulk operations.', { title: 'Permission Denied' });
    return;
  }

  try {
    setLoading(true);
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
      
      if (values.length >= headers.length) {
        // Map CSV values to proper fields
        const customerData = {
          legal_business_name: values[1] || 'Unknown', // Customer Name (English)
          trading_name: values[2] || values[1] || 'Unknown', // Display Name (Arabic)
          primary_contact_person: values[1] || 'Unknown',
          primary_contact_role: values[8] || 'Owner', // Contact Role (column 9)
          status: 'ACTIVE' as const,
          category: 'COMPANY' as const,
          type: 'BREEDER' as const,
          tax_id: values[11] || `TAX-${Date.now()}-${i}`, // Tax ID (column 12)
          registration_number: values[10] || `FARM-${Date.now()}-${i}`, // Registration Number (column 11)
          notes: values[15] || '' // Notes (column 16)
        };

        try {
          // Create customer in backend
          const response = await customerApiService.createCustomer(customerData);
          if ((response as any).success) {
            successCount++;
          } else {
            errorCount++;
            console.error(`Failed to create customer ${values[1]}:`, (response as any).message);
          }
        } catch (error) {
          errorCount++;
          console.error(`Error creating customer ${values[1]}:`, error);
        }
      }
    }
    
    // Refresh customers list from backend
    await fetchCustomers();
    
    if (successCount > 0) {
      showSuccess(`Successfully imported ${successCount} customers.`);
    }
    
    if (errorCount > 0) {
      showWarning(`${errorCount} customers failed to import. Check console for details.`);
    }
    
    setShowBulkUpload(false);
    
  } catch (error) {
    console.error('Error processing bulk upload:', error);
    showError('Error processing CSV file. Please check the format and try again.');
  } finally {
    setLoading(false);
  }
};

const handleDownloadTemplate = () => {
  const templateHeaders = [
    'Customer ID',
    'Customer Name',
    'Display Name',
    'Category',
    'Status',
    'Region',
    'Contact Number',
    'Email',
    'Contact Role',
    'Farm Name',
    'Registration Number',
    'Tax ID',
    'Address',
    'City',
    'Country',
    'Notes'
  ];

  const templateData = [
    [
      'CUST-001',
      'Fahhad Alfahhad',
      'فهد الفهد',
      'Standard',
      'Active',
      'Riyadh',
      '+966-50-123-4567',
      'fahhad@example.com',
      '50',
      '25000',
      '5',
      'BBB',
      'Medium Farm;Standard Value',
      '2024-01-01',
      '2024-07-15',
      'Sample customer for import testing'
    ],
    [
      'CUST-002',
      'Saad Ghazy Elateaby',
      'سعد غازي العتيبي',
      'Premium',
      'Active',
      'Jeddah',
      '+966-50-987-6543',
      'saad@example.com',
      '75',
      '45000',
      '3',
      'A',
      'Large Farm;Premium Value',
      '2024-02-01',
      '2024-07-20',
      'Premium customer with high value'
    ],
    [
      'CUST-003',
      'Abdullah Al shareh',
      'عبد الله الشراح',
      'VIP',
      'Active',
      'Dammam',
      '+966-50-555-1234',
      'abdullah@example.com',
      '120',
      '85000',
      '1',
      'AAA',
      'VIP Farm;High Value',
      '2024-03-01',
      '2024-07-25',
      'VIP customer with excellent track record'
    ]
  ];

  // Add UTF-8 BOM for proper Arabic text handling
  const BOM = '\uFEFF';
  const csvContent = BOM + [
    templateHeaders,
    ...templateData
  ]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'customer-import-template-utf8.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

const handleCreateFollowUp = () => {
  setSelectedFollowUp(null);
  setFollowUpFormMode('add');
  setShowFollowUpForm(true);
};

const handleCreateLetter = () => {
  setShowLetterForm(true);
};

const handleSaveFollowUp = (followUpData: any) => {
  console.log('Saving follow-up:', followUpData);
  setShowFollowUpForm(false);
};

const handleSaveLetter = (letterData: any) => {
  console.log('Saving letter:', letterData);
  setShowLetterForm(false);
};

// Tab configuration
const tabs = [
  {
    id: 'customers' as CRMTab,
    name: 'Customer Management',
    icon: Users,
    description: 'Manage customer profiles, view details, and perform bulk operations.'
  },
  {
    id: 'documents' as CRMTab,
    name: 'Document Center',
    icon: FileText,
    description: 'Upload, organize, and manage customer documents and contracts.'
  },
  {
    id: 'portal' as CRMTab,
    name: 'Customer Portal',
    icon: Shield,
    description: 'Configure customer portal access and self-service features.'
  },
  {
    id: 'analytics' as CRMTab,
    name: 'Analytics & Reports',
    icon: BarChart3,
    description: 'View customer analytics, performance metrics, and generate reports.'
  },
  {
    id: 'finance-reference' as CRMTab,
    name: 'Financial Reference',
    icon: Receipt,
    description: 'Access financial information, payment history, and credit status.'
  },
  {
    id: 'communication-tools' as CRMTab,
    name: 'Communication Tools',
    icon: Send,
    description: 'Send follow-up letters and manage communication history.'
  },
  {
    id: 'animal-tools' as CRMTab,
    name: 'Animal Tools',
    icon: Zap,
    description: 'Manage animal-related data and perform bulk animal operations.'
  }
];

return (
  <div className="space-y-6 p-6">
    {/* Header */}
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customer Relationship Management</h1>
        <p className="text-gray-600">Manage customer profiles, documents, and relationships</p>
      </div>
      
      <div className="flex items-center space-x-3">
        {permissions.exportData && (
          <button 
            onClick={handleExportCSV}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        )}
        
        {permissions.bulkOperations && (
          <button 
            onClick={() => setShowBulkUpload(true)}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>Bulk Upload</span>
          </button>
        )}

        {permissions.createCustomer && (
          <button 
            onClick={handleAddCustomer}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        )}
      </div>
    </div>

    {/* Tab Navigation */}
    <div className="bg-white rounded-lg shadow border">
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6" aria-label="Tabs">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as CRMTab)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors`}
              >
                <IconComponent className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>
      
      {/* Tab Description */}
      <div className="px-6 py-4 bg-gray-50">
        <p className="text-sm text-gray-600">
          {tabs.find(tab => tab.id === activeTab)?.description}
        </p>
      </div>
    </div>

    {/* Tab Content */}
    {activeTab === 'customers' && (
      <>
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalCustomers || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.activeCustomers || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Star className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Premium</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.premiumCustomers || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(stats?.totalRevenue || 0)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Building className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Animals</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(stats?.averageAnimalsPerCustomer || 0)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border p-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-pink-100 rounded-lg">
                <UserPlus className="h-5 w-5 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">New This Month</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.newCustomersThisMonth || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers by name, ID, email, or region..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="VIP">VIP</option>
                <option value="Research">Research</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>

              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Regions</option>
                <option value="Riyadh">Riyadh</option>
                <option value="Jeddah">Jeddah</option>
                <option value="Dammam">Dammam</option>
                <option value="Mecca">Mecca</option>
                <option value="Medina">Medina</option>
              </select>

              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Risk Levels</option>
                <option value="1">Low Risk (1-3)</option>
                <option value="4">Medium Risk (4-6)</option>
                <option value="7">High Risk (7-10)</option>
              </select>
            </div>
          )}
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-lg shadow border overflow-hidden">
          {/* Table Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  checked={selectedCustomers.size === filteredCustomers.length && filteredCustomers.length > 0}
                  onChange={handleSelectAll}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {selectedCustomers.size > 0 ? `${selectedCustomers.size} selected` : `${filteredCustomers.length} customers`}
                </span>
              </div>
              
              {selectedCustomers.size > 0 && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Selected</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Animals
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Risk Score
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getPaginatedCustomers().map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewCustomer(customer)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {permissions.editCustomer && (
                          <button
                            onClick={() => handleEditCustomer(customer)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                        )}
                        {permissions.deleteCustomer && (
                          <button
                            onClick={() => handleDeleteCustomer(customer.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedCustomers.has(customer.id)}
                          onChange={() => handleSelectCustomer(customer.id)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-3"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{customer.displayName}</div>
                          <div className="text-sm text-gray-500">{customer.customerId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{customer.email}</div>
                      <div className="text-sm text-gray-500">{customer.contactNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(customer.category)}`}>
                        {customer.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(customer.status)}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.animalsCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(customer.totalRevenue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskScoreColor(customer.riskScore)}`}>
                        {customer.riskScore}/10
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredCustomers.length)} of {filteredCustomers.length} results
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </>
    )}

    {/* Documents Tab */}
    {activeTab === 'documents' && (
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="space-y-6">
          {/* Customer Selection */}
          <div>              <CustomerSelector 
                selectedCustomer={selectedCustomerForDocuments as any}
                onCustomerSelect={(customer) => setSelectedCustomerForDocuments(customer as any)}
              placeholder="Search for a customer to manage their documents..."
              showDetails={true}
            />
          </div>

          {/* Document Center */}
          {selectedCustomerForDocuments ? (
            <DocumentCenter 
              customerId={selectedCustomerForDocuments.customerId} 
              customerName={selectedCustomerForDocuments.name}
            />
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Customer</h3>
              <p className="text-gray-600">
                Please select a customer above to view and manage their documents
              </p>
            </div>
          )}
        </div>
      </div>
    )}

    {/* Customer Portal Tab */}
    {activeTab === 'portal' && (
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="space-y-6">
          {/* Customer Selection */}
          <div>              <CustomerSelector 
                selectedCustomer={selectedCustomerForPortal as any}
                onCustomerSelect={(customer) => setSelectedCustomerForPortal(customer as any)}
              placeholder="Search for a customer to configure their portal..."
              showDetails={true}
            />
          </div>

          {/* Customer Portal */}
          {selectedCustomerForPortal ? (
            <CustomerPortal customerId={selectedCustomerForPortal.customerId} />
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <Shield className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Customer</h3>
              <p className="text-gray-600">
                Please select a customer above to configure their portal access and settings
              </p>
            </div>
          )}
        </div>
      </div>
    )}

    {/* Analytics Tab */}
    {activeTab === 'analytics' && (
      <div className="bg-white rounded-lg shadow border p-6">
        <CustomerAnalytics />
      </div>
    )}

    {/* Financial Reference Tab */}
    {activeTab === 'finance-reference' && (
      <FinancialReference />
    )}

    {/* Communication Tools Tab */}
    {activeTab === 'communication-tools' && (
      <div className="bg-white rounded-lg shadow border p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Communication Tools</h2>
        <p className="text-gray-700 mb-6">
          Here you can send follow-up letters and manage communication history for your customers.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Follow-Up Management */}
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Follow-Up Management</h3>
                <p className="text-sm text-gray-600">Schedule and manage customer follow-ups</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="text-sm text-gray-700">
                <span className="font-medium">Features:</span>
                <ul className="mt-1 space-y-1 text-gray-600">
                  <li>• CustomerSelector with search and autocomplete</li>
                  <li>• Follow-up scheduling with reminders</li>
                  <li>• Communication history tracking</li>
                  <li>• Email and SMS notifications</li>
                </ul>
              </div>
              
              <button
                onClick={handleCreateFollowUp}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                <Clock className="h-4 w-4" />
                <span>Schedule Follow-Up</span>
              </button>
            </div>
          </div>

          {/* Letter Management */}
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Send className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Letter Management</h3>
                <p className="text-sm text-gray-600">Create and send professional letters</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="text-sm text-gray-700">
                <span className="font-medium">Features:</span>
                <ul className="mt-1 space-y-1 text-gray-600">
                  <li>• Professional letter templates</li>
                  <li>• Customer data integration</li>
                  <li>• PDF generation and email</li>
                  <li>• Letter history tracking</li>
                </ul>
              </div>
              
              <button
                onClick={handleCreateLetter}
                className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
              >
                <Send className="h-4 w-4" />
                <span>Create Letter</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Animal Tools Tab */}
    {activeTab === 'animal-tools' && (
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="mb-4">            <CustomerSelector 
              selectedCustomer={selectedCustomer as any}
              onCustomerSelect={(customer) => setSelectedCustomer(customer as any)}
            placeholder="Select a customer to view animal tools..."
            showDetails={true}
          />
        </div>
        {selectedCustomer ? (
          <>
            <div className="mb-6">
              <CustomerAnimalSummary customerId={selectedCustomer.customerId} />
            </div>
            <div className="mb-6">
              <CustomerAnimalStats customerId={selectedCustomer.customerId} />
            </div>
            <div className="mb-6">
              <button
                onClick={() => setShowAnimalTransfer(true)}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                <span>Transfer Animals</span>
              </button>
            </div>
            <div className="mb-6">
              <BulkAnimalTransfer animalIds={[]} /> {/* Replace with actual animalIds selection logic */}
            </div>
          </>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Customer</h3>
            <p className="text-gray-600">Please select a customer above to view animal tools and stats.</p>
          </div>
        )}
      </div>
    )}

    {/* Modals */}
    {showCustomerForm && (
      <CustomerForm
        isOpen={showCustomerForm}
        onClose={() => setShowCustomerForm(false)}
        onSave={handleSaveCustomer}
        customer={selectedCustomer}
        mode={formMode}
      />
    )}

    {showCustomerDetails && selectedCustomer && (
      <CustomerDetailsModal
        isOpen={showCustomerDetails}
        onClose={() => setShowCustomerDetails(false)}
        customer={selectedCustomer as any}
        onEdit={() => {
          setShowCustomerDetails(false);
          setFormMode('edit');
          setShowCustomerForm(true);
        }}
        onDelete={() => handleDeleteCustomer(selectedCustomer.id)}
      />
    )}

    {showBulkUpload && (
      <BulkUploadModal
        isOpen={showBulkUpload}
        onClose={() => setShowBulkUpload(false)}
        onUpload={handleBulkUpload}
        onDownloadTemplate={handleDownloadTemplate}
      />
    )}

    {showAnimalTransfer && (
      <AnimalOwnershipTransfer
        animalIds={[]}
        open={showAnimalTransfer}
        onClose={() => setShowAnimalTransfer(false)}
        onTransferComplete={() => {
          setShowAnimalTransfer(false);
          // Refresh data if needed
        }}
      />
    )}

    {showFollowUpForm && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h3 className="text-lg font-medium mb-4">Follow-Up Form</h3>
          <p className="text-gray-600 mb-4">Follow-up form functionality coming soon...</p>
          <button
            onClick={() => setShowFollowUpForm(false)}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    )}

    {showLetterForm && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h3 className="text-lg font-medium mb-4">Letter Form</h3>
          <p className="text-gray-600 mb-4">Letter form functionality coming soon...</p>
          <button
            onClick={() => setShowLetterForm(false)}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    )}
  </div>
);
};

export default CustomersPage;

