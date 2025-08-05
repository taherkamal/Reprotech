import {
  TaxProfile,
  TaxTransaction,
  TaxType,
  TaxApplicationScope,
  TaxTransactionStatus,
  TaxCalculationRequest,
  TaxCalculationResponse,
  TaxBreakdownItem,
  TaxReport,
  TaxReportType,
  TaxReportSummary,
  TaxDashboardData,
  TaxConfiguration,
  TaxFilter,
  TaxSortField,
  TaxValidationResult,
  TaxDeadline,
  TaxAlert,
  TaxKPI,
  LedgerEntryData
} from '../types/taxTypes';

// Storage keys for local data persistence
const TAX_PROFILES_KEY = 'reprotech_tax_profiles';
const TAX_TRANSACTIONS_KEY = 'reprotech_tax_transactions';
const TAX_CONFIGURATION_KEY = 'reprotech_tax_configuration';
const TAX_REPORTS_KEY = 'reprotech_tax_reports';

class TaxService {
  private configuration: TaxConfiguration = {
    id: 'default',
    companyInfo: {
      companyName: 'Reprotech Biotechnology Solutions',
      legalName: 'Reprotech Biotechnology Solutions LLC',
      taxRegistrationNumber: 'TRN-123456789',
      vatRegistrationNumber: 'VAT-300123456789003',
      zakatCertificateNumber: 'ZAK-987654321',
      commercialRegistrationNumber: 'CR-1010123456',
      address: {
        street: '123 Innovation District',
        city: 'Riyadh',
        state: 'Riyadh Province',
        postalCode: '11564',
        country: 'Saudi Arabia'
      },
      taxContactPerson: 'Omar Hassan',
      taxContactEmail: 'tax@reprotech.com',
      taxContactPhone: '+966 11 123 4567',
      taxRegistrationDate: '2020-01-01',
      vatRegistrationDate: '2020-01-01',
      zakatRegistrationDate: '2020-01-01'
    },
    defaultSettings: {
      defaultVATRate: 0.15, // 15% VAT for KSA
      defaultWHTRate: 0.05, // 5% WHT
      defaultZakatRate: 0.025, // 2.5% Zakat
      autoApplyVAT: true,
      autoApplyWHT: true,
      autoCalculateZakat: true,
      vatPayableAccount: '2110',
      vatReceivableAccount: '1140',
      whtPayableAccount: '2120',
      zakatPayableAccount: '2130'
    },
    complianceSettings: {
      vatFilingFrequency: 'Monthly',
      whtFilingFrequency: 'Monthly',
      zakatFilingFrequency: 'Annually',
      vatReturnDueDate: 20, // 20th of following month
      whtStatementDueDate: 15, // 15th of following month
      zakatDeclarationDueDate: '04-30', // April 30th
      vatRegistrationThreshold: 375000, // SAR
      whtMinimumThreshold: 1000, // SAR
      zakatMinimumThreshold: 85000, // SAR (Nisab)
      enableComplianceChecks: true,
      requireTaxNumberValidation: true,
      enforceFilingDeadlines: true
    },
    integrationSettings: {
      integrateWithInvoicing: true,
      integrateWithPayroll: true,
      integrateWithProcurement: true,
      integrateWithLedger: true,
      externalTaxSystemEnabled: false,
      autoPostToLedger: true,
      autoGenerateReports: true,
      autoSubmitReturns: false
    },
    primaryCountry: 'Saudi Arabia',
    operatingCountries: ['Saudi Arabia', 'UAE', 'Kuwait'],
    baseCurrency: 'SAR',
    roundingMethod: 'Round',
    roundingPrecision: 2,
    auditTrailEnabled: true,
    documentRetentionYears: 7,
    approvalWorkflowEnabled: true,
    notificationSettings: {
      enableEmailNotifications: true,
      notificationEmails: ['tax@reprotech.com', 'finance@reprotech.com'],
      filingReminders: true,
      paymentReminders: true,
      complianceAlerts: true,
      reminderDaysBeforeDue: [30, 15, 7, 3, 1],
      escalationHours: 24
    },
    lastUpdatedAt: new Date().toISOString(),
    lastUpdatedBy: 'admin@reprotech.com'
  };

  // Generate mock tax profiles
  private generateMockTaxProfiles(): TaxProfile[] {
    return [
      {
        id: 'VAT-KSA-15',
        name: 'KSA VAT 15%',
        country: 'Saudi Arabia',
        region: 'Kingdom of Saudi Arabia',
        taxType: TaxType.VAT,
        rate: 0.15,
        appliesTo: [TaxApplicationScope.SALES, TaxApplicationScope.PURCHASES, TaxApplicationScope.SERVICES],
        effectiveDate: '2020-01-01',
        isActive: true,
        description: 'Standard Value Added Tax for Saudi Arabia',
        taxCode: 'VAT-15',
        accountCode: '2110',
        reportingCategory: 'Standard VAT',
        filingFrequency: 'Monthly',
        dueDate: 20,
        requiresDeclaration: true,
        minimumThreshold: 375000,
        taxAuthority: 'Zakat, Tax and Customs Authority (ZATCA)',
        registrationNumber: 'VAT-300123456789003',
        contactInfo: {
          name: 'ZATCA Customer Service',
          phone: '+966 19999',
          email: 'info@zatca.gov.sa',
          website: 'https://zatca.gov.sa',
          address: 'Riyadh, Saudi Arabia'
        },
        createdAt: '2020-01-01T00:00:00Z',
        createdBy: 'system',
        updatedAt: '2025-01-01T00:00:00Z',
        updatedBy: 'admin@reprotech.com'
      },
      {
        id: 'WHT-KSA-5',
        name: 'KSA Withholding Tax 5%',
        country: 'Saudi Arabia',
        taxType: TaxType.WHT,
        rate: 0.05,
        appliesTo: [TaxApplicationScope.PURCHASES, TaxApplicationScope.SERVICES],
        effectiveDate: '2020-01-01',
        isActive: true,
        description: 'Withholding tax on supplier payments',
        taxCode: 'WHT-5',
        accountCode: '2120',
        reportingCategory: 'Withholding Tax',
        filingFrequency: 'Monthly',
        dueDate: 15,
        requiresDeclaration: true,
        minimumThreshold: 1000,
        taxAuthority: 'Zakat, Tax and Customs Authority (ZATCA)',
        registrationNumber: 'WHT-300123456789003',
        createdAt: '2020-01-01T00:00:00Z',
        createdBy: 'system',
        updatedAt: '2025-01-01T00:00:00Z',
        updatedBy: 'admin@reprotech.com'
      },
      {
        id: 'ZAKAT-KSA-2.5',
        name: 'KSA Zakat 2.5%',
        country: 'Saudi Arabia',
        taxType: TaxType.ZAKAT,
        rate: 0.025,
        appliesTo: [TaxApplicationScope.ALL],
        effectiveDate: '2020-01-01',
        isActive: true,
        description: 'Islamic Zakat calculation',
        taxCode: 'ZAK-2.5',
        accountCode: '2130',
        reportingCategory: 'Zakat',
        filingFrequency: 'Annually',
        dueDate: 30,
        requiresDeclaration: true,
        minimumThreshold: 85000, // Nisab amount
        taxAuthority: 'Zakat, Tax and Customs Authority (ZATCA)',
        registrationNumber: 'ZAK-987654321',
        createdAt: '2020-01-01T00:00:00Z',
        createdBy: 'system',
        updatedAt: '2025-01-01T00:00:00Z',
        updatedBy: 'admin@reprotech.com'
      },
      {
        id: 'VAT-UAE-5',
        name: 'UAE VAT 5%',
        country: 'UAE',
        taxType: TaxType.VAT,
        rate: 0.05,
        appliesTo: [TaxApplicationScope.SALES, TaxApplicationScope.PURCHASES],
        effectiveDate: '2018-01-01',
        isActive: true,
        description: 'UAE Value Added Tax',
        taxCode: 'UAE-VAT-5',
        accountCode: '2111',
        reportingCategory: 'UAE VAT',
        filingFrequency: 'Quarterly',
        dueDate: 28,
        requiresDeclaration: true,
        minimumThreshold: 187500,
        taxAuthority: 'Federal Tax Authority (FTA)',
        createdAt: '2020-01-01T00:00:00Z',
        createdBy: 'system',
        updatedAt: '2025-01-01T00:00:00Z',
        updatedBy: 'admin@reprotech.com'
      }
    ];
  }

  // Generate mock tax transactions
  private generateMockTransactions(): TaxTransaction[] {
    const profiles = this.generateMockTaxProfiles();
    const transactions: TaxTransaction[] = [];

    // Generate sample transactions for the last 6 months
    const months = ['2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12'];
    
    months.forEach((month, monthIndex) => {
      // VAT transactions
      for (let i = 1; i <= 15; i++) {
        const vatProfile = profiles.find(p => p.taxType === TaxType.VAT && p.country === 'Saudi Arabia')!;
        const baseAmount = Math.floor(Math.random() * 50000) + 5000;
        const taxAmount = baseAmount * vatProfile.rate;
        
        transactions.push({
          id: `VAT-${month}-${i.toString().padStart(3, '0')}`,
          reference: `INV-${month}-${i.toString().padStart(4, '0')}`,
          taxProfileId: vatProfile.id,
          taxProfile: vatProfile,
          entityType: 'Customer',
          entityId: `CUST-${Math.floor(Math.random() * 100) + 1}`,
          entityName: `Customer ${Math.floor(Math.random() * 100) + 1}`,
          entityTaxNumber: `TIN-${Math.floor(Math.random() * 1000000000)}`,
          transactionType: 'Invoice',
          transactionId: `INV-${month}-${i.toString().padStart(4, '0')}`,
          transactionDate: `${month}-${Math.floor(Math.random() * 28) + 1}`,
          baseAmount,
          taxableAmount: baseAmount,
          taxRate: vatProfile.rate,
          taxAmount,
          totalAmount: baseAmount + taxAmount,
          taxBreakdown: [{
            taxType: TaxType.VAT,
            taxCode: vatProfile.taxCode,
            description: 'VAT 15%',
            rate: vatProfile.rate,
            taxableAmount: baseAmount,
            taxAmount
          }],
          status: monthIndex < 4 ? TaxTransactionStatus.PAID : TaxTransactionStatus.APPROVED,
          paymentStatus: monthIndex < 4 ? 'Paid' : 'Pending',
          paymentDate: monthIndex < 4 ? `${month}-${Math.floor(Math.random() * 28) + 1}` : undefined,
          declarationPeriod: month,
          declarationStatus: monthIndex < 3 ? 'Accepted' : 'Not Filed',
          ledgerEntryId: `LED-${month}-${i}`,
          invoiceId: `INV-${month}-${i.toString().padStart(4, '0')}`,
          description: `VAT on Invoice ${i}`,
          currency: 'SAR',
          createdAt: `${month}-${Math.floor(Math.random() * 28) + 1}T10:00:00Z`,
          createdBy: 'system',
          lastModifiedAt: `${month}-${Math.floor(Math.random() * 28) + 1}T10:00:00Z`,
          lastModifiedBy: 'system'
        });
      }

      // WHT transactions
      for (let i = 1; i <= 8; i++) {
        const whtProfile = profiles.find(p => p.taxType === TaxType.WHT)!;
        const baseAmount = Math.floor(Math.random() * 30000) + 2000;
        const taxAmount = baseAmount * whtProfile.rate;
        
        transactions.push({
          id: `WHT-${month}-${i.toString().padStart(3, '0')}`,
          reference: `PO-${month}-${i.toString().padStart(4, '0')}`,
          taxProfileId: whtProfile.id,
          taxProfile: whtProfile,
          entityType: 'Supplier',
          entityId: `SUPP-${Math.floor(Math.random() * 50) + 1}`,
          entityName: `Supplier ${Math.floor(Math.random() * 50) + 1}`,
          entityTaxNumber: `TIN-${Math.floor(Math.random() * 1000000000)}`,
          transactionType: 'Purchase',
          transactionId: `PO-${month}-${i.toString().padStart(4, '0')}`,
          transactionDate: `${month}-${Math.floor(Math.random() * 28) + 1}`,
          baseAmount,
          taxableAmount: baseAmount,
          taxRate: whtProfile.rate,
          taxAmount,
          withholdingAmount: taxAmount,
          totalAmount: baseAmount - taxAmount, // Net amount after withholding
          taxBreakdown: [{
            taxType: TaxType.WHT,
            taxCode: whtProfile.taxCode,
            description: 'Withholding Tax 5%',
            rate: whtProfile.rate,
            taxableAmount: baseAmount,
            taxAmount
          }],
          status: monthIndex < 5 ? TaxTransactionStatus.PAID : TaxTransactionStatus.CALCULATED,
          paymentStatus: monthIndex < 5 ? 'Paid' : 'Pending',
          paymentDate: monthIndex < 5 ? `${month}-${Math.floor(Math.random() * 28) + 1}` : undefined,
          declarationPeriod: month,
          declarationStatus: monthIndex < 4 ? 'Filed' : 'Not Filed',
          purchaseOrderId: `PO-${month}-${i.toString().padStart(4, '0')}`,
          description: `WHT on Purchase Order ${i}`,
          currency: 'SAR',
          createdAt: `${month}-${Math.floor(Math.random() * 28) + 1}T10:00:00Z`,
          createdBy: 'system',
          lastModifiedAt: `${month}-${Math.floor(Math.random() * 28) + 1}T10:00:00Z`,
          lastModifiedBy: 'system'
        });
      }
    });

    return transactions;
  }

  // Core tax calculation logic
  async calculateTax(request: TaxCalculationRequest): Promise<TaxCalculationResponse> {
    try {
      const profiles = await this.getTaxProfiles();
      const applicableProfiles = profiles.filter(profile => 
        request.taxProfileIds.includes(profile.id) && profile.isActive
      );

      if (applicableProfiles.length === 0) {
        return {
          success: false,
          message: 'No applicable tax profiles found',
          calculationId: '',
          requestAmount: request.amount,
          taxableAmount: 0,
          totalTaxAmount: 0,
          totalWithholdingAmount: 0,
          netAmount: request.amount,
          taxBreakdown: [],
          suggestedLedgerEntries: [],
          warnings: ['No tax profiles applied'],
          errors: ['No applicable tax profiles found']
        };
      }

      let taxableAmount = request.amount;
      let totalTaxAmount = 0;
      let totalWithholdingAmount = 0;
      const taxBreakdown: TaxBreakdownItem[] = [];
      const suggestedLedgerEntries: LedgerEntryData[] = [];

      // Calculate tax for each applicable profile
      for (const profile of applicableProfiles) {
        const profileTaxAmount = this.roundAmount(taxableAmount * profile.rate);
        
        const breakdownItem: TaxBreakdownItem = {
          taxType: profile.taxType,
          taxCode: profile.taxCode,
          description: profile.description || profile.name,
          rate: profile.rate,
          taxableAmount,
          taxAmount: profileTaxAmount
        };

        taxBreakdown.push(breakdownItem);

        if (profile.taxType === TaxType.WHT) {
          totalWithholdingAmount += profileTaxAmount;
        } else {
          totalTaxAmount += profileTaxAmount;
        }

        // Generate ledger entries
        const isWithholding = profile.taxType === TaxType.WHT;
        suggestedLedgerEntries.push({
          account: profile.accountCode || (isWithholding ? '2120' : '2110'),
          accountName: `${profile.name} ${isWithholding ? 'Payable' : 'Payable'}`,
          credit: profileTaxAmount,
          description: `${profile.name} on ${request.description || 'Transaction'}`,
          taxType: profile.taxType
        });
      }

      const netAmount = request.amount + totalTaxAmount - totalWithholdingAmount;

      return {
        success: true,
        message: 'Tax calculation completed successfully',
        calculationId: `CALC-${Date.now()}`,
        requestAmount: request.amount,
        taxableAmount,
        totalTaxAmount,
        totalWithholdingAmount,
        netAmount,
        taxBreakdown,
        suggestedLedgerEntries,
        warnings: [],
        errors: []
      };

    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Tax calculation failed',
        calculationId: '',
        requestAmount: request.amount,
        taxableAmount: 0,
        totalTaxAmount: 0,
        totalWithholdingAmount: 0,
        netAmount: request.amount,
        taxBreakdown: [],
        suggestedLedgerEntries: [],
        warnings: [],
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  // Get applicable tax for a transaction
  async getApplicableTax(reference: string, amount: number, type: 'Sales' | 'Purchases'): Promise<TaxTransaction | null> {
    try {
      const profiles = await this.getTaxProfiles();
      const scope = type === 'Sales' ? TaxApplicationScope.SALES : TaxApplicationScope.PURCHASES;
      
      const applicableProfile = profiles.find(profile => 
        profile.isActive && 
        (profile.appliesTo.includes(scope) || profile.appliesTo.includes(TaxApplicationScope.ALL)) &&
        profile.country === this.configuration.primaryCountry
      );

      if (!applicableProfile) return null;

      const taxAmount = this.roundAmount(amount * applicableProfile.rate);

      return {
        id: `TAX-${Date.now()}`,
        reference,
        taxProfileId: applicableProfile.id,
        taxProfile: applicableProfile,
        entityType: type === 'Sales' ? 'Customer' : 'Supplier',
        entityId: 'TBD',
        entityName: 'TBD',
        transactionType: type === 'Sales' ? 'Invoice' : 'Purchase',
        transactionId: reference,
        transactionDate: new Date().toISOString().split('T')[0],
        baseAmount: amount,
        taxableAmount: amount,
        taxRate: applicableProfile.rate,
        taxAmount,
        totalAmount: amount + taxAmount,
        taxBreakdown: [{
          taxType: applicableProfile.taxType,
          taxCode: applicableProfile.taxCode,
          description: applicableProfile.description || applicableProfile.name,
          rate: applicableProfile.rate,
          taxableAmount: amount,
          taxAmount
        }],
        status: TaxTransactionStatus.CALCULATED,
        paymentStatus: 'Pending',
        declarationPeriod: new Date().toISOString().slice(0, 7),
        declarationStatus: 'Not Filed',
        currency: this.configuration.baseCurrency,
        createdAt: new Date().toISOString(),
        createdBy: 'system',
        lastModifiedAt: new Date().toISOString(),
        lastModifiedBy: 'system'
      };

    } catch (error) {
      console.error('Error getting applicable tax:', error);
      return null;
    }
  }

  // Generate monthly tax report
  async generateMonthlyTaxReport(month: string): Promise<TaxTransaction[]> {
    const transactions = await this.getTaxTransactions();
    return transactions.filter(transaction => 
      transaction.declarationPeriod === month
    );
  }

  // Mark tax as paid
  async markTaxAsPaid(id: string): Promise<void> {
    try {
      const transactions = await this.getTaxTransactions();
      const updatedTransactions = transactions.map(transaction => {
        if (transaction.id === id) {
          return {
            ...transaction,
            status: TaxTransactionStatus.PAID,
            paymentStatus: 'Paid' as const,
            paymentDate: new Date().toISOString().split('T')[0],
            lastModifiedAt: new Date().toISOString(),
            lastModifiedBy: 'current-user'
          };
        }
        return transaction;
      });

      await this.saveTaxTransactions(updatedTransactions);
    } catch (error) {
      console.error('Error marking tax as paid:', error);
      throw error;
    }
  }

  // Get tax transactions with filtering
  async getTaxTransactions(filter?: TaxFilter): Promise<TaxTransaction[]> {
    let transactions = await this.getAllTaxTransactions();

    if (!filter) return transactions;

    // Apply filters
    if (filter.taxTypes && filter.taxTypes.length > 0) {
      transactions = transactions.filter(transaction =>
        transaction.taxProfile && filter.taxTypes!.includes(transaction.taxProfile.taxType)
      );
    }

    if (filter.statuses && filter.statuses.length > 0) {
      transactions = transactions.filter(transaction =>
        filter.statuses!.includes(transaction.status)
      );
    }

    if (filter.entityTypes && filter.entityTypes.length > 0) {
      transactions = transactions.filter(transaction =>
        filter.entityTypes!.includes(transaction.entityType)
      );
    }

    if (filter.countries && filter.countries.length > 0) {
      transactions = transactions.filter(transaction =>
        transaction.taxProfile && filter.countries!.includes(transaction.taxProfile.country)
      );
    }

    if (filter.dateFrom) {
      transactions = transactions.filter(transaction =>
        transaction.transactionDate >= filter.dateFrom!
      );
    }

    if (filter.dateTo) {
      transactions = transactions.filter(transaction =>
        transaction.transactionDate <= filter.dateTo!
      );
    }

    if (filter.amountFrom) {
      transactions = transactions.filter(transaction =>
        transaction.taxAmount >= filter.amountFrom!
      );
    }

    if (filter.amountTo) {
      transactions = transactions.filter(transaction =>
        transaction.taxAmount <= filter.amountTo!
      );
    }

    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      transactions = transactions.filter(transaction =>
        transaction.entityName.toLowerCase().includes(term) ||
        transaction.reference.toLowerCase().includes(term) ||
        transaction.description?.toLowerCase().includes(term)
      );
    }

    // Apply sorting
    if (filter.sortBy) {
      transactions.sort((a, b) => {
        let aValue: any, bValue: any;

        switch (filter.sortBy) {
          case TaxSortField.TRANSACTION_DATE:
            aValue = a.transactionDate;
            bValue = b.transactionDate;
            break;
          case TaxSortField.ENTITY_NAME:
            aValue = a.entityName;
            bValue = b.entityName;
            break;
          case TaxSortField.TAX_AMOUNT:
            aValue = a.taxAmount;
            bValue = b.taxAmount;
            break;
          case TaxSortField.STATUS:
            aValue = a.status;
            bValue = b.status;
            break;
          default:
            aValue = a.createdAt;
            bValue = b.createdAt;
        }

        if (filter.sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });
    }

    return transactions;
  }

  // Generate tax dashboard data
  async getTaxDashboardData(): Promise<TaxDashboardData> {
    const transactions = await this.getAllTaxTransactions();
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    // Calculate totals
    const totalTaxLiability = transactions.reduce((sum, t) => sum + t.taxAmount, 0);
    const totalTaxPaid = transactions.filter(t => t.paymentStatus === 'Paid').reduce((sum, t) => sum + t.taxAmount, 0);
    const totalOutstanding = totalTaxLiability - totalTaxPaid;
    const complianceRate = transactions.length > 0 ? (transactions.filter(t => t.declarationStatus === 'Accepted').length / transactions.length) * 100 : 100;

    // Current period data
    const currentPeriodTransactions = transactions.filter(t => t.declarationPeriod === currentMonth);
    const currentPeriodTax = currentPeriodTransactions.reduce((sum, t) => sum + t.taxAmount, 0);
    const currentPeriodPaid = currentPeriodTransactions.filter(t => t.paymentStatus === 'Paid').reduce((sum, t) => sum + t.taxAmount, 0);
    const currentPeriodOutstanding = currentPeriodTax - currentPeriodPaid;

    // Generate summaries by tax type
    const vatSummary = this.generateTaxTypeSummary(transactions, TaxType.VAT);
    const whtSummary = this.generateTaxTypeSummary(transactions, TaxType.WHT);
    const zakatSummary = this.generateTaxTypeSummary(transactions, TaxType.ZAKAT);

    // Generate upcoming deadlines
    const upcomingDeadlines = await this.getUpcomingDeadlines();
    const overdueItems = transactions.filter(t => 
      t.paymentStatus === 'Overdue' || 
      (t.paymentStatus === 'Pending' && new Date(t.transactionDate) < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
    );

    // Generate trends (mock data for last 6 months)
    const monthlyTrends = this.generateMonthlyTrends(transactions);
    const complianceTrends = this.generateComplianceTrends(transactions);

    // Generate alerts
    const alerts = await this.generateTaxAlerts(transactions);

    // Generate KPIs
    const kpis = this.generateTaxKPIs(transactions);

    return {
      totalTaxLiability,
      totalTaxPaid,
      totalOutstanding,
      complianceRate,
      currentPeriodTax,
      currentPeriodPaid,
      currentPeriodOutstanding,
      vatSummary,
      whtSummary,
      zakatSummary,
      upcomingDeadlines,
      overdueItems,
      monthlyTrends,
      complianceTrends,
      alerts,
      kpis
    };
  }

  // Helper methods
  private generateTaxTypeSummary(transactions: TaxTransaction[], taxType: TaxType) {
    const typeTransactions = transactions.filter(t => t.taxProfile?.taxType === taxType);
    const totalLiability = typeTransactions.reduce((sum, t) => sum + t.taxAmount, 0);
    const totalPaid = typeTransactions.filter(t => t.paymentStatus === 'Paid').reduce((sum, t) => sum + t.taxAmount, 0);
    const totalOutstanding = totalLiability - totalPaid;
    
    return {
      taxType,
      totalLiability,
      totalPaid,
      totalOutstanding,
      transactionCount: typeTransactions.length,
      averageRate: typeTransactions.length > 0 ? typeTransactions.reduce((sum, t) => sum + t.taxRate, 0) / typeTransactions.length : 0,
      lastFilingDate: typeTransactions.filter(t => t.declarationStatus === 'Filed').pop()?.declarationDate,
      nextDueDate: this.getNextDueDate(taxType),
      complianceStatus: this.getComplianceStatus(typeTransactions)
    };
  }

  private getNextDueDate(taxType: TaxType): string {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    
    switch (taxType) {
      case TaxType.VAT:
        return new Date(nextMonth.getFullYear(), nextMonth.getMonth(), this.configuration.complianceSettings.vatReturnDueDate).toISOString().split('T')[0];
      case TaxType.WHT:
        return new Date(nextMonth.getFullYear(), nextMonth.getMonth(), this.configuration.complianceSettings.whtStatementDueDate).toISOString().split('T')[0];
      case TaxType.ZAKAT:
        const [month, day] = this.configuration.complianceSettings.zakatDeclarationDueDate.split('-');
        return new Date(today.getFullYear() + 1, parseInt(month) - 1, parseInt(day)).toISOString().split('T')[0];
      default:
        return nextMonth.toISOString().split('T')[0];
    }
  }

  private getComplianceStatus(transactions: TaxTransaction[]): 'Compliant' | 'Warning' | 'Overdue' {
    const overdue = transactions.some(t => t.paymentStatus === 'Overdue');
    const pending = transactions.some(t => t.paymentStatus === 'Pending' && new Date(t.transactionDate) < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
    
    if (overdue) return 'Overdue';
    if (pending) return 'Warning';
    return 'Compliant';
  }

  private async getUpcomingDeadlines(): Promise<TaxDeadline[]> {
    const deadlines: TaxDeadline[] = [];
    const today = new Date();
    
    // VAT return deadline
    const vatDueDate = new Date(today.getFullYear(), today.getMonth() + 1, this.configuration.complianceSettings.vatReturnDueDate);
    const vatDaysUntil = Math.ceil((vatDueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    deadlines.push({
      id: 'vat-return',
      description: 'VAT Return Filing',
      taxType: TaxType.VAT,
      dueDate: vatDueDate.toISOString().split('T')[0],
      daysUntilDue: vatDaysUntil,
      status: vatDaysUntil <= 0 ? 'Overdue' : vatDaysUntil <= 7 ? 'Due' : 'Upcoming',
      priority: vatDaysUntil <= 0 ? 'Critical' : vatDaysUntil <= 3 ? 'High' : vatDaysUntil <= 7 ? 'Medium' : 'Low',
      actionRequired: vatDaysUntil <= 0 ? 'File immediately' : 'Prepare VAT return'
    });

    return deadlines;
  }

  private generateMonthlyTrends(transactions: TaxTransaction[]) {
    // Generate trend data for last 6 months
    const trends = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const month = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const periodKey = month.toISOString().slice(0, 7);
      const periodTransactions = transactions.filter(t => t.declarationPeriod === periodKey);
      
      trends.push({
        period: periodKey,
        taxLiability: periodTransactions.reduce((sum, t) => sum + t.taxAmount, 0),
        taxPaid: periodTransactions.filter(t => t.paymentStatus === 'Paid').reduce((sum, t) => sum + t.taxAmount, 0),
        complianceRate: periodTransactions.length > 0 ? (periodTransactions.filter(t => t.declarationStatus === 'Accepted').length / periodTransactions.length) * 100 : 100,
        filingCount: periodTransactions.filter(t => t.declarationStatus === 'Filed').length
      });
    }
    
    return trends;
  }

  private generateComplianceTrends(transactions: TaxTransaction[]) {
    // Generate compliance trends for last 6 months
    const trends = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const month = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const periodKey = month.toISOString().slice(0, 7);
      const periodTransactions = transactions.filter(t => t.declarationPeriod === periodKey);
      
      const onTime = periodTransactions.filter(t => t.declarationStatus === 'Accepted').length;
      const late = periodTransactions.filter(t => t.declarationStatus === 'Filed').length - onTime;
      const missed = periodTransactions.filter(t => t.declarationStatus === 'Not Filed').length;
      
      trends.push({
        period: periodKey,
        onTimeFilings: onTime,
        lateFilings: late,
        missedFilings: missed,
        complianceScore: periodTransactions.length > 0 ? (onTime / periodTransactions.length) * 100 : 100
      });
    }
    
    return trends;
  }

  private async generateTaxAlerts(transactions: TaxTransaction[]) {
    const alerts = [];
    const today = new Date();
    
    // Overdue payments alert
    const overdueTransactions = transactions.filter(t => 
      t.paymentStatus === 'Pending' && 
      new Date(t.transactionDate) < new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    );
    
    if (overdueTransactions.length > 0) {
      alerts.push({
        id: 'overdue-payments',
        type: 'Deadline' as const,
        title: 'Overdue Tax Payments',
        message: `${overdueTransactions.length} tax payments are overdue`,
        severity: 'High' as const,
        actionRequired: 'Process pending payments',
        createdAt: new Date().toISOString()
      });
    }
    
    return alerts;
  }

  private generateTaxKPIs(transactions: TaxTransaction[]) {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentMonthTransactions = transactions.filter(t => t.declarationPeriod === currentMonth);
    const previousMonth = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);
    const previousMonthTransactions = transactions.filter(t => t.declarationPeriod === previousMonth);
    
    const currentTotal = currentMonthTransactions.reduce((sum, t) => sum + t.taxAmount, 0);
    const previousTotal = previousMonthTransactions.reduce((sum, t) => sum + t.taxAmount, 0);
    const growth = previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : 0;
    
    return [
      {
        name: 'monthly_tax_liability',
        label: 'Monthly Tax Liability',
        value: currentTotal,
        unit: 'SAR',
        trend: growth > 0 ? 'up' as const : growth < 0 ? 'down' as const : 'stable' as const,
        trendPercentage: Math.abs(growth),
        color: 'blue' as const,
        description: 'Total tax liability for current month'
      }
    ];
  }

  private roundAmount(amount: number): number {
    const precision = this.configuration.roundingPrecision;
    switch (this.configuration.roundingMethod) {
      case 'RoundUp':
        return Math.ceil(amount * Math.pow(10, precision)) / Math.pow(10, precision);
      case 'RoundDown':
        return Math.floor(amount * Math.pow(10, precision)) / Math.pow(10, precision);
      default:
        return Math.round(amount * Math.pow(10, precision)) / Math.pow(10, precision);
    }
  }

  // Storage management
  private async getAllTaxTransactions(): Promise<TaxTransaction[]> {
    try {
      const stored = localStorage.getItem(TAX_TRANSACTIONS_KEY);
      if (!stored) {
        // Generate and save mock data on first load
        const mockTransactions = this.generateMockTransactions();
        await this.saveTaxTransactions(mockTransactions);
        return mockTransactions;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading tax transactions:', error);
      return [];
    }
  }

  private async saveTaxTransactions(transactions: TaxTransaction[]): Promise<void> {
    try {
      localStorage.setItem(TAX_TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch (error) {
      console.error('Error saving tax transactions:', error);
      throw error;
    }
  }

  async getTaxProfiles(): Promise<TaxProfile[]> {
    try {
      const stored = localStorage.getItem(TAX_PROFILES_KEY);
      if (!stored) {
        // Generate and save mock profiles on first load
        const mockProfiles = this.generateMockTaxProfiles();
        localStorage.setItem(TAX_PROFILES_KEY, JSON.stringify(mockProfiles));
        return mockProfiles;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading tax profiles:', error);
      return [];
    }
  }

  async saveTaxProfile(profile: TaxProfile): Promise<void> {
    try {
      const profiles = await this.getTaxProfiles();
      const existingIndex = profiles.findIndex(p => p.id === profile.id);
      
      if (existingIndex >= 0) {
        profiles[existingIndex] = { ...profile, updatedAt: new Date().toISOString() };
      } else {
        profiles.push({ ...profile, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
      
      localStorage.setItem(TAX_PROFILES_KEY, JSON.stringify(profiles));
    } catch (error) {
      console.error('Error saving tax profile:', error);
      throw error;
    }
  }

  async deleteTaxProfile(id: string): Promise<void> {
    try {
      const profiles = await this.getTaxProfiles();
      const updatedProfiles = profiles.filter(profile => profile.id !== id);
      localStorage.setItem(TAX_PROFILES_KEY, JSON.stringify(updatedProfiles));
    } catch (error) {
      console.error('Error deleting tax profile:', error);
      throw error;
    }
  }

  // Configuration management
  getConfiguration(): TaxConfiguration {
    try {
      const stored = localStorage.getItem(TAX_CONFIGURATION_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return this.configuration;
    } catch (error) {
      console.error('Error loading tax configuration:', error);
      return this.configuration;
    }
  }

  async updateConfiguration(config: Partial<TaxConfiguration>): Promise<void> {
    try {
      this.configuration = { ...this.configuration, ...config, lastUpdatedAt: new Date().toISOString() };
      localStorage.setItem(TAX_CONFIGURATION_KEY, JSON.stringify(this.configuration));
    } catch (error) {
      console.error('Error updating tax configuration:', error);
      throw error;
    }
  }

  // Validation
  async validateTaxTransaction(transaction: Partial<TaxTransaction>): Promise<TaxValidationResult> {
    const errors = [];
    const warnings = [];

    // Required field validation
    if (!transaction.reference) {
      errors.push({
        field: 'reference',
        message: 'Transaction reference is required',
        value: transaction.reference,
        rule: 'required',
        severity: 'Error' as const
      });
    }

    if (!transaction.baseAmount || transaction.baseAmount <= 0) {
      errors.push({
        field: 'baseAmount',
        message: 'Base amount must be greater than zero',
        value: transaction.baseAmount,
        rule: 'range',
        severity: 'Error' as const
      });
    }

    // Business rule validation
    if (transaction.taxProfile && transaction.baseAmount) {
      const profile = transaction.taxProfile;
      if (profile.minimumThreshold && transaction.baseAmount < profile.minimumThreshold) {
        warnings.push({
          field: 'baseAmount',
          message: `Amount below minimum threshold of ${profile.minimumThreshold}`,
          value: transaction.baseAmount,
          rule: 'business_rule',
          canProceed: true
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      transactionId: transaction.id,
      profileId: transaction.taxProfileId
    };
  }
}

export const taxService = new TaxService(); 