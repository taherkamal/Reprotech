import { LedgerEntry, LedgerFilters, LedgerStats, EntitySummary } from '../types/ledgerTypes';

const STORAGE_KEY = 'reprotech_ledger_entries';

class LedgerService {
  private generateMockData(): LedgerEntry[] {
    const mockEntries: LedgerEntry[] = [
      // Customer entries
      {
        id: 'LE-001',
        date: '2024-01-15',
        entityType: 'Customer',
        entityName: 'Al-Rashid Veterinary Clinic',
        reference: 'INV-2024-001',
        service: 'Embryo Transfer',
        description: 'Embryo transfer service for 5 Holstein cows',
        debit: 2500.00,
        credit: 0,
        balance: 2500.00,
        dueDate: '2024-02-15',
        status: 'Paid',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-20T14:15:00Z'
      },
      {
        id: 'LE-002',
        date: '2024-01-20',
        entityType: 'Customer',
        entityName: 'Kingdom Dairy Farm',
        reference: 'INV-2024-002',
        service: 'Ultrasound Examination',
        description: 'Pregnancy check for 20 dairy cows',
        debit: 1200.00,
        credit: 0,
        balance: 1200.00,
        dueDate: '2024-02-20',
        status: 'Pending',
        createdAt: '2024-01-20T09:45:00Z',
        updatedAt: '2024-01-20T09:45:00Z'
      },
      {
        id: 'LE-003',
        date: '2024-01-25',
        entityType: 'Customer',
        entityName: 'Modern Livestock Co.',
        reference: 'INV-2024-003',
        service: 'Artificial Insemination',
        description: 'AI service for 15 breeding cows',
        debit: 1875.00,
        credit: 0,
        balance: 1875.00,
        dueDate: '2024-01-25',
        status: 'Overdue',
        createdAt: '2024-01-25T11:20:00Z',
        updatedAt: '2024-01-25T11:20:00Z'
      },
      {
        id: 'LE-004',
        date: '2024-02-01',
        entityType: 'Customer',
        entityName: 'Al-Rashid Veterinary Clinic',
        reference: 'PAY-2024-001',
        service: 'Payment',
        description: 'Payment received for invoice INV-2024-001',
        debit: 0,
        credit: 2500.00,
        balance: 0,
        status: 'Paid',
        createdAt: '2024-02-01T13:30:00Z',
        updatedAt: '2024-02-01T13:30:00Z'
      },
      {
        id: 'LE-005',
        date: '2024-02-10',
        entityType: 'Customer',
        entityName: 'Desert Camel Ranch',
        reference: 'INV-2024-004',
        service: 'Camel Reproduction',
        description: 'Camel embryo transfer and monitoring',
        debit: 3200.00,
        credit: 0,
        balance: 3200.00,
        dueDate: '2024-03-10',
        status: 'Pending',
        createdAt: '2024-02-10T08:15:00Z',
        updatedAt: '2024-02-10T08:15:00Z'
      },
      // Supplier entries
      {
        id: 'LE-006',
        date: '2024-01-18',
        entityType: 'Supplier',
        entityName: 'MedVet Supply Co.',
        reference: 'PO-2024-001',
        service: 'Medical Supplies',
        description: 'Ultrasound gel and pregnancy test kits',
        debit: 0,
        credit: 850.00,
        balance: -850.00,
        dueDate: '2024-02-18',
        status: 'Paid',
        createdAt: '2024-01-18T16:45:00Z',
        updatedAt: '2024-01-25T10:30:00Z'
      },
      {
        id: 'LE-007',
        date: '2024-01-22',
        entityType: 'Supplier',
        entityName: 'Genetics Solutions Ltd.',
        reference: 'PO-2024-002',
        service: 'Genetic Testing',
        description: 'DNA analysis and genetic testing services',
        debit: 0,
        credit: 1500.00,
        balance: -1500.00,
        dueDate: '2024-02-22',
        status: 'Pending',
        createdAt: '2024-01-22T12:00:00Z',
        updatedAt: '2024-01-22T12:00:00Z'
      },
      {
        id: 'LE-008',
        date: '2024-01-28',
        entityType: 'Supplier',
        entityName: 'BioTech Equipment',
        reference: 'PO-2024-003',
        service: 'Equipment Maintenance',
        description: 'Ultrasound machine calibration and repair',
        debit: 0,
        credit: 2200.00,
        balance: -2200.00,
        dueDate: '2024-01-28',
        status: 'Overdue',
        createdAt: '2024-01-28T14:30:00Z',
        updatedAt: '2024-01-28T14:30:00Z'
      },
      {
        id: 'LE-009',
        date: '2024-02-05',
        entityType: 'Supplier',
        entityName: 'Pharmaceuticals Plus',
        reference: 'PO-2024-004',
        service: 'Hormones & Medications',
        description: 'Synchronization hormones and antibiotics',
        debit: 0,
        credit: 950.00,
        balance: -950.00,
        dueDate: '2024-03-05',
        status: 'Pending',
        createdAt: '2024-02-05T09:20:00Z',
        updatedAt: '2024-02-05T09:20:00Z'
      },
      {
        id: 'LE-010',
        date: '2024-02-12',
        entityType: 'Supplier',
        entityName: 'Lab Services Pro',
        reference: 'PO-2024-005',
        service: 'Laboratory Analysis',
        description: 'Blood work and hormone level testing',
        debit: 0,
        credit: 675.00,
        balance: -675.00,
        dueDate: '2024-03-12',
        status: 'Pending',
        createdAt: '2024-02-12T15:45:00Z',
        updatedAt: '2024-02-12T15:45:00Z'
      },
      // Additional overdue entries for aging report testing
      {
        id: 'LE-011',
        date: '2023-11-15',
        entityType: 'Customer',
        entityName: 'Heritage Livestock',
        reference: 'INV-2023-045',
        service: 'Breeding Services',
        description: 'Comprehensive breeding program',
        debit: 4500.00,
        credit: 0,
        balance: 4500.00,
        dueDate: '2023-12-15',
        status: 'Overdue',
        createdAt: '2023-11-15T10:00:00Z',
        updatedAt: '2023-11-15T10:00:00Z'
      },
      {
        id: 'LE-012',
        date: '2023-10-20',
        entityType: 'Customer',
        entityName: 'Premium Cattle Co.',
        reference: 'INV-2023-038',
        service: 'Embryo Transfer',
        description: 'Premium embryo transfer service',
        debit: 3750.00,
        credit: 0,
        balance: 3750.00,
        dueDate: '2023-11-20',
        status: 'Overdue',
        createdAt: '2023-10-20T11:30:00Z',
        updatedAt: '2023-10-20T11:30:00Z'
      }
    ];

    return mockEntries;
  }

  private loadFromStorage(): LedgerEntry[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const mockData = this.generateMockData();
        this.saveToStorage(mockData);
        return mockData;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading ledger data:', error);
      return this.generateMockData();
    }
  }

  private saveToStorage(entries: LedgerEntry[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving ledger data:', error);
    }
  }

  private calculateRunningBalance(entries: LedgerEntry[]): LedgerEntry[] {
    const entitiesBalance: { [key: string]: number } = {};
    
    return entries.map(entry => {
      const entityKey = `${entry.entityType}-${entry.entityName}`;
      
      if (!entitiesBalance[entityKey]) {
        entitiesBalance[entityKey] = 0;
      }
      
      if (entry.entityType === 'Customer') {
        entitiesBalance[entityKey] += entry.debit - entry.credit;
      } else {
        entitiesBalance[entityKey] += entry.credit - entry.debit;
      }
      
      return {
        ...entry,
        balance: entitiesBalance[entityKey]
      };
    });
  }

  private updateEntryStatus(entry: LedgerEntry): LedgerEntry {
    if (entry.status === 'Paid') return entry;
    
    const now = new Date();
    const dueDate = entry.dueDate ? new Date(entry.dueDate) : null;
    
    if (dueDate && now > dueDate) {
      return { ...entry, status: 'Overdue' };
    }
    
    return { ...entry, status: 'Pending' };
  }

  async getAllEntries(): Promise<LedgerEntry[]> {
    const entries = this.loadFromStorage();
    const balancedEntries = this.calculateRunningBalance(entries);
    const updatedEntries = balancedEntries.map(this.updateEntryStatus);
    
    if (JSON.stringify(entries) !== JSON.stringify(updatedEntries)) {
      this.saveToStorage(updatedEntries);
    }
    
    return updatedEntries;
  }

  async getLedgerByEntityType(entityType: 'Customer' | 'Supplier'): Promise<LedgerEntry[]> {
    const entries = await this.getAllEntries();
    return entries.filter(entry => 
      entry.entityType === entityType && 
      // Exclude payroll entries from aging analysis (they are expenses, not receivables)
      entry.service !== 'Payroll' &&
      entry.excludeFromAging !== true
    );
  }

  async getLedgerByEntity(entityName: string): Promise<LedgerEntry[]> {
    const entries = await this.getAllEntries();
    return entries.filter(entry => entry.entityName === entityName);
  }

  async getFilteredEntries(filters: LedgerFilters): Promise<LedgerEntry[]> {
    let entries = await this.getAllEntries();

    if (filters.entityType) {
      entries = entries.filter(entry => entry.entityType === filters.entityType);
    }

    if (filters.entityName) {
      entries = entries.filter(entry => 
        entry.entityName.toLowerCase().includes(filters.entityName!.toLowerCase())
      );
    }

    if (filters.dateFrom) {
      entries = entries.filter(entry => entry.date >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      entries = entries.filter(entry => entry.date <= filters.dateTo!);
    }

    if (filters.status) {
      entries = entries.filter(entry => entry.status === filters.status);
    }

    if (filters.service) {
      entries = entries.filter(entry => 
        entry.service.toLowerCase().includes(filters.service!.toLowerCase())
      );
    }

    if (filters.reference) {
      entries = entries.filter(entry => 
        entry.reference.toLowerCase().includes(filters.reference!.toLowerCase())
      );
    }

    return entries;
  }

  async addLedgerEntry(entry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<LedgerEntry> {
    const entries = await this.getAllEntries();
    const newEntry: LedgerEntry = {
      ...entry,
      id: `LE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    entries.push(newEntry);
    const balancedEntries = this.calculateRunningBalance(entries);
    this.saveToStorage(balancedEntries);
    
    return newEntry;
  }

  async updateLedgerEntry(id: string, updates: Partial<LedgerEntry>): Promise<LedgerEntry> {
    const entries = await this.getAllEntries();
    const index = entries.findIndex(entry => entry.id === id);
    
    if (index === -1) {
      throw new Error(`Ledger entry with id ${id} not found`);
    }

    const updatedEntry = {
      ...entries[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    entries[index] = updatedEntry;
    const balancedEntries = this.calculateRunningBalance(entries);
    this.saveToStorage(balancedEntries);
    
    return updatedEntry;
  }

  async deleteLedgerEntry(id: string): Promise<void> {
    const entries = await this.getAllEntries();
    const filteredEntries = entries.filter(entry => entry.id !== id);
    
    const balancedEntries = this.calculateRunningBalance(filteredEntries);
    this.saveToStorage(balancedEntries);
  }

  async markAsPaid(id: string): Promise<LedgerEntry> {
    return this.updateLedgerEntry(id, { 
      status: 'Paid',
      updatedAt: new Date().toISOString()
    });
  }

  async calculateBalance(entityName: string): Promise<number> {
    const entries = await this.getLedgerByEntity(entityName);
    return entries.reduce((balance, entry) => {
      if (entry.entityType === 'Customer') {
        return balance + entry.debit - entry.credit;
      } else {
        return balance + entry.credit - entry.debit;
      }
    }, 0);
  }

  async getLedgerStats(filters?: LedgerFilters): Promise<LedgerStats> {
    const entries = filters ? await this.getFilteredEntries(filters) : await this.getAllEntries();
    
    const totalDebit = entries.reduce((sum, entry) => sum + entry.debit, 0);
    const totalCredit = entries.reduce((sum, entry) => sum + entry.credit, 0);
    const balance = totalDebit - totalCredit;
    
    const pendingEntries = entries.filter(entry => entry.status === 'Pending');
    const overdueEntries = entries.filter(entry => entry.status === 'Overdue');
    const paidEntries = entries.filter(entry => entry.status === 'Paid');
    
    const pendingAmount = pendingEntries.reduce((sum, entry) => sum + (entry.debit - entry.credit), 0);
    const overdueAmount = overdueEntries.reduce((sum, entry) => sum + (entry.debit - entry.credit), 0);
    const paidAmount = paidEntries.reduce((sum, entry) => sum + (entry.debit - entry.credit), 0);

    return {
      totalDebit,
      totalCredit,
      balance,
      pendingAmount,
      overdueAmount,
      paidAmount,
      totalEntries: entries.length
    };
  }

  async getEntitySummaries(entityType?: 'Customer' | 'Supplier'): Promise<EntitySummary[]> {
    const entries = entityType ? await this.getLedgerByEntityType(entityType) : await this.getAllEntries();
    const entityMap = new Map<string, LedgerEntry[]>();
    
    entries.forEach(entry => {
      const key = `${entry.entityType}-${entry.entityName}`;
      if (!entityMap.has(key)) {
        entityMap.set(key, []);
      }
      entityMap.get(key)!.push(entry);
    });

    const summaries: EntitySummary[] = [];
    
    for (const [key, entityEntries] of entityMap) {
      const firstEntry = entityEntries[0];
      const totalBalance = entityEntries.reduce((sum, entry) => sum + entry.balance, 0);
      const pendingAmount = entityEntries
        .filter(entry => entry.status === 'Pending')
        .reduce((sum, entry) => sum + (entry.debit - entry.credit), 0);
      const overdueAmount = entityEntries
        .filter(entry => entry.status === 'Overdue')
        .reduce((sum, entry) => sum + (entry.debit - entry.credit), 0);
      
      const lastTransaction = entityEntries
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
        .date;

      summaries.push({
        entityName: firstEntry.entityName,
        entityType: firstEntry.entityType,
        totalBalance,
        totalPending: pendingAmount,
        totalOverdue: overdueAmount,
        lastTransaction,
        entryCount: entityEntries.length
      });
    }

    return summaries.sort((a, b) => a.entityName.localeCompare(b.entityName));
  }

  async clearAllEntries(): Promise<void> {
    localStorage.removeItem(STORAGE_KEY);
  }

  async resetToMockData(): Promise<void> {
    const mockData = this.generateMockData();
    this.saveToStorage(mockData);
  }
}

export const ledgerService = new LedgerService(); 