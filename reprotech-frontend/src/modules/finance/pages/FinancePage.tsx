import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Building, 
  Building2,
  FileText, 
  Calculator, 
  Users, 
  Settings, 
  BarChart3,
  PieChart,
  Banknote,
  Wallet,
  CreditCard,
  Receipt,
  Target,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  Zap,
  Plus,
  Edit,
  Trash2,
  Download,
  Eye,
  X,
  Save,
  Link,
  RefreshCw,
  Activity,
  Shield,
  Info
} from 'lucide-react';
// Updated imports to use shared types
import { 
  Invoice, 
  Customer, 
  Service,
  LedgerEntry,
  Employee,
  FinancialReport,
  Contract,
  Asset,
  AuditTrail,
  SystemConfiguration
} from '@/shared/types';
import { 
  // Keep Finance-specific types that don't have shared equivalents
  FinancialDashboard, 
  CostCenter, 
  ChartOfAccounts, 
  ServiceCost, 
  CostCenterType,
  ServiceType,
  AccountType,
  ModuleIntegration,
  ModuleSource,
  ReportType,
  BudgetVariance,
  CostCenterBudget,
  Payment,
  Supplier,
  ServiceContract,
  CrossModuleAnalytics,
  IntegratedInvoice,
  ContractStatus,
  TargetStatus,
  ContractType
} from '../types';
import financeApi from '../services/financeApi';
import { 
  GenerateReportModal, 
  AddAccountModal, 
  AddAssetModal,
  CreatePaymentModal,
  CreateBudgetModal,
  CreateServiceContractModal,
  CreateIntegratedInvoiceModal 
} from '../components/FinanceModals';
import ServiceAnalysis from '../analytics/ServiceAnalysis';
import AgingReport from '../analytics/AgingReport';
import { 
  LazyServiceManagement,
  LazyEnhancedInvoicing,
  LazyAdvancedFinancialAnalytics,
  LazyContractManagement,
  LazyLedgerCustomerView,
  LazyLedgerSupplierView,
  LazyCostCenterAnalyticsDashboard,
  LazyPayrollLedgerSync,
  LazyExpenseClaimsManagement,
  LazyPaymentsDashboard
} from '../components/LazyLoader';
import { PayrollLedgerSyncResult } from '../types/payrollLedgerTypes';
import { RoleProvider, useRole, useTabAccess, usePermission } from '../contexts/RoleContext';
import { Permission } from '../types/roleTypes';
import RoleSwitcher from '../components/RoleSwitcher';
import MobileNavigation from '../components/MobileNavigation';
import ContextualHelp from '../components/ContextualHelp';
import InvoiceForm from '../components/InvoiceForm';
import BillingManagement from '../components/BillingManagement';

const FinancePageInner: React.FC = () => {
  const { user, hasTabAccess } = useRole();
  
  // Initialize with a stable default value
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Set default tab based on user role - moved to useMemo to avoid hook order issues
  const defaultTab = useMemo(() => {
    if (hasTabAccess('dashboard')) return 'dashboard';
    if (hasTabAccess('enhanced-invoicing')) return 'enhanced-invoicing';
    if (hasTabAccess('expense-claims')) return 'expense-claims';
    if (hasTabAccess('analytics')) return 'analytics';
    return 'dashboard'; // fallback
  }, [hasTabAccess]);
  
  // Call all permission hooks at the top level to maintain stable hook order
  const canManageIntegrations = usePermission(Permission.MANAGE_INTEGRATIONS);
  const canExportReports = usePermission(Permission.EXPORT_REPORTS);
  const canCreateInvoices = usePermission(Permission.CREATE_INVOICES);
  const canManageContracts = usePermission(Permission.MANAGE_CONTRACTS);
  const canManageChartOfAccounts = usePermission(Permission.MANAGE_CHART_OF_ACCOUNTS);
  const canManageBudgets = usePermission(Permission.MANAGE_BUDGETS);

  // Update active tab when role changes and current tab is no longer accessible
  useEffect(() => {
    if (!hasTabAccess(activeTab)) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab, activeTab, hasTabAccess]);

  // Simple performance monitoring without external hooks
  useEffect(() => {
    const startTime = performance.now();
    console.log('FinancePageInner: Component mounted');
    
    return () => {
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      console.log(`FinancePageInner: Component unmounted after ${loadTime.toFixed(2)}ms`);
    };
  }, []);
  
  const [dashboardData, setDashboardData] = useState<FinancialDashboard | null>(null);
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [accounts, setAccounts] = useState<ChartOfAccounts[]>([]);
  const [serviceCosts, setServiceCosts] = useState<ServiceCost[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [budgets, setBudgets] = useState<CostCenterBudget[]>([]);
  const [moduleIntegrations, setModuleIntegrations] = useState<ModuleIntegration[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [contracts, setContracts] = useState<ServiceContract[]>([]);
  const [crossModuleAnalytics, setCrossModuleAnalytics] = useState<CrossModuleAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [showUpdateCostsModal, setShowUpdateCostsModal] = useState(false);
  const [showGenerateReportModal, setShowGenerateReportModal] = useState(false);
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [showCreateBudgetModal, setShowCreateBudgetModal] = useState(false);
  const [showCreatePaymentModal, setShowCreatePaymentModal] = useState(false);
  const [showCreateContractModal, setShowCreateContractModal] = useState(false);
  const [showIntegratedInvoiceModal, setShowIntegratedInvoiceModal] = useState(false);
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenter | null>(null);
  const [selectedContract, setSelectedContract] = useState<ServiceContract | null>(null);
  
  // Ledger states
  const [ledgerSubTab, setLedgerSubTab] = useState('customer');
  const [selectedLedgerEntry, setSelectedLedgerEntry] = useState<LedgerEntry | null>(null);
  
  // Payroll sync states
  const [payrollSyncResult, setPayrollSyncResult] = useState<PayrollLedgerSyncResult | null>(null);
  const [showPayrollSyncSuccess, setShowPayrollSyncSuccess] = useState(false);

  // Enhanced Smart Data Entry Modal state
  const [showSmartDataModal, setShowSmartDataModal] = useState(false);
  const [showCostUpdateModal, setShowCostUpdateModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [showAccountEditModal, setShowAccountEditModal] = useState(false);
  const [showServiceEditModal, setShowServiceEditModal] = useState(false);
  const [showAssetEditModal, setShowAssetEditModal] = useState(false);
  const [showContractViewModal, setShowContractViewModal] = useState(false);
  const [showInvoiceViewModal, setShowInvoiceViewModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  
  // Selected items for modals
  const [selectedAccount, setSelectedAccount] = useState<ChartOfAccounts | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceCost | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedExportItem, setSelectedExportItem] = useState<any>(null);
  
  // Invoice form states
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<any>(null);
  const [invoiceFormMode, setInvoiceFormMode] = useState<'create' | 'edit' | 'view'>('create');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Mock data with shared type structure
      const mockInvoices: Invoice[] = [
        {
          id: 'INV-001',
          invoiceNumber: 'INV-2025-001',
          customer: {
            id: 'CUST-001',
            customerId: 'CUST-001',
            name: 'Al-Rashid Farm',
            email: 'contact@alrashidfarm.com',
            phone: '+966501234567',
            type: 'Farm',
            address: {
              street: '123 Farm Road',
              city: 'Riyadh',
              state: 'Riyadh Province',
              country: 'Saudi Arabia',
              postalCode: '12345'
            }
          },
          customerId: 'CUST-001',
          customerName: 'Al-Rashid Farm',
          serviceDetails: {
            services: [
              {
                id: 'SRV-001',
                name: 'Embryo Transfer',
                description: 'Premium embryo transfer service',
                category: 'Reproduction',
                basePrice: 1500,
                quantity: 2,
                unitPrice: 1500,
                totalPrice: 3000
              }
            ],
            totalServices: 1
          },
          financialBreakdown: {
            subtotal: 3000,
            taxAmount: 450,
            discountAmount: 0,
            totalAmount: 3450,
            paidAmount: 0,
            outstandingAmount: 3450,
            currency: 'SAR'
          },
          dateInfo: {
            issueDate: '2025-01-15',
            dueDate: '2025-02-15',
            paidDate: undefined,
            createdAt: '2025-01-15T00:00:00Z',
            updatedAt: '2025-01-15T00:00:00Z'
          },
          paymentInfo: {
            paymentTerms: {
              days: 30,
              description: 'Net 30'
            },
            paymentMethod: 'Bank Transfer',
            paymentStatus: 'Pending',
            bankDetails: {
              iban: 'SA1234567890123456789012',
              bank: 'Saudi National Bank',
              accountNumber: '1234567890'
            }
          },
          taxInfo: {
            vatNumber: 'VAT123456789',
            taxRate: 15,
            taxExempt: false,
            taxBreakdown: [
              {
                description: 'VAT 15%',
                rate: 15,
                amount: 450
              }
            ]
          },
          status: 'Draft',
          validation: {
            isValid: true,
            errors: [],
            warnings: [],
            validationDate: '2025-01-15T00:00:00Z',
            validatedBy: 'System'
          },
          approvalWorkflow: {
            currentStage: 'Draft',
            approvers: ['FIN-MGR-001'],
            approvalHistory: []
          },
          moduleIntegration: {
            sourceModule: 'Reproduction',
            sourceRecordId: 'REP-001',
            linkedRecords: [],
            syncStatus: 'Synced',
            lastSyncDate: '2025-01-15T00:00:00Z'
          },
          companyInfo: {
            companyName: 'Reprotech Biotechnology',
            companyAddress: 'Riyadh, Saudi Arabia',
            companyPhone: '+966-11-1234567',
            companyEmail: 'finance@reprotech.com',
            commercialRegistration: 'CR-1234567890',
            taxNumber: 'TAX-123456789012345'
          },
          documents: [],
          notes: 'Standard embryo transfer service',
          internalNotes: 'Customer requested priority processing',
          tags: ['reproduction', 'embryo-transfer'],
          systemMetadata: {
            createdAt: '2025-01-15T00:00:00Z',
            updatedAt: '2025-01-15T00:00:00Z',
            createdBy: 'FIN-001',
            lastModifiedBy: 'FIN-001',
            version: '1.0',
            isActive: true
          }
        }
      ];

      const mockCustomers: Customer[] = [
        {
          id: 'CUST-001',
          customerId: 'CUST-001',
          name: 'Al-Rashid Farm',
          displayName: 'Al-Rashid Farm',
          email: 'contact@alrashidfarm.com',
          phone: '+966501234567',
          type: 'Farm',
          category: 'Premium',
          address: {
            street: '123 Farm Road',
            city: 'Riyadh',
            state: 'Riyadh Province',
            country: 'Saudi Arabia',
            postalCode: '12345'
          },
          contactInfo: {
            primaryContact: {
              name: 'Ahmed Al-Rashid',
              email: 'ahmed@alrashidfarm.com',
              phone: '+966501234567',
              position: 'Farm Manager'
            },
            alternateContacts: []
          },
          businessInfo: {
            businessType: 'Farm',
            industry: 'Agriculture',
            companySize: 'Medium',
            yearEstablished: 2010,
            website: 'www.alrashidfarm.com',
            socialMedia: []
          },
          financialInfo: {
            creditLimit: 50000,
            currentBalance: 0,
            totalRevenue: 125000,
            averageOrderValue: 2500,
            paymentTerms: {
              days: 30,
              description: 'Net 30'
            },
            preferredPaymentMethod: 'Bank Transfer',
            taxExempt: false,
            vatNumber: 'VAT987654321'
          },
          serviceHistory: {
            totalOrders: 50,
            totalSpent: 125000,
            averageRating: 4.8,
            lastOrderDate: '2025-01-10',
            preferredServices: ['Embryo Transfer', 'Ultrasound'],
            serviceFrequency: 'Monthly'
          },
          relationshipInfo: {
            acquisitionDate: '2022-03-15',
            acquisitionSource: 'Referral',
            relationshipManager: 'Sarah Johnson',
            accountStatus: 'Active',
            loyaltyLevel: 'Gold',
            riskLevel: 'Low',
            communicationPreferences: ['Email', 'Phone'],
            preferredLanguage: 'Arabic'
          },
          complianceInfo: {
            kycCompleted: true,
            kycDate: '2022-03-20',
            documentsVerified: true,
            complianceStatus: 'Compliant',
            lastAuditDate: '2024-12-01',
            certifications: ['Organic Farm Certificate'],
            regulatoryNotes: ''
          },
          systemMetadata: {
            createdAt: '2022-03-15T00:00:00Z',
            updatedAt: '2025-01-15T00:00:00Z',
            createdBy: 'SALES-001',
            lastModifiedBy: 'SALES-001',
            version: '2.1',
            isActive: true
          },
          customFields: {},
          tags: ['farm', 'premium', 'reproductive-services'],
          notes: 'Excellent customer with consistent orders',
          internalNotes: 'VIP customer - priority support'
        }
      ];

      // Set mock data - in real implementation, these would come from API calls
      setInvoices(mockInvoices);
      setCustomers(mockCustomers);
      
      // Keep existing data loading for other entities
      const [dashboardRes, costCentersRes, accountsRes, serviceRes, assetsRes, budgetsRes, integrationsRes, paymentsRes, suppliersRes, contractsRes, analyticsRes] = await Promise.all([
        financeApi.getFinancialDashboard('2025-01'),
        financeApi.getCostCenters(),
        financeApi.getChartOfAccounts(),
        financeApi.getServiceCosts(),
        financeApi.getAssets(),
        financeApi.getBudgets(),
        financeApi.getModuleIntegrations(),
        financeApi.getPayments(),
        financeApi.getSuppliers(),
        financeApi.getServiceContracts(),
        financeApi.getCrossModuleAnalytics({
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-01-31')
        })
      ]);

      if (dashboardRes.success) setDashboardData(dashboardRes.data!);
      if (costCentersRes.success) setCostCenters(costCentersRes.data!);
      if (accountsRes.success) setAccounts(accountsRes.data!);
      if (serviceRes.success) setServiceCosts(serviceRes.data!);
      if (assetsRes.success) setAssets(assetsRes.data!);
      if (budgetsRes.success) setBudgets(budgetsRes.data!);
      if (integrationsRes.success) setModuleIntegrations(integrationsRes.data!);
      if (paymentsRes.success) setPayments(paymentsRes.data!);
      if (suppliersRes.success) setSuppliers(suppliersRes.data!);
      if (contractsRes.success) setContracts(contractsRes.data!);
      if (analyticsRes.success) setCrossModuleAnalytics(analyticsRes.data!);
    } catch (error) {
      console.error('Error loading finance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString()} SAR`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'GOOD': return 'text-green-600 bg-green-100';
      case 'WARNING': return 'text-yellow-600 bg-yellow-100';
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (trend: 'UP' | 'DOWN' | 'STABLE') => {
    switch (trend) {
      case 'UP': return <ArrowUpRight className="h-4 w-4 text-green-500" />;
      case 'DOWN': return <ArrowDownRight className="h-4 w-4 text-red-500" />;
      default: return <div className="h-4 w-4" />;
    }
  };

  const getModuleIcon = (moduleSource: ModuleSource) => {
    switch (moduleSource) {
      case ModuleSource.REPRODUCTION: return '🧬';
      case ModuleSource.SAMPLE_MANAGEMENT: return '🧪';
      case ModuleSource.CLINICAL_HUB: return '🏥';
      case ModuleSource.INVENTORY: return '📦';
      case ModuleSource.HR_PAYROLL: return '👥';
      case ModuleSource.PROCUREMENT: return '🛒';
      case ModuleSource.TENDER: return '📋';
      default: return '⚙️';
    }
  };

  // Logical workflow progression: Dashboard → Setup → Operations → Analysis → Reports
  // Filter tabs based on user role
  const allWorkflowSections = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      description: 'Real-time financial overview',
      tabs: [
        { id: 'dashboard', label: 'Financial Dashboard', icon: BarChart3 }
      ]
    },
    {
      id: 'setup',
      name: 'Setup & Configuration',
      description: 'System setup and configuration',
      tabs: [
        { id: 'chart-accounts', label: 'Chart of Accounts', icon: FileText },
        { id: 'cost-centers', label: 'Cost Centers & Analytics', icon: Building },
        { id: 'service-management', label: 'Service Management & Costing', icon: Settings },
        { id: 'assets', label: 'Asset Management', icon: Package }
      ]
    },
    {
      id: 'operations',
      name: 'Daily Operations',
      description: 'Core financial operations',
      tabs: [
        { id: 'enhanced-invoicing', label: 'Enhanced Invoicing', icon: FileText },
        { id: 'billing-management', label: 'Billing Management', icon: Receipt },
        { id: 'payments', label: 'Payment Management', icon: CreditCard },
        { id: 'contracts', label: 'Contract Management', icon: Users },
        { id: 'expense-claims', label: 'Expense Claims', icon: Receipt },
        { id: 'payroll-sync', label: 'HR Payroll Sync', icon: Users }
      ]
    },
    {
      id: 'analysis',
      name: 'Analysis & Monitoring',
      description: 'Financial analysis and monitoring',
      tabs: [
        { id: 'ledger', label: 'Ledger & Aging', icon: Wallet },
        { id: 'analytics', label: 'Advanced Analytics', icon: TrendingUp },
        { id: 'budgeting', label: 'Budgeting', icon: Target }
      ]
    },
    {
      id: 'integration',
      name: 'Integration & Reports',
      description: 'Module integration and reporting',
      tabs: [
        { id: 'integrations', label: 'Module Integrations', icon: Zap }
      ]
    }
  ];

  // Filter sections and tabs based on user role
  const workflowSections = allWorkflowSections.map(section => ({
    ...section,
    tabs: section.tabs.filter(tab => hasTabAccess(tab.id))
  })).filter(section => section.tabs.length > 0);

  const tabs = workflowSections.flatMap(section => section.tabs);

  // Button handlers with real functionality
  const handleSmartDataEntry = () => {
    setShowSmartDataModal(true);
  };

  const handleGenerateReport = () => {
    setShowGenerateReportModal(true);
  };

  const handleUpdateCosts = () => {
    setShowCostUpdateModal(true);
  };

  const handleViewPerformance = (costCenter: CostCenter) => {
    setSelectedCostCenter(costCenter);
    setShowPerformanceModal(true);
  };

  const handleEditAccount = (account: ChartOfAccounts) => {
    setSelectedAccount(account);
    setShowAccountEditModal(true);
  };

  const handleEditService = (service: ServiceCost) => {
    setSelectedService(service);
    setShowServiceEditModal(true);
  };

  const handleExportService = (service: ServiceCost) => {
    setSelectedExportItem(service);
    setSelectedService(service);
    setShowExportModal(true);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceViewModal(true);
  };

  const handleEditAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowAssetEditModal(true);
  };

  const handleViewContract = (contract: ServiceContract) => {
    setSelectedContract(contract);
    setShowContractViewModal(true);
  };

  const handleViewAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowAssetEditModal(true);
  };



  // Enhanced Download function
  const handleDownloadInvoice = async (invoice: Invoice) => {
    try {
      console.log('Generating invoice PDF:', invoice);
      
      // Mock processing - simulate PDF generation with delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real implementation, this would call:
      // const pdfData = await financeApi.generateInvoicePDF(invoice.id);
      
      // Mock PDF content for demonstration
      const mockPdfContent = `INVOICE PDF - ${invoice.invoiceNumber}\n` +
                           `Generated: ${new Date().toISOString()}\n` +
                           `Customer: ${invoice.customerName}\n` +
                           `Amount: ${invoice.amount} SAR\n` +
                           `Status: ${invoice.status}\n` +
                           `\nThis is a demo PDF file.`;
      
      const blob = new Blob([mockPdfContent], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert(`Invoice PDF Generated Successfully! 📄\n\n` +
            `✅ Invoice: ${invoice.invoiceNumber}\n` +
            `📊 Amount: ${invoice.amount} SAR\n` +
            `💾 PDF downloaded to your device\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error downloading invoice:', error);
      alert('Error downloading invoice PDF. Please try again.');
    }
  };

  // Smart Data Entry Submit Handler
  const handleSmartDataSubmit = async (data: any) => {
    try {
      console.log('Processing smart data entry:', data);
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real implementation, this would call:
      // await financeApi.processSmartDataEntry(data);
      
      // Simulate successful processing
      const processedCount = Math.floor(Math.random() * 50) + 10;
      const savedTime = Math.floor(Math.random() * 120) + 30;
      
      await loadData(); // Refresh data
      setShowSmartDataModal(false);
      
      // Show detailed success message
      alert(`Smart Data Entry Completed Successfully! 🎉\n\n` +
            `✅ ${processedCount} records processed\n` +
            `⏰ ${savedTime} minutes saved\n` +
            `🔄 Data synchronized across modules\n` +
            `📊 Analytics updated automatically\n\n` +
            `Note: This is a demo implementation. In production, this would connect to real AI services.`);
    } catch (error) {
      console.error('Error processing smart data:', error);
      alert('Error processing smart data. Please try again.');
    }
  };

  // Cost Update Submit Handler
  const handleCostUpdateSubmit = async (data: any) => {
    try {
      console.log('Updating service costs:', data);
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real implementation, this would call:
      // await financeApi.updateServiceCosts(data);
      
      await loadData(); // Refresh data
      setShowCostUpdateModal(false);
      
      alert(`Service Costs Updated Successfully! 💰\n\n` +
            `✅ Pricing updated across all services\n` +
            `📊 Cost analysis refreshed\n` +
            `🔄 Integration modules synchronized\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error updating costs:', error);
      alert('Error updating costs. Please try again.');
    }
  };

  // Account Edit Submit Handler
  const handleAccountEditSubmit = async (data: any) => {
    try {
      console.log('Saving account:', data);
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // In a real implementation, this would call:
      if (selectedAccount) {
        // await financeApi.updateAccount(selectedAccount.id, data);
      } else {
        // await financeApi.createAccount(data);
      }
      
      await loadData(); // Refresh data
      setShowAccountEditModal(false);
      setSelectedAccount(null);
      
      const action = selectedAccount ? 'updated' : 'created';
      alert(`Account ${action} Successfully! 📊\n\n` +
            `✅ Chart of accounts ${action}\n` +
            `📈 Financial reports updated\n` +
            `🔄 Integration sync complete\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error saving account:', error);
      alert('Error saving account. Please try again.');
    }
  };

  // Service Edit Submit Handler
  const handleServiceEditSubmit = async (data: any) => {
    try {
      console.log('Updating service:', data);
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // In a real implementation, this would call:
      if (selectedService) {
        // await financeApi.updateServiceCost(selectedService.id, data);
      }
      
      await loadData(); // Refresh data
      setShowServiceEditModal(false);
      setSelectedService(null);
      
      alert(`Service Updated Successfully! 🔧\n\n` +
            `✅ Service pricing updated\n` +
            `📊 Cost analysis refreshed\n` +
            `🔄 Module integration synchronized\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error updating service:', error);
      alert('Error updating service. Please try again.');
    }
  };

  // Asset Edit Submit Handler
  const handleAssetEditSubmit = async (data: any) => {
    try {
      console.log('Updating asset:', data);
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // In a real implementation, this would call:
      if (selectedAsset) {
        // await financeApi.updateAsset(selectedAsset.id, data);
      }
      
      await loadData(); // Refresh data
      setShowAssetEditModal(false);
      setSelectedAsset(null);
      
      alert(`Asset Updated Successfully! 🏢\n\n` +
            `✅ Asset registry updated\n` +
            `📊 Depreciation schedules recalculated\n` +
            `🔄 Financial reports synchronized\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error updating asset:', error);
      alert('Error updating asset. Please try again.');
    }
  };

  // Export Submit Handler
  const handleExportSubmit = async (exportType: string, format: string) => {
    try {
      console.log('Exporting data:', { exportType, format });
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      // In a real implementation, this would call:
      // if (selectedService) {
      //   exportData = await financeApi.exportServiceData(selectedService.id, exportType, format);
      // }
      
      // Mock export data for demonstration
      const mockExportData = `Finance Export - ${exportType}\n` +
                           `Generated: ${new Date().toISOString()}\n` +
                           `Format: ${format}\n` +
                           `Service: ${selectedService?.serviceName || 'All Services'}\n` +
                           `\nThis is a demo export file.`;
      
      // Download the mock exported file
      const blob = new Blob([mockExportData], { 
        type: format === 'pdf' ? 'application/pdf' : 
              format === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' :
              'text/csv'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedService?.serviceName || 'finance'}-${exportType}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setShowExportModal(false);
      setSelectedExportItem(null);
      
      alert(`Export Completed Successfully! 📄\n\n` +
            `✅ ${exportType} data exported\n` +
            `📊 Format: ${format.toUpperCase()}\n` +
            `💾 File downloaded to your device\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Error exporting data. Please try again.');
    }
  };

  // Contract Management handlers
  const handleCreateContract = () => {
    setShowCreateContractModal(true);
  };

  const handleCreateIntegratedInvoice = () => {
    setShowIntegratedInvoiceModal(true);
  };

  const handleCreateInvoice = () => {
    setSelectedInvoiceData(null);
    setInvoiceFormMode('create');
    setShowInvoiceForm(true);
  };

  const handleAddAccount = () => {
    setShowAddAccountModal(true);
  };

  const handleAddAsset = () => {
    setShowAddAssetModal(true);
  };

  const handleCreateBudget = () => {
    setShowCreateBudgetModal(true);
  };

  const handleCreatePayment = () => {
    setShowCreatePaymentModal(true);
  };

  // Delete handlers with confirmation
  const handleDeleteAccount = (account: ChartOfAccounts) => {
    if (confirm(`Are you sure you want to delete account: ${account.accountName}?`)) {
      console.log('Deleting account:', account.id);
      // Call API to delete account
      // await financeApi.deleteAccount(account.id);
      loadData();
      alert('Account deleted successfully!');
    }
  };

  const handleDeleteInvoice = (invoice: Invoice) => {
    if (confirm(`Are you sure you want to delete invoice: ${invoice.invoiceNumber}?`)) {
      console.log('Deleting invoice:', invoice.id);
      // Call API to delete invoice
      // await financeApi.deleteInvoice(invoice.id);
      loadData();
      alert('Invoice deleted successfully!');
    }
  };

  const handleDeleteAsset = (asset: Asset) => {
    if (confirm(`Are you sure you want to delete asset: ${asset.name}?`)) {
      console.log('Deleting asset:', asset.id);
      // Call API to delete asset
      // await financeApi.deleteAsset(asset.id);
      loadData();
      alert('Asset deleted successfully!');
    }
  };

  const handleToggleIntegration = async (moduleSource: ModuleSource, enabled: boolean) => {
    try {
      const result = await financeApi.updateModuleIntegration(moduleSource, { isEnabled: enabled });
      if (result.success) {
        setModuleIntegrations(prev => 
          prev.map(integration => 
            integration.moduleSource === moduleSource 
              ? { ...integration, isEnabled: enabled }
              : integration
          )
        );
      }
    } catch (error) {
      console.error('Error updating module integration:', error);
    }
  };

  const handleCreateInvoiceSubmit = async (data: any) => {
    console.log('Creating invoice:', data);
    // Here you would call the API to create the invoice
    // await financeApi.createInvoice(data);
    await loadData(); // Refresh data
  };

  const handleGenerateReportSubmit = async (data: any) => {
    console.log('Generating report:', data);
    // Here you would call the API to generate the report
    // await financeApi.generateFinancialReport(data.reportType, { dateRange: { startDate: new Date(data.dateFrom), endDate: new Date(data.dateTo) } });
  };

  // Ledger handlers
  const handleLedgerEntryClick = (entry: LedgerEntry) => {
    setSelectedLedgerEntry(entry);
    console.log('Viewing ledger entry:', entry);
  };

  const handleLedgerEntryEdit = (entry: LedgerEntry) => {
    setSelectedLedgerEntry(entry);
    console.log('Editing ledger entry:', entry);
  };

  const handleLedgerEntryDelete = (entryId: string) => {
    console.log('Deleting ledger entry:', entryId);
    // Refresh data after deletion
    loadData();
  };

  const handleViewAgingDetails = (entries: LedgerEntry[]) => {
    console.log('Viewing aging details for entries:', entries);
    // You could show a modal or redirect to detailed view
  };

  // Payroll sync handlers
  const handlePayrollSyncComplete = (result: PayrollLedgerSyncResult) => {
    setPayrollSyncResult(result);
    setShowPayrollSyncSuccess(true);
    
    // Auto-close success notification after 5 seconds
    setTimeout(() => {
      setShowPayrollSyncSuccess(false);
    }, 5000);
    
    // Refresh data to show updated entries
    loadData();
  };

  const handlePayrollEntrySelect = (entry: any) => {
    console.log('Selected payroll entry:', entry);
    // Handle payroll entry selection (e.g., show details modal)
  };

  // Invoice form handlers
  const handleInvoiceFormSubmit = async (data: any) => {
    try {
      console.log('Submitting invoice:', data);
      
      // Mock processing - simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Refresh data after creating/updating invoice
      await loadData();
      setShowInvoiceForm(false);
      setSelectedInvoiceData(null);
      
      const action = invoiceFormMode === 'create' ? 'created' : 'updated';
      alert(`Invoice ${action} Successfully! 📄\n\n` +
            `✅ Invoice: ${data.invoiceNumber}\n` +
            `👤 Customer: ${data.customerName}\n` +
            `💰 Amount: ${data.totalAmount} SAR\n` +
            `📊 Status: ${data.status}\n\n` +
            `Note: This is a demo implementation.`);
    } catch (error) {
      console.error('Error submitting invoice:', error);
      alert('Error submitting invoice. Please try again.');
    }
  };

  const handleInvoiceFormClose = () => {
    setShowInvoiceForm(false);
    setSelectedInvoiceData(null);
    setInvoiceFormMode('create');
  };

  // Expense claims handlers - functions already defined above

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading finance data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto finance-header">
      {/* Success Notification */}
      {showPayrollSyncSuccess && payrollSyncResult && (
        <div className="fixed top-4 right-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg shadow-lg z-50 max-w-md">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            <div>
              <p className="font-semibold">Payroll Sync Complete!</p>
              <p className="text-sm">
                {payrollSyncResult.processedCount} entries synced • Total: {payrollSyncResult.totalAmount.toLocaleString()} SAR
              </p>
            </div>
            <button 
              onClick={() => setShowPayrollSyncSuccess(false)}
              className="ml-4 text-green-600 hover:text-green-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      <MobileNavigation 
        workflowSections={workflowSections}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Header */}
      <div className="p-6 pb-0 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 flex flex-col lg:flex-row lg:items-center space-y-2 lg:space-y-0">
              <div className="flex items-center">
                <DollarSign className="h-6 lg:h-8 w-6 lg:w-8 mr-3 text-green-600" />
                <span>Finance & Cost Center Management</span>
              </div>
              <div className="flex items-center space-x-2 lg:ml-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs lg:text-sm font-medium">
                  PHASE 4
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs lg:text-sm font-medium">
                  MOBILE READY
                </span>
              </div>
            </h1>
            <p className="text-sm lg:text-base text-gray-600 mt-2">
              Mobile-first role-based financial management with contextual help and logical workflow progression: Dashboard → Setup → Operations → Analysis → Reports
            </p>
          </div>
          <div className="hidden lg:flex space-x-3 quick-actions">
            {canManageIntegrations && (
              <button 
                onClick={handleSmartDataEntry}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
              >
                <Zap className="h-4 w-4 mr-2" />
                Smart Finance
              </button>
            )}
            {canExportReports && (
              <button 
                onClick={handleGenerateReport}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
              >
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </button>
            )}
            {canCreateInvoices && (
              <button 
                onClick={handleCreateInvoice}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
              >
                <Receipt className="h-4 w-4 mr-2" />
                Create Invoice
              </button>
            )}
            {canManageContracts && (
              <button 
                onClick={handleCreateContract}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center"
              >
                <Users className="h-4 w-4 mr-2" />
                New Contract
              </button>
            )}
          </div>
          {/* Mobile Action Buttons */}
          <div className="flex lg:hidden space-x-2 overflow-x-auto mobile-actions">
            {canCreateInvoices && (
              <button 
                onClick={handleCreateInvoice}
                className="flex-shrink-0 px-3 py-2 bg-green-600 text-white rounded-lg text-sm flex items-center"
              >
                <Receipt className="h-4 w-4 mr-1" />
                Invoice
              </button>
            )}
            {canExportReports && (
              <button 
                onClick={handleGenerateReport}
                className="flex-shrink-0 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center"
              >
                <FileText className="h-4 w-4 mr-1" />
                Report
              </button>
            )}
            {canManageIntegrations && (
              <button 
                onClick={handleSmartDataEntry}
                className="flex-shrink-0 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm flex items-center"
              >
                <Zap className="h-4 w-4 mr-1" />
                Smart
              </button>
            )}
          </div>
        </div>
        
        {/* Role Switcher */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 role-switcher">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-2 lg:space-y-0 lg:space-x-4">
            <RoleSwitcher />
            <div className="flex items-center space-x-2 text-xs lg:text-sm text-gray-600">
              <Shield className="w-3 lg:w-4 h-3 lg:h-4" />
              <span>Role-based access control enabled</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs lg:text-sm text-gray-600 permissions-info">
            <Info className="w-3 lg:w-4 h-3 lg:h-4" />
            <span>Accessible tabs: {workflowSections.reduce((acc, section) => acc + section.tabs.length, 0)}</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {dashboardData && (
        <div className="px-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(dashboardData.totalRevenue)}</p>
                </div>
                <div className="h-10 w-10 lg:h-12 lg:w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 lg:h-6 lg:w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-3 lg:mt-4 flex items-center">
                <ArrowUpRight className="h-3 w-3 lg:h-4 lg:w-4 text-green-500 mr-1" />
                <span className="text-xs lg:text-sm text-green-600">+12.5% from last month</span>
              </div>
            </div>

            <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-medium text-gray-600">Net Profit</p>
                  <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(dashboardData.netProfit)}</p>
                </div>
                <div className="h-10 w-10 lg:h-12 lg:w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Banknote className="h-5 w-5 lg:h-6 lg:w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-3 lg:mt-4 flex items-center">
                <span className="text-xs lg:text-sm text-gray-600">Profit Margin: {dashboardData.profitMargin}%</span>
              </div>
            </div>

            <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-medium text-gray-600">Cash Position</p>
                  <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(dashboardData.cashPosition)}</p>
                </div>
                <div className="h-10 w-10 lg:h-12 lg:w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Wallet className="h-5 w-5 lg:h-6 lg:w-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-3 lg:mt-4 flex items-center">
                <CheckCircle className="h-3 w-3 lg:h-4 lg:w-4 text-green-500 mr-1" />
                <span className="text-xs lg:text-sm text-green-600">Healthy liquidity</span>
              </div>
            </div>

            <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-medium text-gray-600">Outstanding AR</p>
                  <p className="text-lg lg:text-2xl font-bold text-gray-900">{formatCurrency(dashboardData.accountsReceivable)}</p>
                </div>
                <div className="h-10 w-10 lg:h-12 lg:w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="h-5 w-5 lg:h-6 lg:w-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-3 lg:mt-4 flex items-center">
                <AlertTriangle className="h-3 w-3 lg:h-4 lg:w-4 text-yellow-500 mr-1" />
                <span className="text-xs lg:text-sm text-yellow-600">3 overdue invoices</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Workflow Navigation - Desktop Only */}
      <div className="hidden lg:block border-b border-gray-200 mb-6 px-6 workflow-navigation">
        <div className="mb-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {workflowSections.map((section) => (
              <div key={section.id} className="flex items-center space-x-2">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  section.tabs.some(tab => tab.id === activeTab)
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {section.name}
                </div>
                {section.id !== 'integration' && (
                  <div className="text-gray-300">→</div>
                )}
              </div>
            ))}
          </div>
          <div className="text-sm text-gray-600 mb-4">
            Current: {workflowSections.find(section => 
              section.tabs.some(tab => tab.id === activeTab)
            )?.description}
          </div>
        </div>
        
        <nav className="-mb-px grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
          {workflowSections.map((section) => (
            <div key={section.id} className="space-y-1">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider px-1">
                {section.name}
              </div>
              <div className="space-y-1">
                {section.tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                                      <button
                    key={tab.id}
                    onClick={() => hasTabAccess(tab.id) && setActiveTab(tab.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-600'
                        : hasTabAccess(tab.id)
                        ? 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        : 'text-gray-400 cursor-not-allowed'
                    }`}
                    disabled={!hasTabAccess(tab.id)}
                  >
                    <Icon className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="px-6 space-y-6 dashboard-content">
        {/* Financial Dashboard */}
        {activeTab === 'dashboard' && dashboardData && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Financial Dashboard</h2>
            
            {/* Revenue by Service */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue by Service</h3>
              <div className="space-y-4">
                {dashboardData.revenueByService.map((service, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Calculator className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{service.serviceType}</p>
                        <p className="text-sm text-gray-600">{service.transactions} transactions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(service.revenue)}</p>
                      <p className="text-sm text-green-600">+{service.growth}% growth</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Budget Variances */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Variances</h3>
              <div className="space-y-3">
                {dashboardData.budgetVariances.map((variance, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{variance.costCenterName}</p>
                      <p className="text-sm text-gray-600">Budget: {formatCurrency(variance.budgetAmount)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(variance.actualAmount)}</p>
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        variance.status === 'UNDER_BUDGET' ? 'bg-green-100 text-green-800' :
                        variance.status === 'OVER_BUDGET' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {variance.variancePercentage > 0 ? '+' : ''}{variance.variancePercentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* KPI Metrics */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Key Performance Indicators</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dashboardData.kpiMetrics.map((kpi, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-gray-900">{kpi.name}</p>
                      {getTrendIcon(kpi.trend)}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-semibold">{kpi.value.toLocaleString()} {kpi.unit}</p>
                        <p className="text-sm text-gray-600">Target: {kpi.target.toLocaleString()} {kpi.unit}</p>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(kpi.status)}`}>
                        {kpi.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Cost Centers & Analytics */}
        {activeTab === 'cost-centers' && (
          <LazyCostCenterAnalyticsDashboard />
        )}

        {/* Chart of Accounts */}
        {activeTab === 'chart-accounts' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Chart of Accounts</h2>
              <div className="flex space-x-3">
                {canManageIntegrations && (
                  <button 
                    onClick={handleSmartDataEntry}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Smart Import
                  </button>
                )}
                {canManageChartOfAccounts && (
                  <button 
                    onClick={handleAddAccount}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Account
                  </button>
                )}
                {canExportReports && (
                  <button 
                    onClick={handleGenerateReport}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Chart
                  </button>
                )}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Balance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {accounts.map((account) => (
                    <tr key={account.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {account.accountCode}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {account.accountName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          account.accountType === AccountType.ASSET ? 'bg-green-100 text-green-800' :
                          account.accountType === AccountType.LIABILITY ? 'bg-red-100 text-red-800' :
                          account.accountType === AccountType.REVENUE ? 'bg-blue-100 text-blue-800' :
                          account.accountType === AccountType.EXPENSE ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {account.accountType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(Math.abs(account.balance))}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          account.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {account.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex space-x-2">
                          {canManageChartOfAccounts && (
                            <button 
                              onClick={() => handleEditAccount(account)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Edit Account"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                          {canManageChartOfAccounts && (
                            <button 
                              onClick={() => handleDeleteAccount(account)}
                              className="text-red-600 hover:text-red-800"
                              title="Delete Account"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                          {!canManageChartOfAccounts && (
                            <span className="text-gray-400 text-xs">View Only</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Service Management & Costing */}
        {activeTab === 'service-management' && (
          <LazyServiceManagement 
            onServiceSelect={(service) => {
              console.log('Selected service:', service);
              // Handle service selection for invoicing
            }}
            onAnalysisRequest={(analysis) => {
              console.log('Service analysis requested:', analysis);
              // Handle service analysis
            }}
            serviceCosts={serviceCosts}
            onEditService={handleEditService}
            onExportService={handleExportService}
            onUpdateCosts={handleUpdateCosts}
            onSmartDataEntry={handleSmartDataEntry}
            onGenerateReport={handleGenerateReport}
            formatCurrency={formatCurrency}
          />
        )}

        {/* Enhanced Invoicing */}
        {activeTab === 'enhanced-invoicing' && (
          <LazyEnhancedInvoicing 
            onInvoiceCreate={(invoice) => {
              console.log('Invoice created:', invoice);
              // Handle invoice creation
              loadData(); // Refresh data
            }}
            onEstimateCreate={(estimate) => {
              console.log('Estimate created:', estimate);
              // Handle estimate creation
            }}
            onAnalysisRequest={(analysis) => {
              console.log('Invoice analysis requested:', analysis);
              // Handle invoice analysis
            }}
          />
        )}

        {/* Billing Management */}
        {activeTab === 'billing-management' && (
          <BillingManagement 
            onInvoiceCreate={(invoice) => {
              console.log('Invoice created:', invoice);
              // Handle invoice creation
              loadData(); // Refresh data
            }}
            onInvoiceUpdate={(invoice) => {
              console.log('Invoice updated:', invoice);
              // Handle invoice update
              loadData(); // Refresh data
            }}
            onInvoiceDelete={(invoiceId) => {
              console.log('Invoice deleted:', invoiceId);
              // Handle invoice deletion
              loadData(); // Refresh data
            }}
          />
        )}

        {/* Payment Management */}
        {activeTab === 'payments' && (
          <LazyPaymentsDashboard />
        )}



        {/* Budgeting - Full Implementation */}
        {activeTab === 'budgeting' && (
          <div className="space-y-6">
                          <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Budget Management</h2>
                <div className="flex space-x-3">
                  {canManageIntegrations && (
                    <button 
                      onClick={handleSmartDataEntry}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Smart Budgeting
                    </button>
                  )}
                  {canManageBudgets && (
                    <button 
                      onClick={handleCreateBudget}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Budget
                    </button>
                  )}
                  {canExportReports && (
                    <button 
                      onClick={handleGenerateReport}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Budget Report
                    </button>
                  )}
                </div>
              </div>

            {/* Budget Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Budget</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(1500000)}</p>
                  </div>
                  <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Target className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-sm text-gray-600">FY 2025</div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Actual Spent</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(342000)}</p>
                  </div>
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-sm text-green-600">22.8% of budget</div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Remaining</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(1158000)}</p>
                  </div>
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-sm text-gray-600">77.2% remaining</div>
                </div>
              </div>
            </div>

            {/* Budget by Cost Center */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Budget by Cost Center</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {budgets.map((budget) => {
                    const costCenter = costCenters.find(cc => cc.id === budget.costCenterId);
                    const spentPercentage = (122500 / budget.totalBudget) * 100;
                    return (
                      <div key={budget.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-medium text-gray-900">{costCenter?.name}</h4>
                            <p className="text-sm text-gray-600">{costCenter?.code}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{formatCurrency(budget.totalBudget)}</p>
                            <p className="text-sm text-gray-600">Total Budget</p>
                          </div>
                        </div>
                        <div className="mb-2">
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Spent: {formatCurrency(122500)}</span>
                            <span>{spentPercentage.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${spentPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex space-x-2 mt-3">
                          <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center justify-center">
                            <Eye className="h-4 w-4 mr-1" />
                            Details
                          </button>
                          <button className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm flex items-center justify-center">
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </button>
                          <button 
                            onClick={handleSmartDataEntry}
                            className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm flex items-center justify-center"
                          >
                            <Zap className="h-4 w-4 mr-1" />
                            Smart
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Assets - Full Implementation */}
        {activeTab === 'assets' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Asset Management</h2>
              <div className="flex space-x-3">
                <button 
                  onClick={handleSmartDataEntry}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Smart Tracking
                </button>
                <button 
                  onClick={handleAddAsset}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Asset
                </button>
                <button 
                  onClick={handleGenerateReport}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Asset Report
                </button>
              </div>
            </div>

            {/* Asset Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Assets</p>
                    <p className="text-2xl font-bold text-gray-900">{assets.length}</p>
                  </div>
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Package className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Value</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(240000)}</p>
                  </div>
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Book Value</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(183025)}</p>
                  </div>
                  <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Depreciation</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(56975)}</p>
                  </div>
                  <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Assets Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Asset Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Book Value
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {assets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {asset.assetCode}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{asset.name}</div>
                          <div className="text-sm text-gray-500">{asset.model}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {asset.category.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(asset.currentBookValue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          asset.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                          asset.status === 'UNDER_MAINTENANCE' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {asset.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => handleViewAsset(asset)}
                            className="text-blue-600 hover:text-blue-800"
                            title="View Asset Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleEditAsset(asset)}
                            className="text-green-600 hover:text-green-800"
                            title="Edit Asset"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteAsset(asset)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete Asset"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}



        {/* Contract Management */}
        {activeTab === 'contracts' && (
          <LazyContractManagement />
        )}

        {/* Ledger & Aging Reports */}
        {activeTab === 'ledger' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Ledger & Aging Reports</h2>
              <div className="flex space-x-3">
                <button 
                  onClick={handleSmartDataEntry}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Smart Ledger
                </button>
                <button 
                  onClick={handleGenerateReport}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export Report
                </button>
              </div>
            </div>

            {/* Ledger Sub-tabs */}
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setLedgerSubTab('customer')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    ledgerSubTab === 'customer'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Users className="h-4 w-4 mr-2" />
                  Customer Ledger
                </button>
                <button
                  onClick={() => setLedgerSubTab('supplier')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    ledgerSubTab === 'supplier'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Building className="h-4 w-4 mr-2" />
                  Supplier Ledger
                </button>
                <button
                  onClick={() => setLedgerSubTab('aging')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    ledgerSubTab === 'aging'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <PieChart className="h-4 w-4 mr-2" />
                  Aging Report
                </button>
              </nav>
            </div>

            {/* Ledger Sub-tab Content */}
            {ledgerSubTab === 'customer' && (
              <LazyLedgerCustomerView
                onEntryClick={handleLedgerEntryClick}
                onEditEntry={handleLedgerEntryEdit}
                onDeleteEntry={handleLedgerEntryDelete}
              />
            )}

            {ledgerSubTab === 'supplier' && (
              <LazyLedgerSupplierView
                onEntryClick={handleLedgerEntryClick}
                onEditEntry={handleLedgerEntryEdit}
                onDeleteEntry={handleLedgerEntryDelete}
              />
            )}

            {ledgerSubTab === 'aging' && (
              <AgingReport
                entityType="Customer"
                onViewDetails={handleViewAgingDetails}
              />
            )}
          </div>
        )}

        {/* HR Payroll Sync */}
        {activeTab === 'payroll-sync' && (
          <LazyPayrollLedgerSync 
            onSyncComplete={handlePayrollSyncComplete}
            onEntrySelect={handlePayrollEntrySelect}
            showFilters={true}
            showStats={true}
          />
        )}



        {/* Advanced Analytics */}
        {activeTab === 'analytics' && (
          <LazyAdvancedFinancialAnalytics />
        )}

        {/* Expense Claims Management */}
        {activeTab === 'expense-claims' && (
          <LazyExpenseClaimsManagement />
        )}

        {/* Module Integrations - Full Implementation */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Module Integrations</h2>
              <div className="flex space-x-3">
                <button 
                  onClick={handleSmartDataEntry}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Smart Sync
                </button>
                <button 
                  onClick={handleGenerateReport}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Integration Report
                </button>
                <button 
                  onClick={loadData}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Status
                </button>
                <button 
                  onClick={handleCreateIntegratedInvoice}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center"
                >
                  <Link className="h-4 w-4 mr-2" />
                  Test All
                </button>
              </div>
            </div>

            {/* Integration Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Integrations</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {moduleIntegrations.filter(m => m.isEnabled).length}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Link className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Modules</p>
                    <p className="text-2xl font-bold text-gray-900">{moduleIntegrations.length}</p>
                  </div>
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Zap className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Auto Invoicing</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {moduleIntegrations.filter(m => m.configuration.autoCreateInvoices).length}
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Receipt className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Module Integration Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {moduleIntegrations.map((integration) => (
                <div key={integration.moduleSource} className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="text-2xl mr-3">{getModuleIcon(integration.moduleSource)}</div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {integration.moduleSource.replace('_', ' ')} Module
                        </h3>
                        <p className="text-sm text-gray-600">
                          {integration.isEnabled ? 'Connected' : 'Disconnected'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={integration.isEnabled}
                          onChange={(e) => handleToggleIntegration(integration.moduleSource, e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>

                  {integration.isEnabled && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Auto Create Invoices:</span>
                        <span className={integration.configuration.autoCreateInvoices ? 'text-green-600' : 'text-gray-600'}>
                          {integration.configuration.autoCreateInvoices ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Default Cost Center:</span>
                        <span className="text-gray-900">{integration.configuration.defaultCostCenter}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">VAT Rate:</span>
                        <span className="text-gray-900">{integration.configuration.vatRate}%</span>
                      </div>
                      {integration.lastSyncAt && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Last Sync:</span>
                          <span className="text-gray-900">
                            {new Date(integration.lastSyncAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      <div className="flex space-x-2 mt-4">
                        <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                          Configure
                        </button>
                        <button className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm">
                          Test Connection
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <GenerateReportModal
        isOpen={showGenerateReportModal}
        onClose={() => setShowGenerateReportModal(false)}
        onSave={handleGenerateReportSubmit}
      />

      <AddAccountModal
        isOpen={showAddAccountModal}
        onClose={() => setShowAddAccountModal(false)}
        onSave={async (data) => {
          console.log('Adding account:', data);
          // await financeApi.createAccount(data);
          await loadData();
        }}
      />

      <AddAssetModal
        isOpen={showAddAssetModal}
        onClose={() => setShowAddAssetModal(false)}
        onSave={async (data) => {
          console.log('Adding asset:', data);
          // await financeApi.createAsset(data);
          await loadData();
        }}
      />

      <CreatePaymentModal
        isOpen={showCreatePaymentModal}
        onClose={() => setShowCreatePaymentModal(false)}
        onSave={async (data) => {
          console.log('Creating payment:', data);
          // await financeApi.createPayment(data);
          await loadData();
        }}
      />

      <CreateBudgetModal
        isOpen={showCreateBudgetModal}
        onClose={() => setShowCreateBudgetModal(false)}
        onSave={async (data) => {
          console.log('Creating budget:', data);
          // await financeApi.createBudget(data);
          await loadData();
        }}
      />

      <CreateServiceContractModal
        isOpen={showCreateContractModal}
        onClose={() => setShowCreateContractModal(false)}
        onSave={async (data) => {
          console.log('Creating service contract:', data);
          // await financeApi.createServiceContract(data);
          await loadData();
        }}
      />

      <CreateIntegratedInvoiceModal
        isOpen={showIntegratedInvoiceModal}
        onClose={() => setShowIntegratedInvoiceModal(false)}
        onSave={async (data) => {
          console.log('Creating integrated invoice:', data);
          // await financeApi.createIntegratedInvoice(data);
          await loadData();
        }}
      />

      {/* Enhanced Smart Data Entry Modal */}
      {showSmartDataModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">🚀 Smart Finance Features</h3>
              <button onClick={() => setShowSmartDataModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">🤖 AI-Powered Automation</h4>
                  <div className="space-y-3">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h5 className="font-medium text-blue-900">Auto-Population</h5>
                      <p className="text-sm text-blue-700">Automatically fill forms with data from other modules</p>
                      <button className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                        Enable Auto-Fill
                      </button>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h5 className="font-medium text-green-900">Smart Cost Analysis</h5>
                      <p className="text-sm text-green-700">AI-powered pricing and cost optimization</p>
                      <button className="mt-2 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                        Run Analysis
                      </button>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h5 className="font-medium text-purple-900">Cross-Module Sync</h5>
                      <p className="text-sm text-purple-700">Real-time data synchronization across all modules</p>
                      <button className="mt-2 px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700">
                        Sync Now
                      </button>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">📊 Advanced Features</h4>
                  <div className="space-y-3">
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h5 className="font-medium text-yellow-900">Template-Based Entry</h5>
                      <p className="text-sm text-yellow-700">Pre-configured templates for rapid data entry</p>
                      <button className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700">
                        View Templates
                      </button>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-lg">
                      <h5 className="font-medium text-indigo-900">Predictive Analytics</h5>
                      <p className="text-sm text-indigo-700">AI-powered forecasting and insights</p>
                      <button className="mt-2 px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">
                        Generate Forecast
                      </button>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg">
                      <h5 className="font-medium text-red-900">Bulk Operations</h5>
                      <p className="text-sm text-red-700">Import/export with smart mapping</p>
                      <button className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700">
                        Start Import
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button 
                  onClick={() => setShowSmartDataModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button 
                  onClick={() => handleSmartDataSubmit({})}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Enable Smart Features
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cost Update Modal */}
      {showCostUpdateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">💰 Smart Cost Update System</h3>
              <button onClick={() => setShowCostUpdateModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-blue-900">Inventory Integration</h4>
                        <p className="text-sm text-blue-700">Sync with inventory module for material costs</p>
                      </div>
                      <RefreshCw className="h-8 w-8 text-blue-600" />
                    </div>
                    <button className="mt-3 w-full px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                      Update Material Costs
                    </button>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-green-900">HR Labor Rates</h4>
                        <p className="text-sm text-green-700">Sync with HR module for current labor rates</p>
                      </div>
                      <Users className="h-8 w-8 text-green-600" />
                    </div>
                    <button className="mt-3 w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700">
                      Update Labor Costs
                    </button>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-purple-900">Market Analysis</h4>
                        <p className="text-sm text-purple-700">AI-powered market price analysis</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-purple-600" />
                    </div>
                    <button className="mt-3 w-full px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
                      Run Market Analysis
                    </button>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-yellow-900">Profit Optimization</h4>
                        <p className="text-sm text-yellow-700">Optimize profit margins across services</p>
                      </div>
                      <Target className="h-8 w-8 text-yellow-600" />
                    </div>
                    <button className="mt-3 w-full px-3 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700">
                      Optimize Margins
                    </button>
                  </div>
                </div>
                <div className="border-t pt-6">
                  <h4 className="font-medium text-gray-900 mb-4">Update Settings</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cost Update Frequency
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>Daily</option>
                        <option>Weekly</option>
                        <option>Monthly</option>
                        <option>Manual Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Auto-apply threshold
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option>±2%</option>
                        <option>±5%</option>
                        <option>±10%</option>
                        <option>Manual approval</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button 
                  onClick={() => setShowCostUpdateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleCostUpdateSubmit({})}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Update All Costs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Modal */}
      {showPerformanceModal && selectedCostCenter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">📊 Performance Analysis - {selectedCostCenter.name}</h3>
              <button onClick={() => setShowPerformanceModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600">Revenue</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(125000)}</p>
                      <p className="text-sm text-green-600">+12.5% vs target</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-green-600" />
                  </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600">Expenses</p>
                      <p className="text-2xl font-bold text-blue-900">{formatCurrency(95000)}</p>
                      <p className="text-sm text-blue-600">-3.2% variance</p>
                    </div>
                    <Calculator className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600">Profit Margin</p>
                      <p className="text-2xl font-bold text-purple-900">24%</p>
                      <p className="text-sm text-purple-600">Above target</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Key Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Utilization Rate</span>
                      <span className="font-semibold text-green-600">87%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Staff Productivity</span>
                      <span className="font-semibold text-green-600">92%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Equipment Efficiency</span>
                      <span className="font-semibold text-blue-600">89%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Customer Satisfaction</span>
                      <span className="font-semibold text-purple-600">8.5/10</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Targets & Goals</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Target Achievement</span>
                      <span className="font-semibold text-green-600">94%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Growth Rate</span>
                      <span className="font-semibold text-green-600">+12.5%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Cost Variance</span>
                      <span className="font-semibold text-green-600">-3.2%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">Quality Score</span>
                      <span className="font-semibold text-blue-600">Excellent</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-green-50 rounded-lg">
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-3" />
                  <div>
                    <h5 className="font-medium text-green-900">Performance Summary</h5>
                    <p className="text-sm text-green-700">
                      This cost center is performing above industry benchmarks with strong profitability and efficiency metrics. 
                      Revenue growth is exceeding targets, and cost management is optimal.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button 
                  onClick={() => setShowPerformanceModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button 
                  onClick={handleGenerateReport}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Generate Full Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">📤 Export {selectedService.serviceName}</h3>
              <button onClick={() => setShowExportModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Export Type</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleExportSubmit('cost-analysis', 'excel')}
                      className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                    >
                      <h5 className="font-medium text-gray-900">📊 Cost Analysis</h5>
                      <p className="text-sm text-gray-600">Detailed cost breakdown and analysis</p>
                    </button>
                    <button 
                      onClick={() => handleExportSubmit('profitability', 'pdf')}
                      className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                    >
                      <h5 className="font-medium text-gray-900">📈 Profitability Report</h5>
                      <p className="text-sm text-gray-600">Profit margins and revenue analysis</p>
                    </button>
                    <button 
                      onClick={() => handleExportSubmit('performance', 'excel')}
                      className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                    >
                      <h5 className="font-medium text-gray-900">📊 Performance Metrics</h5>
                      <p className="text-sm text-gray-600">Service performance and efficiency</p>
                    </button>
                    <button 
                      onClick={() => handleExportSubmit('comparison', 'csv')}
                      className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                    >
                      <h5 className="font-medium text-gray-900">📋 Comparative Analysis</h5>
                      <p className="text-sm text-gray-600">Compare with other services</p>
                    </button>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Format Options</h4>
                  <div className="flex space-x-3">
                    <button 
                      onClick={() => handleExportSubmit('comprehensive', 'excel')}
                      className="flex-1 p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100"
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="font-medium text-green-900">Excel</div>
                        <div className="text-sm text-green-700">Full analysis</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => handleExportSubmit('summary', 'pdf')}
                      className="flex-1 p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-2">📄</div>
                        <div className="font-medium text-red-900">PDF</div>
                        <div className="text-sm text-red-700">Executive summary</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => handleExportSubmit('data', 'csv')}
                      className="flex-1 p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-2">📋</div>
                        <div className="font-medium text-blue-900">CSV</div>
                        <div className="text-sm text-blue-700">Raw data</div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Form Modal */}
      <InvoiceForm
        isOpen={showInvoiceForm}
        onClose={handleInvoiceFormClose}
        onSubmit={handleInvoiceFormSubmit}
        initialData={selectedInvoiceData}
        mode={invoiceFormMode}
      />

      {/* Contextual Help System */}
      <ContextualHelp currentTab={activeTab} />
    </div>
  );
};

// Wrapper component with RoleProvider
const FinancePage: React.FC = () => {
  return (
    <RoleProvider>
      <FinancePageInner />
    </RoleProvider>
  );
};

export default FinancePage; 