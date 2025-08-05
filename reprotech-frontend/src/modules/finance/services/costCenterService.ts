import { 
  CostCenter, 
  CostCenterBudget, 
  CostCenterAnalytics, 
  ServiceCostMapping,
  CostCenterFilter,
  CostCenterAssignment,
  CostCenterDepartment
} from '../types/costCenterTypes';
import { LedgerEntry } from '../types/ledgerTypes';

const COST_CENTERS_STORAGE_KEY = 'reprotech_cost_centers';
const SERVICE_MAPPINGS_STORAGE_KEY = 'reprotech_service_cost_mappings';

class CostCenterService {
  private generateMockCostCenters(): CostCenter[] {
    return [
      {
        id: 'CC-001',
        name: 'Reproductive Services',
        code: 'REPRO',
        department: 'REPRODUCTION',
        description: 'IVF, ICSI, embryo transfer, and related reproductive technologies',
        linkedServices: ['IVF', 'ICSI', 'Embryo Transfer', 'OPU', 'Synchronization'],
        budgetLimit: 150000,
        currentSpent: 45200,
        isActive: true,
        manager: 'Dr. Sarah Al-Mansouri',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      },
      {
        id: 'CC-002',
        name: 'Laboratory Operations',
        code: 'LAB',
        department: 'LABORATORY',
        description: 'Laboratory testing, sample analysis, and quality control',
        linkedServices: ['Blood Analysis', 'Hormone Testing', 'Genetic Testing', 'Sample Processing'],
        budgetLimit: 85000,
        currentSpent: 28750,
        isActive: true,
        manager: 'Dr. Ahmed Hassan',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-10T14:20:00Z'
      },
      {
        id: 'CC-003',
        name: 'Clinical Services',
        code: 'CLINIC',
        department: 'CLINICAL',
        description: 'Clinical examinations, ultrasound, and diagnostic services',
        linkedServices: ['Ultrasound', 'Clinical Examination', 'Vaccination', 'Health Monitoring'],
        budgetLimit: 75000,
        currentSpent: 22100,
        isActive: true,
        manager: 'Dr. Fatima Al-Zahra',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-12T09:15:00Z'
      },
      {
        id: 'CC-004',
        name: 'Pharmaceutical Sales',
        code: 'PHARMA',
        department: 'PHARMACY',
        description: 'Pharmaceutical products, hormones, and medical supplies',
        linkedServices: ['Hormone Sales', 'Medication Sales', 'Medical Supplies', 'Equipment Sales'],
        budgetLimit: 120000,
        currentSpent: 67800,
        isActive: true,
        manager: 'Pharmacist Mona Ibrahim',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-18T16:45:00Z'
      },
      {
        id: 'CC-005',
        name: 'Research & Development',
        code: 'R&D',
        department: 'RESEARCH',
        description: 'Research projects, trials, and development activities',
        linkedServices: ['Research Projects', 'Clinical Trials', 'Protocol Development'],
        budgetLimit: 200000,
        currentSpent: 89500,
        isActive: true,
        manager: 'Prof. Omar Al-Kindi',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-20T11:30:00Z'
      },
      {
        id: 'CC-006',
        name: 'Administration',
        code: 'ADMIN',
        department: 'ADMINISTRATION',
        description: 'Administrative overhead, utilities, and general expenses',
        linkedServices: ['Administrative Services', 'Facility Management', 'Utilities'],
        budgetLimit: 95000,
        currentSpent: 31250,
        isActive: true,
        manager: 'Manager Khalid Al-Rashid',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-08T13:20:00Z'
      }
    ];
  }

  private generateMockServiceMappings(): ServiceCostMapping[] {
    return [
      {
        serviceType: 'IVF',
        defaultCostCenter: 'CC-001',
        revenueAccount: 'REV-REPRO',
        expenseAccount: 'EXP-REPRO',
        defaultPrice: 2500,
        isActive: true
      },
      {
        serviceType: 'Embryo Transfer',
        defaultCostCenter: 'CC-001',
        revenueAccount: 'REV-REPRO',
        expenseAccount: 'EXP-REPRO',
        defaultPrice: 1800,
        isActive: true
      },
      {
        serviceType: 'Ultrasound',
        defaultCostCenter: 'CC-003',
        revenueAccount: 'REV-CLINIC',
        expenseAccount: 'EXP-CLINIC',
        defaultPrice: 150,
        isActive: true
      },
      {
        serviceType: 'Blood Analysis',
        defaultCostCenter: 'CC-002',
        revenueAccount: 'REV-LAB',
        expenseAccount: 'EXP-LAB',
        defaultPrice: 75,
        isActive: true
      },
      {
        serviceType: 'Hormone Sales',
        defaultCostCenter: 'CC-004',
        revenueAccount: 'REV-PHARMA',
        expenseAccount: 'EXP-PHARMA',
        defaultPrice: 200,
        isActive: true
      }
    ];
  }

  private loadCostCenters(): CostCenter[] {
    try {
      const stored = localStorage.getItem(COST_CENTERS_STORAGE_KEY);
      if (!stored) {
        const mockData = this.generateMockCostCenters();
        this.saveCostCenters(mockData);
        return mockData;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading cost centers:', error);
      return this.generateMockCostCenters();
    }
  }

  private saveCostCenters(costCenters: CostCenter[]): void {
    try {
      localStorage.setItem(COST_CENTERS_STORAGE_KEY, JSON.stringify(costCenters));
    } catch (error) {
      console.error('Error saving cost centers:', error);
    }
  }

  private loadServiceMappings(): ServiceCostMapping[] {
    try {
      const stored = localStorage.getItem(SERVICE_MAPPINGS_STORAGE_KEY);
      if (!stored) {
        const mockData = this.generateMockServiceMappings();
        this.saveServiceMappings(mockData);
        return mockData;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading service mappings:', error);
      return this.generateMockServiceMappings();
    }
  }

  private saveServiceMappings(mappings: ServiceCostMapping[]): void {
    try {
      localStorage.setItem(SERVICE_MAPPINGS_STORAGE_KEY, JSON.stringify(mappings));
    } catch (error) {
      console.error('Error saving service mappings:', error);
    }
  }

  async getAllCostCenters(): Promise<CostCenter[]> {
    return this.loadCostCenters();
  }

  async getActiveCostCenters(): Promise<CostCenter[]> {
    const costCenters = this.loadCostCenters();
    return costCenters.filter(cc => cc.isActive);
  }

  async getCostCenterById(id: string): Promise<CostCenter | null> {
    const costCenters = this.loadCostCenters();
    return costCenters.find(cc => cc.id === id) || null;
  }

  async getFilteredCostCenters(filters: CostCenterFilter): Promise<CostCenter[]> {
    let costCenters = this.loadCostCenters();

    if (filters.department) {
      costCenters = costCenters.filter(cc => cc.department === filters.department);
    }

    if (filters.isActive !== undefined) {
      costCenters = costCenters.filter(cc => cc.isActive === filters.isActive);
    }

    if (filters.hasLinkedServices !== undefined) {
      costCenters = costCenters.filter(cc => 
        filters.hasLinkedServices ? cc.linkedServices.length > 0 : cc.linkedServices.length === 0
      );
    }

    if (filters.budgetStatus) {
      costCenters = costCenters.filter(cc => {
        if (!cc.budgetLimit) return false;
        const utilization = cc.currentSpent / cc.budgetLimit;
        
        switch (filters.budgetStatus) {
          case 'UNDER_BUDGET':
            return utilization < 0.8;
          case 'AT_BUDGET':
            return utilization >= 0.8 && utilization <= 1.0;
          case 'OVER_BUDGET':
            return utilization > 1.0;
          default:
            return true;
        }
      });
    }

    return costCenters;
  }

  async createCostCenter(costCenter: Omit<CostCenter, 'id' | 'createdAt' | 'updatedAt'>): Promise<CostCenter> {
    const costCenters = this.loadCostCenters();
    const newCostCenter: CostCenter = {
      ...costCenter,
      id: `CC-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    costCenters.push(newCostCenter);
    this.saveCostCenters(costCenters);
    return newCostCenter;
  }

  async updateCostCenter(id: string, updates: Partial<CostCenter>): Promise<CostCenter> {
    const costCenters = this.loadCostCenters();
    const index = costCenters.findIndex(cc => cc.id === id);
    
    if (index === -1) {
      throw new Error(`Cost center with id ${id} not found`);
    }

    const updatedCostCenter = {
      ...costCenters[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    costCenters[index] = updatedCostCenter;
    this.saveCostCenters(costCenters);
    return updatedCostCenter;
  }

  async deleteCostCenter(id: string): Promise<void> {
    const costCenters = this.loadCostCenters();
    const filteredCostCenters = costCenters.filter(cc => cc.id !== id);
    this.saveCostCenters(filteredCostCenters);
  }

  async getServiceMappings(): Promise<ServiceCostMapping[]> {
    return this.loadServiceMappings();
  }

  async getCostCenterForService(serviceType: string): Promise<string | null> {
    const mappings = this.loadServiceMappings();
    const mapping = mappings.find(m => m.serviceType === serviceType && m.isActive);
    return mapping ? mapping.defaultCostCenter : null;
  }

  async assignCostCenterToEntry(entryId: string, costCenterId: string, percentage: number = 100): Promise<CostCenterAssignment> {
    // In a real implementation, this would be stored in the database
    // For now, we'll return a mock assignment
    const assignment: CostCenterAssignment = {
      entryId,
      costCenterId,
      percentage,
      assignedBy: 'current-user',
      assignedAt: new Date().toISOString(),
      notes: 'Auto-assigned based on service type'
    };

    return assignment;
  }

  async getLedgerByCostCenter(costCenterId: string): Promise<LedgerEntry[]> {
    // This would integrate with the ledger service to get entries by cost center
    // For now, return empty array as this would require integration with the ledger service
    return [];
  }

  async getCostCenterAnalytics(costCenterId: string, startDate?: string, endDate?: string): Promise<CostCenterAnalytics> {
    const costCenter = await this.getCostCenterById(costCenterId);
    if (!costCenter) {
      throw new Error(`Cost center with id ${costCenterId} not found`);
    }

    // Mock analytics data - in real implementation, this would aggregate from ledger entries
    const analytics: CostCenterAnalytics = {
      costCenterId,
      costCenterName: costCenter.name,
      totalRevenue: 125000,
      totalExpenses: 45200,
      netProfit: 79800,
      profitMargin: 63.84,
      transactionCount: 156,
      averageTransactionValue: 801.28,
      topServices: [
        { serviceName: 'IVF', revenue: 45000, count: 18 },
        { serviceName: 'Embryo Transfer', revenue: 32400, count: 18 },
        { serviceName: 'Ultrasound', revenue: 22500, count: 150 },
        { serviceName: 'Blood Analysis', revenue: 15750, count: 210 },
        { serviceName: 'Hormone Sales', revenue: 9350, count: 47 }
      ],
      monthlyTrends: [
        { month: '2024-01', revenue: 28000, expenses: 12500, profit: 15500 },
        { month: '2024-02', revenue: 32000, expenses: 14200, profit: 17800 },
        { month: '2024-03', revenue: 35000, expenses: 18500, profit: 16500 },
        { month: '2024-04', revenue: 30000, expenses: 16800, profit: 13200 }
      ]
    };

    return analytics;
  }

  async updateBudgetSpent(costCenterId: string, amount: number): Promise<void> {
    const costCenter = await this.getCostCenterById(costCenterId);
    if (costCenter) {
      await this.updateCostCenter(costCenterId, {
        currentSpent: costCenter.currentSpent + amount
      });
    }
  }

  async getBudgetStatus(costCenterId: string): Promise<'UNDER_BUDGET' | 'AT_BUDGET' | 'OVER_BUDGET' | 'NO_BUDGET'> {
    const costCenter = await this.getCostCenterById(costCenterId);
    if (!costCenter || !costCenter.budgetLimit) {
      return 'NO_BUDGET';
    }

    const utilization = costCenter.currentSpent / costCenter.budgetLimit;
    
    if (utilization > 1.0) return 'OVER_BUDGET';
    if (utilization >= 0.8) return 'AT_BUDGET';
    return 'UNDER_BUDGET';
  }

  async getDepartmentSummary(): Promise<{
    department: CostCenterDepartment;
    totalBudget: number;
    totalSpent: number;
    costCenterCount: number;
    utilizationRate: number;
  }[]> {
    const costCenters = this.loadCostCenters();
    const departmentMap = new Map<CostCenterDepartment, {
      totalBudget: number;
      totalSpent: number;
      count: number;
    }>();

    costCenters.forEach(cc => {
      const dept = cc.department as CostCenterDepartment;
      if (!departmentMap.has(dept)) {
        departmentMap.set(dept, { totalBudget: 0, totalSpent: 0, count: 0 });
      }

      const deptData = departmentMap.get(dept)!;
      deptData.totalBudget += cc.budgetLimit || 0;
      deptData.totalSpent += cc.currentSpent;
      deptData.count += 1;
    });

    return Array.from(departmentMap.entries()).map(([department, data]) => ({
      department,
      totalBudget: data.totalBudget,
      totalSpent: data.totalSpent,
      costCenterCount: data.count,
      utilizationRate: data.totalBudget > 0 ? (data.totalSpent / data.totalBudget) * 100 : 0
    }));
  }

  async resetToMockData(): Promise<void> {
    const mockCostCenters = this.generateMockCostCenters();
    const mockMappings = this.generateMockServiceMappings();
    this.saveCostCenters(mockCostCenters);
    this.saveServiceMappings(mockMappings);
  }
}

export const costCenterService = new CostCenterService(); 