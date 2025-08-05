// Global Search Service - Unified Search Across All Modules
import { 
  Animal, 
  UnifiedAnimal, 
  Customer, 
  Service, 
  Invoice, 
  Employee, 
  Contract,
  Asset
} from '@/shared/types';
import { LedgerEntry } from '@/modules/finance/types/ledgerTypes';
import { 
  GenotypeRecord, 
  PhenotypeRecord, 
  SNPPanel, 
  KinshipMatrix,
  ParentageResult
} from '@/shared/types/genomics';
import { 
  InventoryItem, 
  StockMovement, 
  PurchaseOrder, 
  ThresholdAlert 
} from '@/modules/inventory/types/inventoryTypes';
import { 
  EmployeeProfile, 
  PayrollRecord, 
  AttendanceRecord, 
  PerformanceReview 
} from '@/modules/human-resources/types/hrTypes';
import { 
  Tender, 
  TenderTask, 
  HRIntegration,
  FinanceIntegration
} from '@/modules/tender-management/types/tenderTypes';
import { 
  ServiceConfiguration,
  CostCenter,
  BudgetVariance 
} from '@/modules/finance/types';

// Mock data for search results
const mockGenotypes = [
  {
    animalId: 'RT-H-240001',
    name: 'HELENA-240001',
    species: 'BOVINE',
    callRate: 95.2,
    qcScore: 8.5,
    internalNumber: 'RT-H-240001'
  },
  {
    animalId: 'RT-H-240002', 
    name: 'DIANA-240002',
    species: 'BOVINE',
    callRate: 92.8,
    qcScore: 7.9,
    internalNumber: 'RT-H-240002'
  }
];

const mockPhenotypes = [
  {
    animalId: 'RT-H-240001',
    internalNumber: 'RT-H-240001',
    trait: 'Milk Yield',
    value: 8500,
    unit: 'kg',
    measurementDate: '2024-01-15',
    reliability: 0.95
  },
  {
    animalId: 'RT-H-240002',
    internalNumber: 'RT-H-240002', 
    trait: 'Milk Fat',
    value: 3.8,
    unit: '%',
    measurementDate: '2024-01-16',
    reliability: 0.92
  }
];

const mockInventoryItems = [
  {
    id: 'INV-001',
    itemName: 'Culture Media',
    category: 'Laboratory Supplies',
    subCategory: 'Media Components',
    unitOfMeasure: 'ml',
    packageSize: 500,
    modules: ['reproduction', 'laboratory'],
    preferredSupplier: 'Sigma-Aldrich',
    minLevel: 50,
    maxLevel: 1000,
    shelfLife: 365,
    storageConditions: '4°C',
    costPrice: 25.50,
    barcode: '1234567890123',
    status: 'ACTIVE',
    images: [],
    barcodeFormat: 'CODE128',
    alternativeBarcodes: [],
    tags: ['media', 'culture', 'laboratory'],
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    createdBy: 'system',
    lastModifiedBy: 'system'
  }
];

const mockStockMovements = [
  {
    id: 'MOV-001',
    type: 'STOCK_IN',
    itemId: 'INV-001',
    quantity: 100,
    unitOfMeasure: 'ml',
    costPerUnit: 25.50,
    totalCost: 2550,
    reference: 'PO-2024-001',
    staffId: 'STAFF-001',
    staffName: 'John Doe',
    movementDate: '2024-01-15',
    reason: 'Restock',
    isAutomated: false,
    images: [],
    attachments: []
  }
];

const mockPurchaseOrders = [
  {
    id: 'PO-2024-001',
    poNumber: 'PO-2024-001',
    supplierId: 'SUP-001',
    supplierName: 'Sigma-Aldrich',
    orderDate: '2024-01-10',
    expectedDeliveryDate: '2024-01-20',
    status: 'CONFIRMED',
    totalAmount: 2500,
    currency: 'SAR',
    items: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  }
];

const mockThresholdAlerts = [
  {
    id: 'ALERT-001',
    itemId: 'INV-001',
    itemName: 'Culture Media',
    alertType: 'LOW_STOCK',
    severity: 'HIGH',
    message: 'Low stock alert for Culture Media',
    thresholdValue: 50,
    currentValue: 25,
    isActive: true,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  }
];

const mockServices = [
  {
    id: 'SVC-001',
    name: 'Embryo Transfer',
    category: 'Reproductive Services',
    type: 'PROCEDURE',
    pricing: {
      basePrice: 1500,
      currency: 'SAR'
    },
    status: 'ACTIVE',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01'
  }
];

const mockInvoices = [
  {
    id: 'INV-2024-001',
    invoiceNumber: 'INV-2024-001',
    customer: {
      name: 'Al-Rashid Farm'
    },
    totalAmount: 5000,
    status: 'PAID',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  }
];

const mockCustomers = [
  {
    id: 'CUST-001',
    customerId: 'CUST-001',
    legalBusinessName: 'Al-Rashid Farm',
    displayName: 'Al-Rashid Farm',
    primaryContactPerson: 'Ahmed Al-Rashid',
    primaryContactRole: 'Owner',
    contactMethods: [
      {
        type: 'Phone',
        value: '+966-50-123-4567',
        isPrimary: true,
        isActive: true
      }
    ],
    addresses: [],
    registrationNumbers: [],
    category: 'Commercial Farm',
    tags: ['farm', 'breeding'],
    type: 'Standard',
    accountManager: {
      id: 'STAFF-001',
      name: 'John Doe',
      role: 'Account Manager',
      email: 'john.doe@reprotech.com',
      phone: '+966-50-987-6543',
      department: 'Sales',
      isPrimary: true
    },
    secondaryContacts: [],
    escalationHierarchy: [],
    preferredCommunicationMethods: [],
    languagePreferences: ['en', 'ar'],
    customerLifetimeValue: 50000,
    riskAssessmentScore: 75,
    creditInfo: {
      creditLimit: 100000,
      currentBalance: 0,
      availableCredit: 100000,
      creditRating: 'Good',
      paymentTerms: 'Net 30',
      lastCreditCheck: '2024-01-01'
    },
    paymentHistory: [],
    regulatoryComplianceStatus: {
      veterinaryLicense: {
        isValid: true,
        expiryDate: '2025-12-31',
        licenseNumber: 'VET-2024-001'
      },
      importPermits: {
        isValid: true,
        expiryDate: '2025-12-31',
        permitNumber: 'IMP-2024-001'
      },
      taxCompliance: {
        isValid: true,
        lastFiled: '2024-01-01',
        taxNumber: 'TAX-2024-001'
      }
    },
    preferredServiceTypes: ['embryo-transfer', 'genomic-analysis'],
    specializations: ['cattle-breeding'],
    linkedAnimals: [],
    breedingProgramAssociations: [],
    genomicProjectParticipation: [],
    currentAnimalInventory: 150,
    historicalAnimalCount: 200,
    interactionHistory: [],
    projectAssociations: [],
    taxInfo: {
      taxNumber: 'TAX-2024-001',
      taxExempt: false,
      taxRate: 15,
      taxRegion: 'Riyadh'
    },
    billingInfo: {
      preferredPaymentMethod: 'Bank Transfer',
      billingCycle: 'Monthly',
      invoiceDeliveryMethod: 'Email'
    },
    status: 'Active',
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    createdBy: 'system',
    lastModifiedBy: 'system'
  }
];

// Global Search Types
export interface SearchResult {
  id: string;
  type: SearchResultType;
  module: ModuleName;
  title: string;
  description: string;
  subtitle?: string;
  score: number;
  metadata: Record<string, any>;
  originalData: any;
  url: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  status?: string;
  priority?: number;
}

export interface SearchQuery {
  query: string;
  filters: SearchFilters;
  modules?: ModuleName[];
  limit?: number;
  offset?: number;
  sortBy?: SortOption;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchFilters {
  dateRange?: {
    start: string;
    end: string;
  };
  species?: string[];
  departments?: string[];
  status?: string[];
  types?: string[];
  priceRange?: {
    min: number;
    max: number;
  };
  locations?: string[];
  categories?: string[];
  tags?: string[];
  priority?: string[];
}

export interface SearchResponse {
  results: SearchResult[];
  totalCount: number;
  facets: SearchFacets;
  queryTime: number;
  suggestions: string[];
  moduleBreakdown: ModuleBreakdown[];
}

export interface SearchFacets {
  modules: FacetItem[];
  types: FacetItem[];
  status: FacetItem[];
  departments: FacetItem[];
  species: FacetItem[];
  categories: FacetItem[];
  dateRanges: FacetItem[];
}

export interface FacetItem {
  value: string;
  count: number;
  selected: boolean;
}

export interface ModuleBreakdown {
  module: ModuleName;
  count: number;
  percentage: number;
}

export type SearchResultType = 
  | 'animal'
  | 'customer'
  | 'employee'
  | 'genotype'
  | 'phenotype'
  | 'inventory_item'
  | 'tender'
  | 'service'
  | 'invoice'
  | 'contract'
  | 'asset'
  | 'cost_center'
  | 'purchase_order'
  | 'attendance'
  | 'performance'
  | 'payroll'
  | 'sample';

export type ModuleName = 
  | 'animals'
  | 'genomics'
  | 'inventory'
  | 'human_resources'
  | 'finance'
  | 'tender_management'
  | 'customers'
  | 'laboratory'
  | 'reproduction';

export type SortOption = 'relevance' | 'date' | 'name' | 'status' | 'priority';

// Global Search Service Class
class GlobalSearchService {
  private static instance: GlobalSearchService;
  private searchIndex: Map<string, SearchResult> = new Map();
  private lastIndexUpdate: Date = new Date();
  private indexingInProgress = false;

  public static getInstance(): GlobalSearchService {
    if (!GlobalSearchService.instance) {
      GlobalSearchService.instance = new GlobalSearchService();
    }
    return GlobalSearchService.instance;
  }

  // Main search method
  async search(query: SearchQuery): Promise<SearchResponse> {
    const startTime = Date.now();
    
    try {
      // Ensure search index is up to date
      await this.updateSearchIndex();
      
      // Perform search across all modules
      const results = await this.performSearch(query);
      
      // Calculate facets and breakdowns
      const facets = this.calculateFacets(results);
      const moduleBreakdown = this.calculateModuleBreakdown(results);
      
      // Generate suggestions
      const suggestions = this.generateSuggestions(query.query, results);
      
      const queryTime = Date.now() - startTime;
      
      return {
        results,
        totalCount: results.length,
        facets,
        queryTime,
        suggestions,
        moduleBreakdown
      };
    } catch (error) {
      console.error('Global search error:', error);
      throw new Error('Search failed');
    }
  }

  // Search across specific modules
  async searchModules(query: string, modules: ModuleName[]): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    
    for (const module of modules) {
      const moduleResults = await this.searchModule(module, query);
      results.push(...moduleResults);
    }
    
    return this.sortResults(results);
  }

  // Get search suggestions
  async getSuggestions(query: string): Promise<string[]> {
    const suggestions: string[] = [];
    
    // Search through indexed data for suggestions
    for (const [, result] of this.searchIndex) {
      if (result.title.toLowerCase().includes(query.toLowerCase()) ||
          result.description.toLowerCase().includes(query.toLowerCase())) {
        suggestions.push(result.title);
      }
    }
    
    return suggestions.slice(0, 10);
  }

  // Advanced filtering
  async advancedSearch(filters: SearchFilters): Promise<SearchResult[]> {
    let results = Array.from(this.searchIndex.values());
    
    // Apply filters
    if (filters.dateRange) {
      results = results.filter(r => 
        new Date(r.createdAt) >= new Date(filters.dateRange!.start) &&
        new Date(r.createdAt) <= new Date(filters.dateRange!.end)
      );
    }
    
    if (filters.species?.length) {
      results = results.filter(r => 
        filters.species!.some(species => 
          r.metadata.species?.toLowerCase().includes(species.toLowerCase())
        )
      );
    }
    
    if (filters.departments?.length) {
      results = results.filter(r => 
        filters.departments!.some(dept => 
          r.metadata.department?.toLowerCase().includes(dept.toLowerCase())
        )
      );
    }
    
    if (filters.status?.length) {
      results = results.filter(r => 
        filters.status!.includes(r.status || '')
      );
    }
    
    if (filters.types?.length) {
      results = results.filter(r => 
        filters.types!.includes(r.type)
      );
    }
    
    if (filters.priceRange) {
      results = results.filter(r => {
        const price = r.metadata.price || r.metadata.amount || r.metadata.cost;
        return price >= filters.priceRange!.min && price <= filters.priceRange!.max;
      });
    }
    
    if (filters.categories?.length) {
      results = results.filter(r => 
        filters.categories!.some(cat => 
          r.metadata.category?.toLowerCase().includes(cat.toLowerCase())
        )
      );
    }
    
    if (filters.tags?.length) {
      results = results.filter(r => 
        filters.tags!.some(tag => r.tags.includes(tag))
      );
    }
    
    return results;
  }

  // Update search index
  private async updateSearchIndex(): Promise<void> {
    if (this.indexingInProgress) return;
    
    const now = new Date();
    const timeSinceLastUpdate = now.getTime() - this.lastIndexUpdate.getTime();
    
    // Update index every 5 minutes
    if (timeSinceLastUpdate < 5 * 60 * 1000) return;
    
    this.indexingInProgress = true;
    
    try {
      // Clear existing index
      this.searchIndex.clear();
      
      // Index all modules
      await Promise.all([
        this.indexAnimals(),
        this.indexGenomics(),
        this.indexInventory(),
        this.indexHumanResources(),
        this.indexFinance(),
        this.indexTenderManagement(),
        this.indexCustomers(),
        this.indexLaboratory()
      ]);
      
      this.lastIndexUpdate = now;
    } finally {
      this.indexingInProgress = false;
    }
  }

  // Index Animals module
  private async indexAnimals(): Promise<void> {
    try {
      const response = await fetch('/v1/animals');
      const animals: Animal[] = await response.json();
      
      for (const animal of animals) {
        const result: SearchResult = {
          id: animal.id,
          type: 'animal',
          module: 'animals',
          title: animal.name,
          description: `${animal.species} - ${animal.breed || 'Unknown breed'}`,
          subtitle: `ID: ${animal.id} | Internal: ${animal.internalNumber}`,
          score: 0,
          metadata: {
            id: animal.id,
            name: animal.name,
            species: animal.species,
            breed: animal.breed,
            sex: animal.sex,
            age: animal.age,
            status: animal.status,
            internalNumber: animal.internalNumber,
            createdAt: animal.createdAt || new Date().toISOString(),
            updatedAt: animal.updatedAt || new Date().toISOString(),
          },
          originalData: animal,
          url: `/modules/animals/${animal.id}`,
          tags: [animal.species, animal.breed, animal.sex, animal.status].filter(Boolean),
          createdAt: animal.createdAt || new Date().toISOString(),
          updatedAt: animal.updatedAt || new Date().toISOString(),
          status: animal.status,
          priority: 1
        };
        
        this.searchIndex.set(result.id, result);
      }
    } catch (error) {
      console.error('Error indexing animals:', error);
    }
  }

  // Index Genomics module
  private async indexGenomics(): Promise<void> {
    try {
      // Genotype records
      const genotypeResults = mockGenotypes.map(genotype => ({
        id: genotype.animalId,
        title: `${genotype.name} - Genotype`,
        description: `Species: ${genotype.species} | Call Rate: ${genotype.callRate}%`,
        subtitle: `Call Rate: ${genotype.callRate}% | Quality: ${genotype.qcScore}`,
        type: 'genotype' as SearchResultType,
        url: `/modules/genomic-intelligence/genotypes/${genotype.animalId}`,
        tags: [genotype.species, 'genotype'].filter(Boolean),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
          animalId: genotype.animalId,
          internalNumber: genotype.internalNumber,
          species: genotype.species,
          callRate: genotype.callRate,
          qcScore: genotype.qcScore
        }
      }));
      
      // Phenotype records
      const phenotypeResults = mockPhenotypes.map(phenotype => ({
        id: `${phenotype.animalId}-${phenotype.trait}`,
        title: `${phenotype.internalNumber} - ${phenotype.trait}`,
        description: `${phenotype.trait} measurement`,
        subtitle: `Value: ${phenotype.value} ${phenotype.unit}`,
        type: 'phenotype' as SearchResultType,
        url: `/modules/genomic-intelligence/phenotypes/${phenotype.animalId}`,
        tags: [phenotype.trait, 'phenotype'].filter(Boolean),
        createdAt: phenotype.measurementDate,
        updatedAt: phenotype.measurementDate,
        module: 'genomics',
        score: 0.7,
        originalData: phenotype,
        metadata: {
          animalId: phenotype.animalId,
          internalNumber: phenotype.internalNumber,
          trait: phenotype.trait,
          value: phenotype.value,
          unit: phenotype.unit,
          measurementDate: phenotype.measurementDate,
          reliability: phenotype.reliability
        }
      }));
      
      // Index phenotype records
      const phenotypeResponse = await fetch('/api/genomics/phenotypes');
      const phenotypes: PhenotypeRecord[] = await phenotypeResponse.json();
      
      for (const phenotype of phenotypes) {
        const result: SearchResult = {
          id: `${phenotype.animalId}-${phenotype.trait}`,
          type: 'phenotype',
          module: 'genomics',
          title: `Phenotype - ${phenotype.animalId}`,
          description: `Trait: ${phenotype.trait} | Value: ${phenotype.value}`,
          subtitle: `Value: ${phenotype.value} ${phenotype.unit}`,
          score: 0,
          metadata: {
            animalId: phenotype.animalId,
            trait: phenotype.trait,
            value: phenotype.value,
            unit: phenotype.unit,
            measurementDate: phenotype.measurementDate,
            reliability: phenotype.reliability
          },
          originalData: phenotype,
          url: `/modules/genomic-intelligence/phenotypes/${phenotype.animalId}`,
          tags: [phenotype.trait, 'phenotype'].filter(Boolean),
          createdAt: phenotype.measurementDate,
          updatedAt: phenotype.measurementDate,
          priority: 2
        };
        
        this.searchIndex.set(result.id, result);
      }
    } catch (error) {
      console.error('Error indexing genomics:', error);
    }
  }

  // Index Inventory module
  private async indexInventory(): Promise<void> {
    try {
      // Inventory items
      const inventoryResults = mockInventoryItems.map(item => ({
        id: item.id,
        title: item.itemName,
        description: `${item.category} - ${item.preferredSupplier}`,
        subtitle: `Stock: ${item.packageSize || 0} ${item.unitOfMeasure} | Location: ${item.storageConditions}`,
        type: 'inventory' as SearchResultType,
        url: `/modules/inventory/items/${item.id}`,
        tags: [item.category, item.preferredSupplier, item.unitOfMeasure, item.status].filter(Boolean),
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        module: 'inventory',
        score: 0.8,
        originalData: item,
        metadata: {
          id: item.id,
          itemName: item.itemName,
          category: item.category,
          preferredSupplier: item.preferredSupplier,
          unitOfMeasure: item.unitOfMeasure,
          storageConditions: item.storageConditions,
          status: item.status,
          packageSize: item.packageSize,
          minLevel: item.minLevel,
          maxLevel: item.maxLevel,
          costPrice: item.costPrice
        }
      }));
      
      // Stock movements
      const stockMovementResults = mockStockMovements.map(movement => ({
        id: movement.id,
        title: `Stock Movement - ${movement.id}`,
        description: `${movement.type} - ${movement.quantity} ${movement.unitOfMeasure}`,
        subtitle: `Date: ${movement.movementDate} | Reference: ${movement.reference}`,
        type: 'stock_movement' as SearchResultType,
        url: `/modules/inventory/stock-movements/${movement.id}`,
        tags: [movement.type, movement.unitOfMeasure].filter(Boolean),
        createdAt: movement.movementDate,
        updatedAt: movement.movementDate,
        metadata: {
          id: movement.id,
          itemId: movement.itemId,
          type: movement.type,
          quantity: movement.quantity,
          unit: movement.unitOfMeasure,
          date: movement.movementDate,
          reference: movement.reference,
          reason: movement.reason
        }
      }));
      
      // Purchase orders
      const purchaseOrderResults = mockPurchaseOrders.map(order => ({
        id: order.id,
        title: `Purchase Order ${order.poNumber}`,
        description: `Supplier: ${order.supplierName}`,
        subtitle: `Total: ${order.totalAmount} ${order.currency} | Status: ${order.status}`,
        type: 'purchase_order' as SearchResultType,
        url: `/modules/inventory/purchase-orders/${order.id}`,
        tags: [order.supplierName, order.currency, order.status].filter(Boolean),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        metadata: {
          id: order.id,
          poNumber: order.poNumber,
          supplier: order.supplierName,
          totalAmount: order.totalAmount,
          currency: order.currency,
          status: order.status,
          orderDate: order.orderDate
        }
      }));
      
      // Threshold alerts
      const thresholdAlertResults = mockThresholdAlerts.map(alert => ({
        id: alert.id,
        title: `${alert.itemId} - Threshold Alert`,
        description: `${alert.alertType} - ${alert.thresholdValue} threshold`,
        subtitle: `Current: ${alert.currentValue} | Date: ${alert.createdAt}`,
        type: 'threshold_alert' as SearchResultType,
        url: `/modules/inventory/threshold-alerts/${alert.id}`,
        tags: [alert.itemId, alert.alertType, alert.severity].filter(Boolean),
        createdAt: alert.createdAt,
        updatedAt: alert.updatedAt,
        metadata: {
          id: alert.id,
          itemId: alert.itemId,
          type: alert.alertType,
          threshold: alert.thresholdValue,
          currentValue: alert.currentValue,
          severity: alert.severity
        }
      }));
      
      // Combine all inventory results
      const allInventoryResults = [...inventoryResults, ...stockMovementResults, ...purchaseOrderResults, ...thresholdAlertResults];
      
      for (const item of allInventoryResults) {
        this.searchIndex.set(item.id, item as any);
      }
    } catch (error) {
      console.error('Error indexing inventory:', error);
    }
  }

  // Index Human Resources module
  private async indexHumanResources(): Promise<void> {
    try {
      const response = await fetch('/api/hr/employees');
      const employees: EmployeeProfile[] = await response.json();
      
      for (const employee of employees) {
        const result: SearchResult = {
          id: employee.id,
          type: 'employee',
          module: 'human_resources',
          title: employee.fullName.english,
          description: `${employee.jobTitle} - ${employee.department}`,
          subtitle: `ID: ${employee.employeeId} | Status: ${employee.state}`,
          score: 0,
          metadata: {
            employeeId: employee.employeeId,
            department: employee.department,
            jobTitle: employee.jobTitle,
            email: employee.email,
            phone: employee.phone,
            nationality: employee.nationality,
            workLocation: employee.workLocation,
            salary: employee.salary,
            state: employee.state,
            contractType: employee.contractType
          },
          originalData: employee,
          url: `/modules/human-resources/employees/${employee.id}`,
          tags: [employee.department, employee.jobTitle, employee.state, employee.nationality].filter(Boolean),
          createdAt: employee.createdAt,
          updatedAt: employee.updatedAt,
          status: employee.state,
          priority: 1
        };
        
        this.searchIndex.set(result.id, result);
      }
    } catch (error) {
      console.error('Error indexing human resources:', error);
    }
  }

  // Index Finance module
  private async indexFinance(): Promise<void> {
    try {
      // Services
      const serviceResults = mockServices.map(service => ({
        id: service.id,
        title: service.name,
        description: `${service.category} - ${service.type}`,
        subtitle: `Price: ${service.pricing.basePrice} ${service.pricing.currency}`,
        type: 'service' as SearchResultType,
        url: `/modules/finance/services/${service.id}`,
        tags: [service.category, service.status].filter(Boolean),
        createdAt: service.createdAt,
        updatedAt: service.updatedAt,
        metadata: {
          id: service.id,
          name: service.name,
          category: service.category,
          type: service.type,
          pricing: service.pricing,
          status: service.status
        }
      }));
      
      // Invoices
      const invoiceResults = mockInvoices.map(invoice => ({
        id: invoice.id,
        title: `Invoice ${invoice.invoiceNumber}`,
        description: `Customer: ${invoice.customer.name}`,
        subtitle: `Amount: ${invoice.totalAmount} SAR | Status: ${invoice.status}`,
        type: 'invoice' as SearchResultType,
        url: `/modules/finance/invoices/${invoice.id}`,
        tags: [invoice.status, invoice.customer.name, 'invoice'].filter(Boolean),
        createdAt: invoice.createdAt,
        updatedAt: invoice.updatedAt,
        module: 'finance',
        score: 0.8,
        originalData: invoice,
        metadata: {
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          customerName: invoice.customer.name,
          totalAmount: invoice.totalAmount,
          currency: 'SAR',
          status: invoice.status,
          createdAt: invoice.createdAt,
          updatedAt: invoice.updatedAt
        }
      }));
      
      // Index invoices
      const invoicesResponse = await fetch('/api/finance/invoices');
      const invoices: Invoice[] = await invoicesResponse.json();
      
      for (const invoice of invoices) {
        const result: SearchResult = {
          id: invoice.id,
          type: 'invoice',
          module: 'finance',
          title: `Invoice ${invoice.invoiceNumber}`,
          description: `Customer: ${invoice.customer.name}`,
          subtitle: `Amount: ${invoice.totalAmount} SAR | Status: ${invoice.status}`,
          score: 0,
          metadata: {
            invoiceNumber: invoice.invoiceNumber,
            customerName: invoice.customer.name,
            totalAmount: invoice.totalAmount,
            currency: 'SAR',
            status: invoice.status,
            dueDate: invoice.dueDate
          },
          originalData: invoice,
          url: `/modules/finance/invoices/${invoice.id}`,
          tags: [invoice.status, invoice.customer.name, 'invoice'].filter(Boolean),
          createdAt: invoice.createdAt,
          updatedAt: invoice.updatedAt,
          status: invoice.status,
          priority: 1
        };
        
        this.searchIndex.set(result.id, result);
      }
    } catch (error) {
      console.error('Error indexing finance:', error);
    }
  }

  // Index Tender Management module
  private async indexTenderManagement(): Promise<void> {
    try {
      const response = await fetch('/api/tender-management/tenders');
      const tenders: Tender[] = await response.json();
      
      for (const tender of tenders) {
        const result: SearchResult = {
          id: tender.tender_id,
          type: 'tender',
          module: 'tender_management',
          title: tender.title,
          description: `${tender.category} - ${tender.source}`,
          subtitle: `Ref: ${tender.reference_number} | Deadline: ${tender.submission_deadline}`,
          score: 0,
          metadata: {
            reference_number: tender.reference_number,
            category: tender.category,
            source: tender.source,
            status: tender.status,
            type: tender.type,
            owner_entity: tender.owner_entity,
            submission_deadline: tender.submission_deadline,
            assigned_manager: tender.assigned_manager_name
          },
          originalData: tender,
          url: `/modules/tender-management/tenders/${tender.tender_id}`,
          tags: [tender.category, tender.source, tender.type, tender.status].filter(Boolean),
          createdAt: tender.created_at,
          updatedAt: tender.updated_at,
          status: tender.status,
          priority: 1
        };
        
        this.searchIndex.set(result.id, result);
      }
    } catch (error) {
      console.error('Error indexing tender management:', error);
    }
  }

  // Index Customers module
  private async indexCustomers(): Promise<void> {
    try {
      // Customers
      const customerResults = mockCustomers.map(customer => ({
        id: customer.id,
        title: customer.legalBusinessName,
        description: `${customer.type} - ${customer.category}`,
        subtitle: `Contact: ${customer.primaryContactPerson} | Phone: ${customer.contactMethods?.[0]?.value || 'N/A'}`,
        type: 'customer' as SearchResultType,
        url: `/modules/customers/${customer.id}`,
        tags: [customer.type, customer.category, customer.status].filter(Boolean),
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
        module: 'customers' as any,
        score: 0.9,
        originalData: customer,
        metadata: {
          id: customer.id,
          legalBusinessName: customer.legalBusinessName,
          displayName: customer.displayName,
          type: customer.type,
          category: customer.category,
          status: customer.status,
          primaryContactPerson: customer.primaryContactPerson,
          contactMethods: customer.contactMethods
        }
      }));
      
      for (const customer of customerResults) {
        this.searchIndex.set(customer.id, customer);
      }
    } catch (error) {
      console.error('Error indexing customers:', error);
    }
  }

  // Index Laboratory module
  private async indexLaboratory(): Promise<void> {
    try {
      const response = await fetch('/api/laboratory/samples');
      const samples: any[] = await response.json();
      
      for (const sample of samples) {
        const result: SearchResult = {
          id: sample.id,
          type: 'sample',
          module: 'laboratory',
          title: `Sample ${sample.sampleId}`,
          description: `${sample.type} - ${sample.animalId}`,
          subtitle: `Status: ${sample.status} | Location: ${sample.location}`,
          score: 0,
          metadata: {
            sampleId: sample.sampleId,
            type: sample.type,
            animalId: sample.animalId,
            status: sample.status,
            location: sample.location,
            collectionDate: sample.collectionDate
          },
          originalData: sample,
          url: `/modules/laboratory/samples/${sample.id}`,
          tags: [sample.type, sample.status, 'sample'].filter(Boolean),
          createdAt: sample.createdAt,
          updatedAt: sample.updatedAt,
          status: sample.status,
          priority: 3
        };
        
        this.searchIndex.set(result.id, result);
      }
    } catch (error) {
      console.error('Error indexing laboratory:', error);
    }
  }

  // Perform actual search
  private async performSearch(query: SearchQuery): Promise<SearchResult[]> {
    let results = Array.from(this.searchIndex.values());
    
    // Filter by modules if specified
    if (query.modules?.length) {
      results = results.filter(r => query.modules!.includes(r.module));
    }
    
    // Apply text search
    if (query.query.trim()) {
      const searchTerms = query.query.toLowerCase().split(' ').filter(t => t.length > 0);
      
      results = results.filter(result => {
        const searchableText = `${result.title} ${result.description} ${result.subtitle} ${result.tags.join(' ')}`.toLowerCase();
        return searchTerms.every(term => searchableText.includes(term));
      });
      
      // Calculate relevance scores
      results.forEach(result => {
        const searchableText = `${result.title} ${result.description} ${result.subtitle}`.toLowerCase();
        let score = 0;
        
        searchTerms.forEach(term => {
          if (result.title.toLowerCase().includes(term)) score += 10;
          if (result.description.toLowerCase().includes(term)) score += 5;
          if (result.subtitle?.toLowerCase().includes(term)) score += 3;
          if (result.tags.some(tag => tag.toLowerCase().includes(term))) score += 2;
        });
        
        result.score = score;
      });
    }
    
    // Apply filters
    if (query.filters) {
      results = await this.advancedSearch(query.filters);
    }
    
    // Sort results
    results = this.sortResults(results, query.sortBy, query.sortOrder);
    
    // Apply pagination
    const offset = query.offset || 0;
    const limit = query.limit || 50;
    return results.slice(offset, offset + limit);
  }

  // Search specific module
  private async searchModule(module: ModuleName, query: string): Promise<SearchResult[]> {
    const results = Array.from(this.searchIndex.values())
      .filter(r => r.module === module);
    
    if (!query.trim()) return results;
    
    const searchTerms = query.toLowerCase().split(' ').filter(t => t.length > 0);
    
    return results.filter(result => {
      const searchableText = `${result.title} ${result.description} ${result.subtitle} ${result.tags.join(' ')}`.toLowerCase();
      return searchTerms.every(term => searchableText.includes(term));
    });
  }

  // Sort results
  private sortResults(results: SearchResult[], sortBy?: SortOption, sortOrder: 'asc' | 'desc' = 'desc'): SearchResult[] {
    return results.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'relevance':
          comparison = b.score - a.score;
          break;
        case 'date':
          comparison = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          break;
        case 'name':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'status':
          comparison = (a.status || '').localeCompare(b.status || '');
          break;
        case 'priority':
          comparison = (a.priority || 0) - (b.priority || 0);
          break;
        default:
          comparison = b.score - a.score;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  // Calculate facets
  private calculateFacets(results: SearchResult[]): SearchFacets {
    const facets: SearchFacets = {
      modules: [],
      types: [],
      status: [],
      departments: [],
      species: [],
      categories: [],
      dateRanges: []
    };
    
    // Count occurrences
    const counts = {
      modules: new Map<string, number>(),
      types: new Map<string, number>(),
      status: new Map<string, number>(),
      departments: new Map<string, number>(),
      species: new Map<string, number>(),
      categories: new Map<string, number>()
    };
    
    results.forEach(result => {
      // Module counts
      const moduleCount = counts.modules.get(result.module) || 0;
      counts.modules.set(result.module, moduleCount + 1);
      
      // Type counts
      const typeCount = counts.types.get(result.type) || 0;
      counts.types.set(result.type, typeCount + 1);
      
      // Status counts
      if (result.status) {
        const statusCount = counts.status.get(result.status) || 0;
        counts.status.set(result.status, statusCount + 1);
      }
      
      // Department counts
      if (result.metadata.department) {
        const deptCount = counts.departments.get(result.metadata.department) || 0;
        counts.departments.set(result.metadata.department, deptCount + 1);
      }
      
      // Species counts
      if (result.metadata.species) {
        const speciesCount = counts.species.get(result.metadata.species) || 0;
        counts.species.set(result.metadata.species, speciesCount + 1);
      }
      
      // Category counts
      if (result.metadata.category) {
        const categoryCount = counts.categories.get(result.metadata.category) || 0;
        counts.categories.set(result.metadata.category, categoryCount + 1);
      }
    });
    
    // Convert to facet items
    facets.modules = Array.from(counts.modules.entries())
      .map(([value, count]) => ({ value, count, selected: false }))
      .sort((a, b) => b.count - a.count);
    
    facets.types = Array.from(counts.types.entries())
      .map(([value, count]) => ({ value, count, selected: false }))
      .sort((a, b) => b.count - a.count);
    
    facets.status = Array.from(counts.status.entries())
      .map(([value, count]) => ({ value, count, selected: false }))
      .sort((a, b) => b.count - a.count);
    
    facets.departments = Array.from(counts.departments.entries())
      .map(([value, count]) => ({ value, count, selected: false }))
      .sort((a, b) => b.count - a.count);
    
    facets.species = Array.from(counts.species.entries())
      .map(([value, count]) => ({ value, count, selected: false }))
      .sort((a, b) => b.count - a.count);
    
    facets.categories = Array.from(counts.categories.entries())
      .map(([value, count]) => ({ value, count, selected: false }))
      .sort((a, b) => b.count - a.count);
    
    return facets;
  }

  // Calculate module breakdown
  private calculateModuleBreakdown(results: SearchResult[]): ModuleBreakdown[] {
    const moduleCounts = new Map<string, number>();
    const total = results.length;
    
    results.forEach(result => {
      const count = moduleCounts.get(result.module) || 0;
      moduleCounts.set(result.module, count + 1);
    });
    
    return Array.from(moduleCounts.entries())
      .map(([module, count]) => ({
        module: module as ModuleName,
        count,
        percentage: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count);
  }

  // Generate search suggestions
  private generateSuggestions(query: string, results: SearchResult[]): string[] {
    const suggestions: string[] = [];
    const queryLower = query.toLowerCase();
    
    // Extract unique terms from successful results
    const terms = new Set<string>();
    
    results.forEach(result => {
      const words = `${result.title} ${result.description}`.toLowerCase().split(/\s+/);
      words.forEach(word => {
        if (word.length > 2 && word.includes(queryLower)) {
          terms.add(word);
        }
      });
    });
    
    return Array.from(terms).slice(0, 5);
  }

  // Get search statistics
  async getSearchStats(): Promise<{
    totalIndexedItems: number;
    moduleBreakdown: ModuleBreakdown[];
    lastIndexUpdate: Date;
    searchIndexSize: number;
  }> {
    const totalIndexedItems = this.searchIndex.size;
    const moduleBreakdown = this.calculateModuleBreakdown(Array.from(this.searchIndex.values()));
    
    return {
      totalIndexedItems,
      moduleBreakdown,
      lastIndexUpdate: this.lastIndexUpdate,
      searchIndexSize: JSON.stringify(Array.from(this.searchIndex.values())).length
    };
  }

  // Force index update
  async forceIndexUpdate(): Promise<void> {
    this.lastIndexUpdate = new Date(0); // Force update
    await this.updateSearchIndex();
  }

  // Clear search index
  clearIndex(): void {
    this.searchIndex.clear();
    this.lastIndexUpdate = new Date(0);
  }
}

// Export singleton instance
export const globalSearchService = GlobalSearchService.getInstance();
export default globalSearchService; 
