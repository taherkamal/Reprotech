import React, { forwardRef } from 'react';
import {
  Download,
  Printer,
  Building,
  Calendar,
  User,
  DollarSign,
  CreditCard,
  FileText,
  Shield,
  Clock,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import { Payslip, SalaryComponent } from '../types/payrollTypes';

interface EmployeePayslipProps {
  payslip: Payslip;
  showCompanyLogo?: boolean;
  printMode?: boolean;
  onDownloadPDF?: () => void;
  onPrint?: () => void;
}

const EmployeePayslip = forwardRef<HTMLDivElement, EmployeePayslipProps>(({
  payslip,
  showCompanyLogo = true,
  printMode = false,
  onDownloadPDF,
  onPrint
}, ref) => {
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getPayslipData = () => ({
    earningsData: [
      { label: 'Basic Salary', amount: payslip.earnings.basicSalary, isMain: true },
      { label: 'Housing Allowance', amount: payslip.earnings.housingAllowance },
      { label: 'Transport Allowance', amount: payslip.earnings.transportAllowance },
      { label: 'Mobile Allowance', amount: payslip.earnings.mobileAllowance },
      { label: 'Meal Allowance', amount: payslip.earnings.mealAllowance },
      { label: 'Overtime Pay', amount: payslip.earnings.overtimePay },
      { label: 'Performance Bonus', amount: payslip.earnings.bonuses },
      { label: 'Other Earnings', amount: payslip.earnings.otherEarnings }
    ].filter(item => item.amount > 0),

    deductionsData: [
      { label: 'GOSI Employee Contribution', amount: payslip.deductions.gosiEmployee, isGOSI: true },
      { label: 'Medical Insurance', amount: payslip.deductions.medicalInsurance },
      { label: 'Life Insurance', amount: payslip.deductions.lifeInsurance },
      { label: 'Loan Deductions', amount: payslip.deductions.loanDeductions },
      { label: 'Advance Deductions', amount: payslip.deductions.advanceDeductions },
      { label: 'Late/Absent Penalties', amount: payslip.deductions.penalties },
      { label: 'Leave Deductions', amount: payslip.deductions.leaveDeductions },
      { label: 'Other Deductions', amount: payslip.deductions.otherDeductions }
    ].filter(item => item.amount > 0)
  });

  const { earningsData, deductionsData } = getPayslipData();

  return (
    <div className="bg-white" ref={ref}>
      {/* Header Actions - Hidden in print mode */}
      {!printMode && (
        <div className="flex items-center justify-between p-4 border-b border-gray-200 print:hidden">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <span className="text-lg font-semibold text-gray-900">Employee Payslip</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onPrint}
              className="flex items-center px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </button>
            <button
              onClick={onDownloadPDF}
              className="flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </button>
          </div>
        </div>
      )}

      {/* Payslip Content */}
      <div className="p-8 max-w-4xl mx-auto">
        {/* Company Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b-2 border-gray-200">
          <div className="flex items-center space-x-4">
            {showCompanyLogo && (
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Building className="w-8 h-8 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{payslip.companyName}</h1>
              <p className="text-gray-600 text-sm">{payslip.companyAddress}</p>
              <div className="flex items-center space-x-4 mt-1">
                <div className="flex items-center text-gray-500 text-xs">
                  <Phone className="w-3 h-3 mr-1" />
                  {payslip.companyPhone}
                </div>
              </div>
            </div>
          </div>

          <div className="text-right">
            <h2 className="text-xl font-bold text-gray-900 mb-2">SALARY CERTIFICATE</h2>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="font-medium">Payslip ID:</span> {payslip.id}</p>
              <p><span className="font-medium">Pay Date:</span> {formatDate(payslip.payDate)}</p>
              <p><span className="font-medium">Period:</span> {payslip.periodLabel}</p>
            </div>
          </div>
        </div>

        {/* Employee Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              Employee Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Employee Name:</span>
                <span className="font-medium text-gray-900">{payslip.employeeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Employee ID:</span>
                <span className="font-medium text-gray-900">{payslip.employeeNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Department:</span>
                <span className="font-medium text-gray-900">{payslip.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Position:</span>
                <span className="font-medium text-gray-900">{payslip.position}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-blue-600" />
              Attendance Summary
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Working Days:</span>
                <span className="font-medium text-gray-900">{payslip.totalWorkingDays}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Days Worked:</span>
                <span className="font-medium text-gray-900">{payslip.workedDays}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Days Absent:</span>
                <span className="font-medium text-gray-900">{payslip.absentDays}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Attendance Rate:</span>
                <span className="font-medium text-green-600">
                  {((payslip.workedDays / payslip.totalWorkingDays) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Salary Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Earnings */}
          <div className="bg-green-50 rounded-lg p-6 border border-green-200">
            <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Earnings
            </h3>
            <div className="space-y-3">
              {earningsData.map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <span className={`${item.isMain ? 'font-semibold text-green-700' : 'text-gray-700'}`}>
                    {item.label}
                  </span>
                  <span className={`${item.isMain ? 'font-bold text-green-800' : 'font-medium text-gray-900'}`}>
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
              <div className="border-t border-green-300 pt-3 mt-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-green-800">Total Earnings:</span>
                  <span className="font-bold text-lg text-green-800">
                    {formatCurrency(payslip.earnings.totalEarnings)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="bg-red-50 rounded-lg p-6 border border-red-200">
            <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Deductions
            </h3>
            <div className="space-y-3">
              {deductionsData.map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <span className={`${item.isGOSI ? 'font-semibold text-red-700' : 'text-gray-700'}`}>
                    {item.label}
                  </span>
                  <span className={`${item.isGOSI ? 'font-bold text-red-800' : 'font-medium text-gray-900'}`}>
                    -{formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
              <div className="border-t border-red-300 pt-3 mt-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-red-800">Total Deductions:</span>
                  <span className="font-bold text-lg text-red-800">
                    -{formatCurrency(payslip.deductions.totalDeductions)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* GOSI Information */}
        <div className="bg-blue-50 rounded-lg p-6 border border-blue-200 mb-8">
          <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            GOSI Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-gray-600">GOSI Salary:</span>
              <p className="font-bold text-blue-800 text-lg">{formatCurrency(payslip.gosiSalary)}</p>
            </div>
            <div>
              <span className="text-gray-600">Employee Contribution (9%):</span>
              <p className="font-bold text-blue-800 text-lg">{formatCurrency(payslip.gosiEmployeeContribution)}</p>
            </div>
            <div>
              <span className="text-gray-600">Employer Contribution (11%):</span>
              <p className="font-bold text-blue-800 text-lg">{formatCurrency(payslip.gosiEmployerContribution)}</p>
            </div>
          </div>
        </div>

        {/* Net Salary Summary */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-blue-200 text-sm mb-1">Gross Pay</p>
              <p className="text-2xl font-bold">{formatCurrency(payslip.grossPay)}</p>
            </div>
            <div className="text-center">
              <p className="text-blue-200 text-sm mb-1">Total Deductions</p>
              <p className="text-xl font-semibold">-{formatCurrency(payslip.deductions.totalDeductions)}</p>
            </div>
            <div className="text-center border-l border-blue-400 md:border-l-2">
              <p className="text-blue-200 text-sm mb-1">NET PAY</p>
              <p className="text-3xl font-bold">{formatCurrency(payslip.netPay)}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-gray-200 pt-6 text-center text-xs text-gray-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p><span className="font-medium">Generated on:</span> {formatDate(payslip.generatedAt)}</p>
              <p><span className="font-medium">Generated by:</span> {payslip.generatedBy}</p>
            </div>
            <div>
              <p className="font-medium">This is a computer-generated payslip and does not require a signature.</p>
              <p className="text-gray-400 mt-1">© {new Date().getFullYear()} {payslip.companyName}. All rights reserved.</p>
            </div>
          </div>
          
          {payslip.isLocked && (
            <div className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
              <Shield className="w-3 h-3 mr-1" />
              This payslip is locked and cannot be modified
            </div>
          )}
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .print\\:hidden {
            display: none !important;
          }
          
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          
          .bg-gradient-to-r {
            background: #1e40af !important;
            color: white !important;
          }
        }
      `}</style>
    </div>
  );
});

EmployeePayslip.displayName = 'EmployeePayslip';

export default EmployeePayslip; 