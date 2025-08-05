import {
  ZakatData,
  ZakatAttachment,
  ZakatCalculationBreakdown,
  TaxConfiguration,
  TaxExportRequest,
  TaxExportResponse
} from '../types/taxTypes';

// Storage keys for local data persistence
const ZAKAT_DATA_KEY = 'reprotech_zakat_data';
const ZAKAT_ATTACHMENTS_KEY = 'reprotech_zakat_attachments';
const ZAKAT_CALCULATIONS_KEY = 'reprotech_zakat_calculations';

class ZakatService {
  private readonly NISAB_GOLD_GRAMS = 87.48; // Nisab in grams of gold
  private readonly NISAB_SILVER_GRAMS = 612.36; // Nisab in grams of silver
  private readonly ZAKAT_RATE = 0.025; // 2.5%
  private readonly CURRENT_GOLD_PRICE_SAR = 245.50; // SAR per gram (mock rate)
  private readonly CURRENT_SILVER_PRICE_SAR = 3.15; // SAR per gram (mock rate)

  // Calculate zakat base for a given year
  async calculateZakatBase(year: number): Promise<number> {
    try {
      const zakatData = await this.getZakatData(year);
      if (!zakatData) {
        throw new Error(`No zakat data found for year ${year}`);
      }

      // Calculate net assets
      const netAssets = zakatData.totalAssets - zakatData.totalLiabilities;
      
      // For businesses, zakat is calculated on:
      // 1. Cash and cash equivalents
      // 2. Accounts receivable (trade debtors)
      // 3. Inventory (at cost or market value, whichever is lower)
      // 4. Investments (if held for trade)
      // Less: Current liabilities
      
      const zakatableAssets = zakatData.cashAndBankBalances + 
                             zakatData.accountsReceivable + 
                             zakatData.inventory + 
                             zakatData.investments;

      const zakatBase = Math.max(0, zakatableAssets - zakatData.totalLiabilities);
      
      // Update the zakat data with calculated values
      const updatedZakatData: ZakatData = {
        ...zakatData,
        netAssets,
        zakatableAssets,
        zakatBase,
        zakatRate: this.ZAKAT_RATE,
        zakatAmount: zakatBase * this.ZAKAT_RATE,
        goldEquivalent: zakatBase / this.CURRENT_GOLD_PRICE_SAR,
        nisab: this.NISAB_GOLD_GRAMS * this.CURRENT_GOLD_PRICE_SAR,
        isZakatDue: zakatBase >= (this.NISAB_GOLD_GRAMS * this.CURRENT_GOLD_PRICE_SAR),
        lastModifiedAt: new Date().toISOString(),
        lastModifiedBy: 'system'
      };

      await this.saveZakatData(updatedZakatData);
      return zakatBase;

    } catch (error) {
      console.error('Error calculating zakat base:', error);
      throw error;
    }
  }

  // Generate comprehensive zakat report
  async generateZakatReport(year: number): Promise<object> {
    try {
      const zakatData = await this.getZakatData(year);
      if (!zakatData) {
        throw new Error(`No zakat data found for year ${year}`);
      }

      const breakdown = await this.getZakatCalculationBreakdown(year);
      const attachments = await this.getZakatAttachments(year);
      const complianceStatus = await this.getComplianceStatus(year);

      const report = {
        // Basic Information
        reportId: `ZAKAT-REPORT-${year}`,
        year,
        companyName: zakatData.companyName,
        reportingPeriod: zakatData.reportingPeriod,
        generatedAt: new Date().toISOString(),
        generatedBy: 'system',

        // Financial Summary
        financialSummary: {
          totalAssets: zakatData.totalAssets,
          totalLiabilities: zakatData.totalLiabilities,
          netAssets: zakatData.netAssets,
          zakatableAssets: zakatData.zakatableAssets,
          zakatBase: zakatData.zakatBase,
          zakatRate: zakatData.zakatRate,
          zakatAmount: zakatData.zakatAmount,
          currency: 'SAR'
        },

        // Asset Breakdown
        assetBreakdown: {
          cashAndBankBalances: {
            amount: zakatData.cashAndBankBalances,
            percentage: (zakatData.cashAndBankBalances / zakatData.totalAssets) * 100,
            zakatApplicable: true
          },
          accountsReceivable: {
            amount: zakatData.accountsReceivable,
            percentage: (zakatData.accountsReceivable / zakatData.totalAssets) * 100,
            zakatApplicable: true
          },
          inventory: {
            amount: zakatData.inventory,
            percentage: (zakatData.inventory / zakatData.totalAssets) * 100,
            zakatApplicable: true
          },
          investments: {
            amount: zakatData.investments,
            percentage: (zakatData.investments / zakatData.totalAssets) * 100,
            zakatApplicable: true
          },
          otherCurrentAssets: {
            amount: zakatData.otherCurrentAssets,
            percentage: (zakatData.otherCurrentAssets / zakatData.totalAssets) * 100,
            zakatApplicable: false
          }
        },

        // Liability Breakdown
        liabilityBreakdown: {
          accountsPayable: {
            amount: zakatData.accountsPayable,
            percentage: (zakatData.accountsPayable / zakatData.totalLiabilities) * 100,
            deductible: true
          },
          shortTermLoans: {
            amount: zakatData.shortTermLoans,
            percentage: (zakatData.shortTermLoans / zakatData.totalLiabilities) * 100,
            deductible: true
          },
          accruals: {
            amount: zakatData.accruals,
            percentage: (zakatData.accruals / zakatData.totalLiabilities) * 100,
            deductible: true
          },
          otherCurrentLiabilities: {
            amount: zakatData.otherCurrentLiabilities,
            percentage: (zakatData.otherCurrentLiabilities / zakatData.totalLiabilities) * 100,
            deductible: true
          }
        },

        // Calculation Details
        calculationDetails: {
          nisabAmount: zakatData.nisab,
          goldEquivalent: zakatData.goldEquivalent,
          currentGoldPrice: this.CURRENT_GOLD_PRICE_SAR,
          nisabInGold: this.NISAB_GOLD_GRAMS,
          isZakatDue: zakatData.isZakatDue,
          zakatExemption: zakatData.zakatBase < (zakatData.nisab || 0) ? 'Below Nisab threshold' : null
        },

        // Detailed Breakdown
        detailedBreakdown: breakdown,

        // Compliance Information
        compliance: {
          status: complianceStatus,
          paymentStatus: zakatData.paymentStatus,
          paymentDate: zakatData.paymentDate,
          paymentReference: zakatData.paymentReference,
          authoritySubmissionDate: zakatData.authoritySubmissionDate,
          authorityReference: zakatData.authorityReference,
          authorityApprovalDate: zakatData.authorityApprovalDate,
          dueDate: `${year + 1}-04-30`, // April 30th of following year
          daysRemaining: this.getDaysUntilDue(year)
        },

        // Verification Information
        verification: {
          verifiedBy: zakatData.verifiedBy,
          verificationDate: zakatData.verificationDate,
          auditedBy: zakatData.auditedBy,
          auditDate: zakatData.auditDate,
          internalReview: zakatData.verificationDate ? 'Completed' : 'Pending',
          externalAudit: zakatData.auditDate ? 'Completed' : 'Not Required'
        },

        // Supporting Documents
        supportingDocuments: {
          totalAttachments: attachments.length,
          attachmentsByCategory: this.categorizeAttachments(attachments),
          attachments: attachments.map(att => ({
            id: att.id,
            fileName: att.fileName,
            category: att.category,
            uploadDate: att.uploadDate,
            uploadedBy: att.uploadedBy,
            fileSize: att.fileSize,
            description: att.description
          }))
        },

        // Recommendations
        recommendations: await this.generateZakatRecommendations(zakatData),

        // Historical Comparison
        historicalComparison: await this.getHistoricalComparison(year),

        // Next Steps
        nextSteps: await this.getNextSteps(zakatData)
      };

      return report;

    } catch (error) {
      console.error('Error generating zakat report:', error);
      throw error;
    }
  }

  // Export zakat statement in various formats
  async exportZakatStatement(year: number, format: 'PDF' | 'Excel' | 'CSV' = 'PDF'): Promise<TaxExportResponse> {
    try {
      const report = await this.generateZakatReport(year);
      const fileName = `Zakat_Statement_${year}_${Date.now()}.${format.toLowerCase()}`;

      // Mock export process - in real implementation, this would generate the actual file
      const mockExportResponse: TaxExportResponse = {
        success: true,
        message: `Zakat statement exported successfully in ${format} format`,
        exportId: `ZAKAT-EXPORT-${year}-${Date.now()}`,
        fileName,
        fileSize: this.calculateMockFileSize(report, format),
        downloadUrl: `/api/exports/zakat/${fileName}`,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
        recordCount: 1
      };

      // Log export activity
      await this.logExportActivity(year, format, mockExportResponse);

      return mockExportResponse;

    } catch (error) {
      console.error('Error exporting zakat statement:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Export failed',
        exportId: '',
        fileName: '',
        fileSize: 0,
        downloadUrl: '',
        expiresAt: '',
        recordCount: 0
      };
    }
  }

  // Get or create zakat data for a specific year
  async getZakatData(year: number): Promise<ZakatData | null> {
    try {
      const allData = await this.getAllZakatData();
      const existing = allData.find(data => data.year === year);
      
      if (existing) {
        return existing;
      }

      // Create new zakat data with default values
      const newZakatData: ZakatData = {
        id: `ZAKAT-${year}`,
        year,
        companyName: 'Reprotech Biotechnology Solutions',
        reportingPeriod: `${year}-01-01 to ${year}-12-31`,
        
        // Assets (mock values for demo)
        cashAndBankBalances: 2850000,
        accountsReceivable: 1650000,
        inventory: 3200000,
        investments: 1400000,
        otherCurrentAssets: 450000,
        totalAssets: 9550000,
        
        // Liabilities (mock values for demo)
        accountsPayable: 1200000,
        shortTermLoans: 800000,
        accruals: 350000,
        otherCurrentLiabilities: 250000,
        totalLiabilities: 2600000,
        
        // Calculated values (will be updated by calculation)
        netAssets: 6950000,
        zakatableAssets: 9100000,
        zakatBase: 6500000,
        zakatRate: this.ZAKAT_RATE,
        zakatAmount: 162500,
        goldEquivalent: 662.4,
        nisab: this.NISAB_GOLD_GRAMS * this.CURRENT_GOLD_PRICE_SAR,
        isZakatDue: true,
        
        // Payment Information
        paymentStatus: 'Pending',
        
        // Supporting Documents
        attachments: [],
        
        // Audit Trail
        createdAt: new Date().toISOString(),
        createdBy: 'system',
        lastModifiedAt: new Date().toISOString(),
        lastModifiedBy: 'system'
      };

      allData.push(newZakatData);
      await this.saveAllZakatData(allData);
      return newZakatData;

    } catch (error) {
      console.error('Error getting zakat data:', error);
      return null;
    }
  }

  // Save zakat data
  async saveZakatData(zakatData: ZakatData): Promise<void> {
    try {
      const allData = await this.getAllZakatData();
      const index = allData.findIndex(data => data.id === zakatData.id);
      
      if (index >= 0) {
        allData[index] = { ...zakatData, lastModifiedAt: new Date().toISOString() };
      } else {
        allData.push(zakatData);
      }
      
      await this.saveAllZakatData(allData);
    } catch (error) {
      console.error('Error saving zakat data:', error);
      throw error;
    }
  }

  // Update zakat payment status
  async updatePaymentStatus(year: number, paymentStatus: 'Pending' | 'Paid' | 'Exempt', paymentReference?: string): Promise<void> {
    try {
      const zakatData = await this.getZakatData(year);
      if (!zakatData) {
        throw new Error(`No zakat data found for year ${year}`);
      }

      zakatData.paymentStatus = paymentStatus;
      zakatData.paymentDate = paymentStatus === 'Paid' ? new Date().toISOString().split('T')[0] : undefined;
      zakatData.paymentReference = paymentReference;
      zakatData.lastModifiedAt = new Date().toISOString();
      zakatData.lastModifiedBy = 'current-user';

      await this.saveZakatData(zakatData);
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  }

  // Upload and manage zakat attachments
  async uploadAttachment(year: number, file: File, category: ZakatAttachment['category'], description?: string): Promise<string> {
    try {
      const attachment: ZakatAttachment = {
        id: `ATT-${year}-${Date.now()}`,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        uploadDate: new Date().toISOString(),
        uploadedBy: 'current-user',
        description,
        category
      };

      // In real implementation, file would be uploaded to storage
      // For now, we'll just save the metadata
      const allAttachments = await this.getAllZakatAttachments();
      allAttachments.push(attachment);
      await this.saveAllZakatAttachments(allAttachments);

      return attachment.id;
    } catch (error) {
      console.error('Error uploading attachment:', error);
      throw error;
    }
  }

  // Get zakat attachments for a specific year
  async getZakatAttachments(year: number): Promise<ZakatAttachment[]> {
    try {
      const allAttachments = await this.getAllZakatAttachments();
      return allAttachments.filter(att => att.id.includes(`ATT-${year}-`));
    } catch (error) {
      console.error('Error getting zakat attachments:', error);
      return [];
    }
  }

  // Get detailed calculation breakdown
  async getZakatCalculationBreakdown(year: number): Promise<ZakatCalculationBreakdown[]> {
    try {
      const zakatData = await this.getZakatData(year);
      if (!zakatData) {
        throw new Error(`No zakat data found for year ${year}`);
      }

      const breakdown: ZakatCalculationBreakdown[] = [
        {
          component: 'Cash and Bank Balances',
          description: 'Cash in hand and bank deposits',
          amount: zakatData.cashAndBankBalances,
          isDeductible: false,
          notes: 'Fully zakatable'
        },
        {
          component: 'Accounts Receivable',
          description: 'Trade debtors and receivables',
          amount: zakatData.accountsReceivable,
          isDeductible: false,
          notes: 'Receivables from customers'
        },
        {
          component: 'Inventory',
          description: 'Stock and inventory at cost',
          amount: zakatData.inventory,
          isDeductible: false,
          notes: 'Goods held for sale'
        },
        {
          component: 'Investments',
          description: 'Short-term investments',
          amount: zakatData.investments,
          isDeductible: false,
          notes: 'Investments held for trade'
        },
        {
          component: 'Other Current Assets',
          description: 'Prepaid expenses and other assets',
          amount: zakatData.otherCurrentAssets,
          isDeductible: false,
          notes: 'Generally not zakatable'
        },
        {
          component: 'Accounts Payable',
          description: 'Trade creditors and payables',
          amount: zakatData.accountsPayable,
          isDeductible: true,
          notes: 'Deductible from zakatable assets'
        },
        {
          component: 'Short-term Loans',
          description: 'Bank loans and overdrafts',
          amount: zakatData.shortTermLoans,
          isDeductible: true,
          notes: 'Deductible current liabilities'
        },
        {
          component: 'Accruals',
          description: 'Accrued expenses and provisions',
          amount: zakatData.accruals,
          isDeductible: true,
          notes: 'Deductible provisions'
        },
        {
          component: 'Other Current Liabilities',
          description: 'Other short-term obligations',
          amount: zakatData.otherCurrentLiabilities,
          isDeductible: true,
          notes: 'Deductible current liabilities'
        }
      ];

      return breakdown;
    } catch (error) {
      console.error('Error getting calculation breakdown:', error);
      return [];
    }
  }

  // Generate zakat recommendations
  private async generateZakatRecommendations(zakatData: ZakatData): Promise<string[]> {
    const recommendations = [];

    // Check if zakat is due
    if (!zakatData.isZakatDue) {
      recommendations.push('Zakat is not due as the zakatable assets are below the Nisab threshold');
    } else {
      recommendations.push(`Zakat amount of ${zakatData.zakatAmount.toLocaleString()} SAR is due for payment`);
    }

    // Payment recommendations
    if (zakatData.paymentStatus === 'Pending') {
      recommendations.push('Submit zakat payment before the due date (April 30th)');
    }

    // Documentation recommendations
    if (zakatData.attachments.length < 3) {
      recommendations.push('Upload supporting documents (Balance Sheet, P&L Statement, Bank Statements)');
    }

    // Verification recommendations
    if (!zakatData.verifiedBy) {
      recommendations.push('Have the zakat calculation verified by a qualified accountant');
    }

    // Authority submission recommendations
    if (!zakatData.authoritySubmissionDate) {
      recommendations.push('Submit the zakat declaration to ZATCA before the deadline');
    }

    return recommendations;
  }

  // Get historical comparison
  private async getHistoricalComparison(currentYear: number): Promise<any[]> {
    const comparison = [];
    
    for (let year = currentYear - 2; year <= currentYear; year++) {
      const data = await this.getZakatData(year);
      if (data) {
        comparison.push({
          year,
          zakatBase: data.zakatBase,
          zakatAmount: data.zakatAmount,
          paymentStatus: data.paymentStatus,
          growthRate: year > currentYear - 2 ? 
            ((data.zakatBase / (comparison[comparison.length - 1]?.zakatBase || 1) - 1) * 100) : 0
        });
      }
    }
    
    return comparison;
  }

  // Get next steps
  private async getNextSteps(zakatData: ZakatData): Promise<string[]> {
    const steps = [];
    
    if (zakatData.paymentStatus === 'Pending') {
      steps.push('Calculate final zakat amount');
      steps.push('Prepare payment voucher');
      steps.push('Submit payment to ZATCA');
    }
    
    if (!zakatData.authoritySubmissionDate) {
      steps.push('Prepare zakat declaration form');
      steps.push('Submit to ZATCA online portal');
    }
    
    if (!zakatData.verifiedBy) {
      steps.push('Internal verification by finance team');
      steps.push('External audit if required');
    }
    
    return steps;
  }

  // Helper methods
  private getDaysUntilDue(year: number): number {
    const dueDate = new Date(year + 1, 3, 30); // April 30th of following year
    const today = new Date();
    const timeDiff = dueDate.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  private categorizeAttachments(attachments: ZakatAttachment[]): Record<string, number> {
    const categories: Record<string, number> = {};
    attachments.forEach(att => {
      categories[att.category] = (categories[att.category] || 0) + 1;
    });
    return categories;
  }

  private calculateMockFileSize(report: any, format: string): number {
    const jsonSize = JSON.stringify(report).length;
    switch (format) {
      case 'PDF':
        return jsonSize * 2; // PDF is typically larger
      case 'Excel':
        return jsonSize * 1.5;
      case 'CSV':
        return jsonSize * 0.8;
      default:
        return jsonSize;
    }
  }

  private async logExportActivity(year: number, format: string, response: TaxExportResponse): Promise<void> {
    // In real implementation, this would log to audit trail
    console.log(`Zakat statement exported for ${year} in ${format} format:`, response);
  }

  private async getComplianceStatus(year: number): Promise<string> {
    const zakatData = await this.getZakatData(year);
    if (!zakatData) return 'No Data';
    
    const dueDate = new Date(year + 1, 3, 30);
    const today = new Date();
    
    if (zakatData.paymentStatus === 'Paid') {
      return 'Compliant';
    } else if (today > dueDate) {
      return 'Overdue';
    } else if (today.getTime() > (dueDate.getTime() - 30 * 24 * 60 * 60 * 1000)) {
      return 'Due Soon';
    } else {
      return 'Pending';
    }
  }

  // Storage management
  private async getAllZakatData(): Promise<ZakatData[]> {
    try {
      const stored = localStorage.getItem(ZAKAT_DATA_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading zakat data:', error);
      return [];
    }
  }

  private async saveAllZakatData(data: ZakatData[]): Promise<void> {
    try {
      localStorage.setItem(ZAKAT_DATA_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving zakat data:', error);
      throw error;
    }
  }

  private async getAllZakatAttachments(): Promise<ZakatAttachment[]> {
    try {
      const stored = localStorage.getItem(ZAKAT_ATTACHMENTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading zakat attachments:', error);
      return [];
    }
  }

  private async saveAllZakatAttachments(attachments: ZakatAttachment[]): Promise<void> {
    try {
      localStorage.setItem(ZAKAT_ATTACHMENTS_KEY, JSON.stringify(attachments));
    } catch (error) {
      console.error('Error saving zakat attachments:', error);
      throw error;
    }
  }

  // Get summary statistics
  async getZakatSummary(): Promise<any> {
    try {
      const currentYear = new Date().getFullYear();
      const allData = await this.getAllZakatData();
      
      const currentYearData = allData.find(data => data.year === currentYear);
      const previousYearData = allData.find(data => data.year === currentYear - 1);
      
      const totalZakatPaid = allData
        .filter(data => data.paymentStatus === 'Paid')
        .reduce((sum, data) => sum + data.zakatAmount, 0);
      
      const totalZakatDue = allData
        .filter(data => data.paymentStatus === 'Pending')
        .reduce((sum, data) => sum + data.zakatAmount, 0);
      
      return {
        currentYear: {
          zakatBase: currentYearData?.zakatBase || 0,
          zakatAmount: currentYearData?.zakatAmount || 0,
          paymentStatus: currentYearData?.paymentStatus || 'Not Calculated',
          daysUntilDue: this.getDaysUntilDue(currentYear)
        },
        previousYear: {
          zakatBase: previousYearData?.zakatBase || 0,
          zakatAmount: previousYearData?.zakatAmount || 0,
          paymentStatus: previousYearData?.paymentStatus || 'Not Available'
        },
        totals: {
          totalZakatPaid,
          totalZakatDue,
          totalRecords: allData.length
        },
        compliance: {
          onTimePayments: allData.filter(data => data.paymentStatus === 'Paid').length,
          overduePayments: allData.filter(data => {
            const dueDate = new Date(data.year + 1, 3, 30);
            return data.paymentStatus === 'Pending' && new Date() > dueDate;
          }).length,
          complianceRate: allData.length > 0 ? 
            (allData.filter(data => data.paymentStatus === 'Paid').length / allData.length) * 100 : 100
        }
      };
    } catch (error) {
      console.error('Error getting zakat summary:', error);
      throw error;
    }
  }

  // Nisab calculation utilities
  getNisabInSAR(metalType: 'gold' | 'silver' = 'gold'): number {
    if (metalType === 'gold') {
      return this.NISAB_GOLD_GRAMS * this.CURRENT_GOLD_PRICE_SAR;
    } else {
      return this.NISAB_SILVER_GRAMS * this.CURRENT_SILVER_PRICE_SAR;
    }
  }

  getCurrentMetalPrices(): { gold: number; silver: number } {
    return {
      gold: this.CURRENT_GOLD_PRICE_SAR,
      silver: this.CURRENT_SILVER_PRICE_SAR
    };
  }

  // Validation utilities
  async validateZakatData(zakatData: Partial<ZakatData>): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    if (!zakatData.year || zakatData.year < 1900 || zakatData.year > new Date().getFullYear()) {
      errors.push('Invalid year specified');
    }
    
    if (!zakatData.companyName || zakatData.companyName.trim().length === 0) {
      errors.push('Company name is required');
    }
    
    if (zakatData.totalAssets !== undefined && zakatData.totalAssets < 0) {
      errors.push('Total assets cannot be negative');
    }
    
    if (zakatData.totalLiabilities !== undefined && zakatData.totalLiabilities < 0) {
      errors.push('Total liabilities cannot be negative');
    }
    
    if (zakatData.totalAssets !== undefined && zakatData.totalLiabilities !== undefined) {
      if (zakatData.totalLiabilities > zakatData.totalAssets) {
        errors.push('Total liabilities cannot exceed total assets');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export const zakatService = new ZakatService(); 