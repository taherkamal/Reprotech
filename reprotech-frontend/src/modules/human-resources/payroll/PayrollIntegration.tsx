import React, { useState, useRef } from 'react';
import {
  DollarSign,
  Users,
  Calculator,
  FileText,
  Download,
  Eye,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  Play,
  RefreshCw,
  Building,
  Calendar,
  Archive,
  FileZip,
  FileSpreadsheet,
  X,
  BarChart3,
  Activity,
  Settings,
  History,
  Target,
  ArrowRight,
  UserPlus,
  UserMinus,
  Briefcase,
  Database,
  PieChart
} from 'lucide-react';
import PayrollGenerationForm from './PayrollGenerationForm';
import PayrollDashboard from './PayrollDashboard';
import PayrollStatusTracker from './PayrollStatusTracker';
import PayslipHistoryTable from './PayslipHistoryTable';
import EmployeePayslip from './EmployeePayslip';
import PayslipExportEngine from './PayslipExportEngine';
import PayrollSummaryReport from './PayrollSummaryReport';
import OrgStructure from '../components/OrgStructure';
import HiringOffboarding from '../components/HiringOffboarding';
import {
  PayrollRun,
  PayrollStatus,
  BulkPayrollRequest,
  ExportResult,
  PayrollSummaryData
} from '../types/payrollTypes';

interface PayrollIntegrationProps {
  currentPeriod?: string;
}

interface NavigationItem {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  description: string;
  badge?: string;
  color: string;
}

const PayrollIntegration: React.FC<PayrollIntegrationProps> = ({ currentPeriod }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [currentPayrollRuns, setCurrentPayrollRuns] = useState<PayrollRun[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Navigation configuration
  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: BarChart3,
      description: 'Payroll overview and statistics',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      id: 'generation',
      name: 'Generate',
      icon: Calculator,
      description: 'Create monthly payroll',
      color: 'bg-green-100 text-green-600'
    },
    {
      id: 'status',
      name: 'Status Tracker',
      icon: Activity,
      description: 'Track payroll status',
      badge: '14',
      color: 'bg-yellow-100 text-yellow-600'
    },
    {
      id: 'history',
      name: 'History',
      icon: History,
      description: 'Payslip history',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      id: 'export',
      name: 'Export Engine',
      icon: Download,
      description: 'Export payslips & reports',
      color: 'bg-indigo-100 text-indigo-600'
    },
    {
      id: 'summary',
      name: 'Summary Report',
      icon: TrendingUp,
      description: 'Comprehensive analytics',
      color: 'bg-emerald-100 text-emerald-600'
    },
    {
      id: 'organization',
      name: 'Org Structure',
      icon: Building,
      description: 'Company hierarchy',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      id: 'hiring',
      name: 'Hiring & Offboarding',
      icon: UserPlus,
      description: 'Employee lifecycle',
      color: 'bg-pink-100 text-pink-600'
    }
  ];

  const handlePayrollGenerate = async (payrollData: BulkPayrollRequest) => {
    setIsLoading(true);
    try {
      // Mock API call - in real implementation, this would call the payroll service
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock generated payroll runs
      const mockPayrollRuns: PayrollRun[] = payrollData.employeeIds.map((empId, index) => ({
        id: `PR-${Date.now()}-${index}`,
        employeeId: empId,
        employeeName: `Employee ${index + 1}`,
        department: 'Mock Department',
        payPeriod: payrollData.period,
        basicSalary: 15000 + (index * 1000),
        allowances: 2000,
        overtime: 500,
        bonuses: 1000,
        grossSalary: 18500 + (index * 1000),
        gosiEmployee: (18500 + (index * 1000)) * 0.09,
        gosiEmployer: (18500 + (index * 1000)) * 0.11,
        incomeTax: 500,
        otherDeductions: 200,
        totalDeductions: ((18500 + (index * 1000)) * 0.09) + 700,
        netSalary: (18500 + (index * 1000)) - (((18500 + (index * 1000)) * 0.09) + 700),
        status: 'Generated' as PayrollStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));

      setCurrentPayrollRuns(mockPayrollRuns);
      console.log('Payroll generated successfully:', mockPayrollRuns);
      
    } catch (error) {
      console.error('Error generating payroll:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportComplete = (result: ExportResult) => {
    console.log('Export completed:', result);
    if (result.success) {
      alert(`Export completed successfully! File: ${result.fileName}`);
    } else {
      alert(`Export failed: ${result.error}`);
    }
  };

  const handleSummaryReportExport = (data: PayrollSummaryData) => {
    console.log('Summary report export:', data);
    alert('Summary report exported successfully!');
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <PayrollDashboard 
            currentPeriod={currentPeriod}
            payrollRuns={currentPayrollRuns}
          />
        );
      
      case 'generation':
        return (
          <PayrollGenerationForm 
            onGenerate={handlePayrollGenerate}
            onPreview={setSelectedEmployee}
          />
        );
      
      case 'status':
        return (
          <PayrollStatusTracker 
            period={currentPeriod}
          />
        );
      
      case 'history':
        return (
          <PayslipHistoryTable 
            onViewPayslip={setSelectedEmployee}
          />
        );
      
      case 'export':
        return (
          <PayslipExportEngine 
            payrollRuns={currentPayrollRuns}
            selectedPeriod={currentPeriod}
            onExportComplete={handleExportComplete}
          />
        );
      
      case 'summary':
        return (
          <PayrollSummaryReport 
            selectedPeriod={currentPeriod}
            onExportReport={handleSummaryReportExport}
          />
        );
      
      case 'organization':
        return (
          <OrgStructure 
            onEmployeeClick={(employee) => console.log('Employee clicked:', employee)}
            onStructureChange={(structure) => console.log('Structure changed:', structure)}
          />
        );
      
      case 'hiring':
        return (
          <HiringOffboarding 
            onProcessComplete={(processId, type) => console.log('Process completed:', processId, type)}
          />
        );
      
      default:
        return <PayrollDashboard currentPeriod={currentPeriod} payrollRuns={currentPayrollRuns} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Left Sidebar Navigation */}
        <div className="w-80 bg-white shadow-lg border-r border-gray-200 min-h-screen">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Payroll System</h1>
                <p className="text-sm text-gray-600">Step 5: Complete Integration</p>
              </div>
            </div>
          </div>
          
          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeSection === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-50 border border-blue-200 shadow-sm'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isActive ? 'bg-blue-100' : item.color}`}>
                    <IconComponent className={`w-4 h-4 ${isActive ? 'text-blue-600' : ''}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-medium truncate ${
                        isActive ? 'text-blue-900' : 'text-gray-900'
                      }`}>
                        {item.name}
                      </p>
                      {item.badge && (
                        <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate ${
                      isActive ? 'text-blue-700' : 'text-gray-600'
                    }`}>
                      {item.description}
                    </p>
                  </div>
                  {isActive && (
                    <ArrowRight className="w-4 h-4 text-blue-600" />
                  )}
                </button>
              );
            })}
          </nav>
          
          {/* Quick Stats */}
          <div className="p-4 border-t border-gray-200 mt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Stats</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total Employees</span>
                <span className="font-medium text-gray-900">156</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">This Month</span>
                <span className="font-medium text-green-600">2.89M SAR</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Pending</span>
                <span className="font-medium text-yellow-600">14</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Completed</span>
                <span className="font-medium text-blue-600">142</span>
              </div>
            </div>
          </div>
          
          {/* System Status */}
          <div className="p-4 border-t border-gray-200">
            <div className="bg-green-50 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-900">System Operational</span>
              </div>
              <p className="text-xs text-green-700 mt-1">
                All payroll systems running normally
              </p>
            </div>
          </div>
        </div>
        
        {/* Main Content Area */}
        <div className="flex-1 p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {navigationItems.find(item => item.id === activeSection)?.name || 'Dashboard'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {navigationItems.find(item => item.id === activeSection)?.description}
                </p>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Current Period Indicator */}
                <div className="bg-white rounded-lg border border-gray-200 px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-900">
                      {currentPeriod || new Date().toISOString().slice(0, 7)}
                    </span>
                  </div>
                </div>
                
                {/* Refresh Button */}
                <button className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <RefreshCw className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Loading Overlay */}
          {isLoading && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 flex items-center space-x-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="text-gray-900 font-medium">Processing payroll...</span>
              </div>
            </div>
          )}
          
          {/* Dynamic Content */}
          <div className="space-y-6">
            {renderActiveSection()}
          </div>
        </div>
      </div>
      
      {/* Selected Employee Payslip Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Employee Payslip</h3>
                <button
                  onClick={() => setSelectedEmployee(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <EmployeePayslip 
                employeeId={selectedEmployee}
                period={currentPeriod || new Date().toISOString().slice(0, 7)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollIntegration; 