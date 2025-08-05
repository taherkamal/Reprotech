import React, { useState, useEffect } from 'react';
import { FileText, Download, Mail, Printer, Eye, QrCode, Check, X, Search, Filter, Calendar, User, DollarSign, Shield, Calculator } from 'lucide-react';
// Updated imports to use shared types
import { Payslip, EmployeeReference } from '@/shared/types';
import { payrollService } from '../services/payrollService';

// Temporary interfaces for compatibility during migration
interface PayrollCalculation {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  netPay: number;
  status: string;
}

interface PayslipResponse {
  payslips: Payslip[];
  total: number;
}

const PayslipGenerator: React.FC = () => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [calculations, setCalculations] = useState<PayrollCalculation[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [selectedCalculations, setSelectedCalculations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().substring(0, 7));
  const [showFilters, setShowFilters] = useState(false);
  const [generateMode, setGenerateMode] = useState<'individual' | 'bulk'>('individual');

  useEffect(() => {
    loadPayslips();
    loadCalculations();
  }, []);

  const loadPayslips = async () => {
    try {
      // Mock data with shared type structure
      const mockPayslips: Payslip[] = [
        {
          id: 'PAY-001',
          payslipNumber: 'PS-2024-001',
          employee: {
            id: 'EMP-001',
            employeeId: 'EMP-001',
            name: 'Sarah Johnson',
            department: 'Research & Development',
            position: 'Senior Research Scientist',
            email: 'sarah.johnson@reprotech.com'
          },
          employeeNumber: 'EMP-001',
          employeeName: 'Sarah Johnson',
          department: 'Research & Development',
          position: 'Senior Research Scientist',
          contractType: 'Full-time',
          payrollPeriod: '2024-01',
          periodLabel: 'January 2024',
          payPeriodStart: '2024-01-01',
          payPeriodEnd: '2024-01-31',
          payDate: '2024-01-31',
          basicSalary: 15000,
          allowances: {
            basicAllowance: 0,
            housingAllowance: 3750,
            transportationAllowance: 1500,
            mobileAllowance: 500,
            communicationAllowance: 500,
            mealAllowance: 300,
            performanceAllowance: 0,
            overtimeAllowance: 0,
            bonusAllowance: 0,
            ticketAllowance: 3000,
            otherAllowances: 0,
            totalAllowances: 9550
          },
          deductions: {
            gosiEmployee: 1350,
            gosiEmployer: 1650,
            medicalInsurance: 300,
            lifeInsurance: 100,
            loanDeductions: 0,
            advanceDeductions: 0,
            penalties: 0,
            leaveDeductions: 0,
            latePenalties: 0,
            absentPenalties: 0,
            otherDeductions: 0,
            totalDeductions: 3400
          },
          grossSalary: 24550,
          netSalary: 21150,
          totalEarnings: 24550,
          totalDeductions: 3400,
          gosiCalculation: {
            employeeRate: 9,
            employerRate: 11,
            gosiSalary: 15000,
            employeeContribution: 1350,
            employerContribution: 1650,
            totalContribution: 3000,
            exemptionReason: undefined,
            isExempt: false
          },
          eosCalculation: {
            totalServiceYears: 1,
            totalServiceMonths: 12,
            basicSalaryForEOS: 15000,
            eosRatePerYear: 0.5,
            accruedAmount: 7500,
            totalEOSBenefit: 7500,
            previousPayouts: 0,
            netEOSBenefit: 7500,
            calculationMethod: 'Progressive',
            lastCalculationDate: '2024-01-31'
          },
          attendanceSummary: {
            totalWorkingDays: 22,
            presentDays: 22,
            absentDays: 0,
            leaveDays: 0,
            holidayDays: 0,
            sickLeaveDays: 0,
            vacationDays: 0,
            unpaidLeaveDays: 0,
            lateArrivals: 0,
            earlyDepartures: 0,
            attendanceRate: 100
          },
          wpsInformation: {
            wpsReference: 'WPS-2024-001',
            wpsFileName: 'payroll_jan_2024.xml',
            wpsStatus: 'Approved',
            submissionDate: '2024-01-31',
            approvalDate: '2024-02-01',
            bankCode: 'SNBA',
            bankName: 'Saudi National Bank',
            employeeAccountNumber: '1234567890',
            employeeIBAN: 'SA1234567890123456789012',
            salaryPaymentDate: '2024-01-31',
            isWPSCompliant: true
          },
          validation: {
            isValid: true,
            errors: [],
            warnings: [],
            validationDate: '2024-01-31T00:00:00Z',
            validatedBy: 'System'
          },
          paymentMethod: 'WPS',
          paymentStatus: 'Paid',
          paymentDate: '2024-01-31',
          paymentReference: 'PAY-REF-001',
          currency: 'SAR',
          status: 'Processed',
          isLocked: true,
          isOffCycle: false,
          approvalStatus: 'Approved',
          approvedBy: 'HR-001',
          approvalDate: '2024-01-30',
          companyInfo: {
            companyName: 'Reprotech Biotechnology',
            companyAddress: 'Riyadh, Saudi Arabia',
            companyPhone: '+966-11-1234567',
            companyEmail: 'hr@reprotech.com',
            companyLogo: undefined,
            commercialRegistration: 'CR-1234567890',
            taxNumber: 'TAX-123456789012345'
          },
          pdfGenerated: true,
          pdfFilePath: '/payslips/2024/01/EMP-001.pdf',
          emailSent: true,
          emailDate: '2024-01-31',
          notes: undefined,
          internalNotes: undefined,
          systemMetadata: {
            createdAt: '2024-01-31T00:00:00Z',
            updatedAt: '2024-01-31T00:00:00Z',
            createdBy: 'SYSTEM',
            lastModifiedBy: 'HR-001',
            version: '1.0',
            isActive: true
          }
        }
      ];
      setPayslips(mockPayslips);
    } catch (error) {
      console.error('Error loading payslips:', error);
    }
  };

  const loadCalculations = async () => {
    try {
      const mockCalculations: PayrollCalculation[] = [
        {
          id: 'CALC-001',
          employeeId: 'EMP-001',
          employeeName: 'Sarah Johnson',
          month: '2024-02',
          netPay: 21150,
          status: 'Approved'
        },
        {
          id: 'CALC-002',
          employeeId: 'EMP-002',
          employeeName: 'Ahmed Al-Rashid',
          month: '2024-02',
          netPay: 18500,
          status: 'Approved'
        }
      ];
      setCalculations(mockCalculations.filter(c => c.status === 'Approved'));
    } catch (error) {
      console.error('Error loading calculations:', error);
    }
  };

  const handleGeneratePayslips = async () => {
    if (selectedCalculations.length === 0) {
      alert('Please select at least one calculation to generate payslips');
      return;
    }

    setLoading(true);
    try {
      // Mock payslip generation
      const generatedPayslips: Payslip[] = selectedCalculations.map(calcId => {
        const calc = calculations.find(c => c.id === calcId);
        if (!calc) return null;
        
        return {
          id: `PAY-${Date.now()}-${calcId}`,
          payslipNumber: `PS-${Date.now()}`,
          employee: {
            id: calc.employeeId,
            employeeId: calc.employeeId,
            name: calc.employeeName,
            department: 'Research & Development',
            position: 'Senior Research Scientist',
            email: `${calc.employeeName.toLowerCase().replace(' ', '.')}@reprotech.com`
          },
          employeeNumber: calc.employeeId,
          employeeName: calc.employeeName,
          department: 'Research & Development',
          position: 'Senior Research Scientist',
          contractType: 'Full-time',
          payrollPeriod: calc.month,
          periodLabel: calc.month,
          payPeriodStart: `${calc.month}-01`,
          payPeriodEnd: `${calc.month}-31`,
          payDate: `${calc.month}-31`,
          basicSalary: 15000,
          allowances: {
            basicAllowance: 0,
            housingAllowance: 3750,
            transportationAllowance: 1500,
            mobileAllowance: 500,
            communicationAllowance: 500,
            mealAllowance: 300,
            performanceAllowance: 0,
            overtimeAllowance: 0,
            bonusAllowance: 0,
            ticketAllowance: 3000,
            otherAllowances: 0,
            totalAllowances: 9550
          },
          deductions: {
            gosiEmployee: 1350,
            gosiEmployer: 1650,
            medicalInsurance: 300,
            lifeInsurance: 100,
            loanDeductions: 0,
            advanceDeductions: 0,
            penalties: 0,
            leaveDeductions: 0,
            latePenalties: 0,
            absentPenalties: 0,
            otherDeductions: 0,
            totalDeductions: 3400
          },
          grossSalary: 24550,
          netSalary: calc.netPay,
          totalEarnings: 24550,
          totalDeductions: 3400,
          gosiCalculation: {
            employeeRate: 9,
            employerRate: 11,
            gosiSalary: 15000,
            employeeContribution: 1350,
            employerContribution: 1650,
            totalContribution: 3000,
            exemptionReason: undefined,
            isExempt: false
          },
          eosCalculation: {
            totalServiceYears: 1,
            totalServiceMonths: 12,
            basicSalaryForEOS: 15000,
            eosRatePerYear: 0.5,
            accruedAmount: 7500,
            totalEOSBenefit: 7500,
            previousPayouts: 0,
            netEOSBenefit: 7500,
            calculationMethod: 'Progressive',
            lastCalculationDate: `${calc.month}-31`
          },
          attendanceSummary: {
            totalWorkingDays: 22,
            presentDays: 22,
            absentDays: 0,
            leaveDays: 0,
            holidayDays: 0,
            sickLeaveDays: 0,
            vacationDays: 0,
            unpaidLeaveDays: 0,
            lateArrivals: 0,
            earlyDepartures: 0,
            attendanceRate: 100
          },
          wpsInformation: {
            wpsReference: `WPS-${calc.month}`,
            wpsFileName: `payroll_${calc.month}.xml`,
            wpsStatus: 'Pending',
            submissionDate: undefined,
            approvalDate: undefined,
            bankCode: 'SNBA',
            bankName: 'Saudi National Bank',
            employeeAccountNumber: '1234567890',
            employeeIBAN: 'SA1234567890123456789012',
            salaryPaymentDate: `${calc.month}-31`,
            isWPSCompliant: true
          },
          validation: {
            isValid: true,
            errors: [],
            warnings: [],
            validationDate: new Date().toISOString(),
            validatedBy: 'System'
          },
          paymentMethod: 'WPS',
          paymentStatus: 'Pending',
          paymentDate: undefined,
          paymentReference: undefined,
          currency: 'SAR',
          status: 'Calculated',
          isLocked: false,
          isOffCycle: false,
          approvalStatus: 'Draft',
          approvedBy: undefined,
          approvalDate: undefined,
          companyInfo: {
            companyName: 'Reprotech Biotechnology',
            companyAddress: 'Riyadh, Saudi Arabia',
            companyPhone: '+966-11-1234567',
            companyEmail: 'hr@reprotech.com',
            companyLogo: undefined,
            commercialRegistration: 'CR-1234567890',
            taxNumber: 'TAX-123456789012345'
          },
          pdfGenerated: false,
          pdfFilePath: undefined,
          emailSent: false,
          emailDate: undefined,
          notes: undefined,
          internalNotes: undefined,
          systemMetadata: {
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: 'SYSTEM',
            lastModifiedBy: 'HR-001',
            version: '1.0',
            isActive: true
          }
        };
      }).filter(Boolean) as Payslip[];
      
      setPayslips([...payslips, ...generatedPayslips]);
      setSelectedCalculations([]);
      alert(`Successfully generated ${generatedPayslips.length} payslips`);
    } catch (error) {
      console.error('Error generating payslips:', error);
      alert('Error generating payslips. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewPayslip = (payslip: Payslip) => {
    setSelectedPayslip(payslip);
    setShowPreview(true);
  };

  const handleDownloadPayslip = async (payslip: Payslip) => {
    try {
      // Mock PDF generation
      const pdfUrl = `payslip-${payslip.id}.pdf`;
      console.log(`Downloading payslip: ${pdfUrl}`);
      
      // Update download timestamp (would be handled server-side in real implementation)
      
      // Simulate download
      alert('Payslip downloaded successfully!');
    } catch (error) {
      console.error('Error downloading payslip:', error);
    }
  };

  const handleEmailPayslip = async (payslip: Payslip) => {
    try {
      // Mock email sending
      console.log(`Emailing payslip to ${payslip.employeeName}`);
      
      // Update email timestamp (would be handled server-side in real implementation)
      
      alert('Payslip emailed successfully!');
    } catch (error) {
      console.error('Error emailing payslip:', error);
    }
  };

  const handlePrintPayslip = (payslip: Payslip) => {
    // Mock print functionality
    console.log(`Printing payslip for ${payslip.employeeName}`);
    window.print();
  };

  const handleSelectCalculation = (calculationId: string) => {
    setSelectedCalculations(prev => 
      prev.includes(calculationId) 
        ? prev.filter(id => id !== calculationId)
        : [...prev, calculationId]
    );
  };

  const handleSelectAllCalculations = () => {
    if (selectedCalculations.length === filteredCalculations.length) {
      setSelectedCalculations([]);
    } else {
      setSelectedCalculations(filteredCalculations.map(c => c.id));
    }
  };

  const filteredPayslips = payslips.filter(payslip => {
    const matchesSearch = payslip.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payslip.employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = !filterMonth || payslip.payrollPeriod === filterMonth;
    return matchesSearch && matchesMonth;
  });

  const filteredCalculations = calculations.filter(calc => {
    const matchesSearch = calc.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         calc.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = !filterMonth || calc.month === filterMonth;
    return matchesSearch && matchesMonth;
  });

  const PayslipPreview: React.FC<{ payslip: Payslip }> = ({ payslip }) => (
    <div className="bg-white border border-gray-200 rounded-lg p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">PAYSLIP</h1>
          <p className="text-gray-600">Period: {payslip.periodLabel}</p>
        </div>
        <div className="text-right">
          <div className="bg-gray-100 p-4 rounded-lg">
            <QrCode className="w-16 h-16 text-gray-600 mx-auto mb-2" />
            <p className="text-xs text-gray-500">Verification QR Code</p>
          </div>
        </div>
      </div>

      {/* Company Info */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-2">{payslip.companyInfo.companyName}</h2>
        <p className="text-gray-600">Advanced Reproductive Technologies</p>
        <p className="text-gray-600">{payslip.companyInfo.companyAddress}</p>
      </div>

      {/* Employee Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Employee Information</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Employee ID:</span>
              <span className="font-medium">{payslip.employee.employeeId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Name:</span>
              <span className="font-medium">{payslip.employeeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Department:</span>
              <span className="font-medium">{payslip.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Position:</span>
              <span className="font-medium">{payslip.position}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Contract Type:</span>
              <span className="font-medium">{payslip.contractType}</span>
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Pay Period</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">From:</span>
              <span className="font-medium">{payslip.payPeriodStart}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">To:</span>
              <span className="font-medium">{payslip.payPeriodEnd}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Bank Account:</span>
              <span className="font-medium">{payslip.wpsInformation.employeeAccountNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IBAN:</span>
              <span className="font-medium font-mono">{payslip.wpsInformation.employeeIBAN}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Earnings and Deductions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 text-green-600">Earnings</h3>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Basic Salary</span>
              <span className="font-medium">{payslip.basicSalary.toLocaleString()} {payslip.currency}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Housing Allowance</span>
              <span className="font-medium">{payslip.allowances.housingAllowance.toLocaleString()} {payslip.currency}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Transportation Allowance</span>
              <span className="font-medium">{payslip.allowances.transportationAllowance.toLocaleString()} {payslip.currency}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Communication Allowance</span>
              <span className="font-medium">{payslip.allowances.communicationAllowance.toLocaleString()} {payslip.currency}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Ticket Allowance</span>
              <span className="font-medium">{payslip.allowances.ticketAllowance.toLocaleString()} {payslip.currency}</span>
            </div>
            {payslip.overtimeCalculation && (
              <div className="flex justify-between py-1">
                <span className="text-gray-700">Overtime</span>
                <span className="font-medium">{payslip.overtimeCalculation.totalOvertimeAmount.toLocaleString()} {payslip.currency}</span>
              </div>
            )}
            <div className="border-t border-green-200 pt-2 mt-2">
              <div className="flex justify-between font-bold text-green-700">
                <span>Total Earnings</span>
                <span>{payslip.totalEarnings.toLocaleString()} {payslip.currency}</span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 text-red-600">Deductions</h3>
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex justify-between py-1">
              <span className="text-gray-700">GOSI Employee ({payslip.gosiCalculation.employeeRate}%)</span>
              <span className="font-medium">{payslip.deductions.gosiEmployee.toLocaleString()} {payslip.currency}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Medical Insurance</span>
              <span className="font-medium">{payslip.deductions.medicalInsurance.toLocaleString()} {payslip.currency}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-700">Life Insurance</span>
              <span className="font-medium">{payslip.deductions.lifeInsurance.toLocaleString()} {payslip.currency}</span>
            </div>
            {payslip.deductions.loanDeductions > 0 && (
              <div className="flex justify-between py-1">
                <span className="text-gray-700">Loan Deductions</span>
                <span className="font-medium">{payslip.deductions.loanDeductions.toLocaleString()} {payslip.currency}</span>
              </div>
            )}
            {payslip.deductions.advanceDeductions > 0 && (
              <div className="flex justify-between py-1">
                <span className="text-gray-700">Advance Deductions</span>
                <span className="font-medium">{payslip.deductions.advanceDeductions.toLocaleString()} {payslip.currency}</span>
              </div>
            )}
            <div className="border-t border-red-200 pt-2 mt-2">
              <div className="flex justify-between font-bold text-red-700">
                <span>Total Deductions</span>
                <span>{payslip.totalDeductions.toLocaleString()} {payslip.currency}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Net Pay */}
      <div className="bg-blue-50 rounded-lg p-6 mb-6">
        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-bold text-blue-900">Net Pay</h3>
          <div className="text-3xl font-bold text-blue-900">
            {payslip.netSalary.toLocaleString()} {payslip.currency}
          </div>
        </div>
        <p className="text-blue-700 mt-2">
          Net pay amount after all deductions
        </p>
      </div>

      {/* GOSI Information */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-gray-900 mb-3">GOSI Contributions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Employee Contribution ({payslip.gosiCalculation.employeeRate}%):</span>
            <span className="ml-2 font-medium">{payslip.gosiCalculation.employeeContribution.toLocaleString()} {payslip.currency}</span>
          </div>
          <div>
            <span className="text-gray-600">Employer Contribution ({payslip.gosiCalculation.employerRate}%):</span>
            <span className="ml-2 font-medium">{payslip.gosiCalculation.employerContribution.toLocaleString()} {payslip.currency}</span>
          </div>
          <div>
            <span className="text-gray-600">GOSI Salary Base:</span>
            <span className="ml-2 font-medium">{payslip.gosiCalculation.gosiSalary.toLocaleString()} {payslip.currency}</span>
          </div>
          <div>
            <span className="text-gray-600">Total GOSI:</span>
            <span className="ml-2 font-medium">{payslip.gosiCalculation.totalContribution.toLocaleString()} {payslip.currency}</span>
          </div>
        </div>
      </div>

      {/* EOS Accrual */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-gray-900 mb-3">End of Service Benefit</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Service Period:</span>
            <span className="ml-2 font-medium">{payslip.eosCalculation.totalServiceYears} years, {payslip.eosCalculation.totalServiceMonths % 12} months</span>
          </div>
          <div>
            <span className="text-gray-600">Calculation Method:</span>
            <span className="ml-2 font-medium">{payslip.eosCalculation.calculationMethod}</span>
          </div>
          <div>
            <span className="text-gray-600">Accrued Amount:</span>
            <span className="ml-2 font-medium">{payslip.eosCalculation.accruedAmount.toLocaleString()} {payslip.currency}</span>
          </div>
          <div>
            <span className="text-gray-600">Total EOS Benefit:</span>
            <span className="ml-2 font-medium">{payslip.eosCalculation.totalEOSBenefit.toLocaleString()} {payslip.currency}</span>
          </div>
        </div>
      </div>

      {/* Security Information */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <Shield className="w-5 h-5 text-gray-600" />
          <h4 className="font-semibold text-gray-900">Security & Verification</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Generated:</span>
            <span className="ml-2 font-medium">{new Date(payslip.systemMetadata.createdAt).toLocaleDateString()}</span>
          </div>
          <div>
            <span className="text-gray-600">Payslip Number:</span>
            <span className="ml-2 font-mono text-xs">{payslip.payslipNumber}</span>
          </div>
          <div>
            <span className="text-gray-600">Status:</span>
            <span className="ml-2 font-medium">{payslip.status}</span>
          </div>
          <div>
            <span className="text-gray-600">WPS Compliant:</span>
            <span className="ml-2 font-medium">{payslip.wpsInformation.isWPSCompliant ? 'Yes' : 'No'}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>This is a computer-generated payslip. No signature is required.</p>
        <p>For any queries, please contact the HR department at {payslip.companyInfo.companyEmail}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Payslip Generator</h2>
            <p className="text-gray-600">Generate, preview, and distribute employee payslips</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setGenerateMode(generateMode === 'individual' ? 'bulk' : 'individual')}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              {generateMode === 'individual' ? 'Switch to Bulk' : 'Switch to Individual'}
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name or ID..."
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                <input
                  type="month"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-blue-600">{payslips.length}</div>
              <div className="text-sm text-gray-600">Total Payslips</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <Mail className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-green-600">
                {payslips.filter(p => p.emailSent).length}
              </div>
              <div className="text-sm text-gray-600">Sent to Employees</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <Download className="w-8 h-8 text-purple-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {payslips.filter(p => p.pdfGenerated).length}
              </div>
              <div className="text-sm text-gray-600">PDF Generated</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <Calendar className="w-8 h-8 text-orange-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {new Set(payslips.map(p => p.payrollPeriod)).size}
              </div>
              <div className="text-sm text-gray-600">Active Periods</div>
            </div>
          </div>
        </div>
      </div>

      {/* Payslip Generation */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Payslips</h3>
        
        {filteredCalculations.length === 0 ? (
          <div className="text-center py-8">
            <Calculator className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Approved Calculations</h4>
            <p className="text-gray-500">Process payroll calculations first to generate payslips.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedCalculations.length === filteredCalculations.length}
                  onChange={handleSelectAllCalculations}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label className="text-sm font-medium text-gray-700">
                  Select All ({filteredCalculations.length} calculations)
                </label>
              </div>
              <button
                onClick={handleGeneratePayslips}
                disabled={loading || selectedCalculations.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
              >
                <FileText className="w-4 h-4" />
                <span>{loading ? 'Generating...' : `Generate ${selectedCalculations.length} Payslips`}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCalculations.map((calculation) => (
                <div key={calculation.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <input
                      type="checkbox"
                      checked={selectedCalculations.includes(calculation.id)}
                      onChange={() => handleSelectCalculation(calculation.id)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{calculation.employeeName}</h4>
                      <p className="text-sm text-gray-600">{calculation.employeeId}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Net Pay:</span>
                      <span className="font-medium">{calculation.netPay.toLocaleString()} SAR</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Month:</span>
                      <span className="font-medium">{calculation.month}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                        {calculation.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Generated Payslips */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Payslips</h3>
        
        {filteredPayslips.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Payslips Generated</h4>
            <p className="text-gray-500">Generate payslips from approved calculations above.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayslips.map((payslip) => (
              <div key={payslip.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{payslip.employeeName}</h4>
                      <p className="text-sm text-gray-600">{payslip.employee.employeeId}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-gray-500">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {payslip.periodLabel}
                        </span>
                        <span className="text-sm text-gray-500">
                          <DollarSign className="w-4 h-4 inline mr-1" />
                          {payslip.netSalary.toLocaleString()} SAR
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          payslip.emailSent ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {payslip.emailSent ? 'Sent' : 'Not Sent'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePreviewPayslip(payslip)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownloadPayslip(payslip)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEmailPayslip(payslip)}
                      className="p-2 text-purple-600 hover:bg-purple-50 rounded-md transition-colors"
                      title="Email"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handlePrintPayslip(payslip)}
                      className="p-2 text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                      title="Print"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {showPreview && selectedPayslip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">Payslip Preview</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <PayslipPreview payslip={selectedPayslip} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayslipGenerator; 