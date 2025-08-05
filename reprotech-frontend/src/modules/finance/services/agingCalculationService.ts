import { LedgerEntry, AgingBucket, AgingSummary } from '../types/ledgerTypes';

class AgingCalculationService {
  private getDaysOverdue(dueDate: string): number {
    const now = new Date();
    const due = new Date(dueDate);
    const timeDiff = now.getTime() - due.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  private categorizeByAge(entries: LedgerEntry[]): AgingBucket {
    const aging: AgingBucket = {
      current: [],
      overdue30: [],
      overdue60: [],
      overdue90: [],
      overdue120plus: []
    };

    entries.forEach(entry => {
      // Only consider entries with outstanding balances (debit > credit for customers, credit > debit for suppliers)
      const hasOutstandingBalance = entry.entityType === 'Customer' 
        ? entry.debit > entry.credit 
        : entry.credit > entry.debit;

      if (!hasOutstandingBalance || entry.status === 'Paid') {
        aging.current.push(entry);
        return;
      }

      if (!entry.dueDate) {
        aging.current.push(entry);
        return;
      }

      const daysOverdue = this.getDaysOverdue(entry.dueDate);

      if (daysOverdue <= 0) {
        aging.current.push(entry);
      } else if (daysOverdue <= 30) {
        aging.overdue30.push(entry);
      } else if (daysOverdue <= 60) {
        aging.overdue60.push(entry);
      } else if (daysOverdue <= 90) {
        aging.overdue90.push(entry);
      } else {
        aging.overdue120plus.push(entry);
      }
    });

    return aging;
  }

  private calculateBucketAmount(entries: LedgerEntry[]): number {
    return entries.reduce((sum, entry) => {
      if (entry.entityType === 'Customer') {
        return sum + (entry.debit - entry.credit);
      } else {
        return sum + (entry.credit - entry.debit);
      }
    }, 0);
  }

  getAgingSummary(ledgerEntries: LedgerEntry[]): AgingSummary {
    const aging = this.categorizeByAge(ledgerEntries);

    const currentTotal = this.calculateBucketAmount(aging.current);
    const overdue30Total = this.calculateBucketAmount(aging.overdue30);
    const overdue60Total = this.calculateBucketAmount(aging.overdue60);
    const overdue90Total = this.calculateBucketAmount(aging.overdue90);
    const overdue120plusTotal = this.calculateBucketAmount(aging.overdue120plus);

    const totalOverdue = overdue30Total + overdue60Total + overdue90Total + overdue120plusTotal;
    const totalPending = currentTotal + totalOverdue;
    const totalCount = ledgerEntries.length;

    return {
      current: {
        entries: aging.current,
        total: currentTotal,
        count: aging.current.length
      },
      overdue30: {
        entries: aging.overdue30,
        total: overdue30Total,
        count: aging.overdue30.length
      },
      overdue60: {
        entries: aging.overdue60,
        total: overdue60Total,
        count: aging.overdue60.length
      },
      overdue90: {
        entries: aging.overdue90,
        total: overdue90Total,
        count: aging.overdue90.length
      },
      overdue120plus: {
        entries: aging.overdue120plus,
        total: overdue120plusTotal,
        count: aging.overdue120plus.length
      },
      totalPending,
      totalOverdue,
      totalCount
    };
  }

  getAgingByEntityType(ledgerEntries: LedgerEntry[], entityType: 'Customer' | 'Supplier'): AgingSummary {
    const filteredEntries = ledgerEntries.filter(entry => entry.entityType === entityType);
    return this.getAgingSummary(filteredEntries);
  }

  getAgingByEntity(ledgerEntries: LedgerEntry[], entityName: string): AgingSummary {
    const filteredEntries = ledgerEntries.filter(entry => entry.entityName === entityName);
    return this.getAgingSummary(filteredEntries);
  }

  getOverdueEntries(ledgerEntries: LedgerEntry[], minimumDays: number = 1): LedgerEntry[] {
    return ledgerEntries.filter(entry => {
      if (!entry.dueDate || entry.status === 'Paid') return false;
      
      const daysOverdue = this.getDaysOverdue(entry.dueDate);
      return daysOverdue >= minimumDays;
    });
  }

  getCriticalOverdueEntries(ledgerEntries: LedgerEntry[], criticalDays: number = 90): LedgerEntry[] {
    return this.getOverdueEntries(ledgerEntries, criticalDays);
  }

  getAgingStatistics(ledgerEntries: LedgerEntry[]): {
    averageDaysOverdue: number;
    worstOverdueEntry: LedgerEntry | null;
    totalOverdueCount: number;
    overduePercentage: number;
  } {
    const overdueEntries = this.getOverdueEntries(ledgerEntries);
    
    if (overdueEntries.length === 0) {
      return {
        averageDaysOverdue: 0,
        worstOverdueEntry: null,
        totalOverdueCount: 0,
        overduePercentage: 0
      };
    }

    const totalDaysOverdue = overdueEntries.reduce((sum, entry) => {
      return sum + (entry.dueDate ? this.getDaysOverdue(entry.dueDate) : 0);
    }, 0);

    const averageDaysOverdue = totalDaysOverdue / overdueEntries.length;

    const worstOverdueEntry = overdueEntries.reduce((worst, entry) => {
      if (!entry.dueDate) return worst;
      const daysOverdue = this.getDaysOverdue(entry.dueDate);
      if (!worst || !worst.dueDate) return entry;
      
      const worstDays = this.getDaysOverdue(worst.dueDate);
      return daysOverdue > worstDays ? entry : worst;
    }, null as LedgerEntry | null);

    const totalEntries = ledgerEntries.length;
    const overduePercentage = (overdueEntries.length / totalEntries) * 100;

    return {
      averageDaysOverdue,
      worstOverdueEntry,
      totalOverdueCount: overdueEntries.length,
      overduePercentage
    };
  }

  getAgingTrends(ledgerEntries: LedgerEntry[], months: number = 12): {
    month: string;
    totalOverdue: number;
    overdueCount: number;
    averageAmount: number;
  }[] {
    const trends: { [key: string]: { total: number; count: number } } = {};
    const now = new Date();
    
    // Initialize last N months
    for (let i = 0; i < months; i++) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = monthDate.toISOString().substring(0, 7); // YYYY-MM format
      trends[monthKey] = { total: 0, count: 0 };
    }

    ledgerEntries.forEach(entry => {
      if (!entry.dueDate || entry.status === 'Paid') return;
      
      const daysOverdue = this.getDaysOverdue(entry.dueDate);
      if (daysOverdue <= 0) return;

      const entryDate = new Date(entry.date);
      const monthKey = entryDate.toISOString().substring(0, 7);
      
      if (trends[monthKey]) {
        const amount = entry.entityType === 'Customer' 
          ? entry.debit - entry.credit 
          : entry.credit - entry.debit;
        
        trends[monthKey].total += amount;
        trends[monthKey].count += 1;
      }
    });

    return Object.entries(trends)
      .map(([month, data]) => ({
        month,
        totalOverdue: data.total,
        overdueCount: data.count,
        averageAmount: data.count > 0 ? data.total / data.count : 0
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  getEntityAgingRanking(ledgerEntries: LedgerEntry[], entityType?: 'Customer' | 'Supplier'): {
    entityName: string;
    entityType: 'Customer' | 'Supplier';
    totalOverdue: number;
    overdueCount: number;
    averageDaysOverdue: number;
    worstOverdueDays: number;
  }[] {
    const filteredEntries = entityType 
      ? ledgerEntries.filter(entry => entry.entityType === entityType)
      : ledgerEntries;

    const entityMap = new Map<string, LedgerEntry[]>();
    
    filteredEntries.forEach(entry => {
      const key = `${entry.entityType}-${entry.entityName}`;
      if (!entityMap.has(key)) {
        entityMap.set(key, []);
      }
      entityMap.get(key)!.push(entry);
    });

    const rankings: {
      entityName: string;
      entityType: 'Customer' | 'Supplier';
      totalOverdue: number;
      overdueCount: number;
      averageDaysOverdue: number;
      worstOverdueDays: number;
    }[] = [];

    for (const [key, entityEntries] of entityMap) {
      const firstEntry = entityEntries[0];
      const overdueEntries = this.getOverdueEntries(entityEntries);
      
      if (overdueEntries.length === 0) continue;

      const totalOverdue = this.calculateBucketAmount(overdueEntries);
      const totalDaysOverdue = overdueEntries.reduce((sum, entry) => {
        return sum + (entry.dueDate ? this.getDaysOverdue(entry.dueDate) : 0);
      }, 0);

      const averageDaysOverdue = totalDaysOverdue / overdueEntries.length;
      const worstOverdueDays = Math.max(...overdueEntries.map(entry => 
        entry.dueDate ? this.getDaysOverdue(entry.dueDate) : 0
      ));

      rankings.push({
        entityName: firstEntry.entityName,
        entityType: firstEntry.entityType,
        totalOverdue,
        overdueCount: overdueEntries.length,
        averageDaysOverdue,
        worstOverdueDays
      });
    }

    return rankings.sort((a, b) => b.totalOverdue - a.totalOverdue);
  }

  formatAgingForExport(agingSummary: AgingSummary): {
    bucket: string;
    amount: number;
    count: number;
    percentage: number;
  }[] {
    const total = agingSummary.totalPending;
    
    return [
      {
        bucket: 'Current (0-30 days)',
        amount: agingSummary.current.total,
        count: agingSummary.current.count,
        percentage: total > 0 ? (agingSummary.current.total / total) * 100 : 0
      },
      {
        bucket: 'Overdue (31-60 days)',
        amount: agingSummary.overdue30.total,
        count: agingSummary.overdue30.count,
        percentage: total > 0 ? (agingSummary.overdue30.total / total) * 100 : 0
      },
      {
        bucket: 'Overdue (61-90 days)',
        amount: agingSummary.overdue60.total,
        count: agingSummary.overdue60.count,
        percentage: total > 0 ? (agingSummary.overdue60.total / total) * 100 : 0
      },
      {
        bucket: 'Overdue (91-120 days)',
        amount: agingSummary.overdue90.total,
        count: agingSummary.overdue90.count,
        percentage: total > 0 ? (agingSummary.overdue90.total / total) * 100 : 0
      },
      {
        bucket: 'Overdue (120+ days)',
        amount: agingSummary.overdue120plus.total,
        count: agingSummary.overdue120plus.count,
        percentage: total > 0 ? (agingSummary.overdue120plus.total / total) * 100 : 0
      }
    ];
  }
}

export const agingCalculationService = new AgingCalculationService(); 