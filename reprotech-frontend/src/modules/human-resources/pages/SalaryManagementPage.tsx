import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Calculator, 
  Eye, 
  BarChart3, 
  Settings, 
  Users,
  DollarSign,
  Clock,
  FileText,
  Download,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import PayrollCalendar from '../payroll/PayrollCalendar';
import PayslipGenerator from '../payroll/PayslipGenerator';
import PayslipViewer from '../self-service/PayslipViewer';
import PayrollSummaryDashboard from '../payroll/PayrollSummaryDashboard';
import { payrollService } from '../services/payrollService';
import { 
  PayrollSchedule, 
  PayrollEntry, 
  PayrollSummary,
  PayrollEmployee 
} from '../types/payrollTypes';

const SalaryManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedSchedule, setSelectedSchedule] = useState<PayrollSchedule | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<PayrollEntry | null>(null);
  const [summary, setSummary] = useState<PayrollSummary | null>(null);
  const [employees, setEmployees] = useState<PayrollEmployee[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [summaryData, employeeData] = await Promise.all([
        payrollService.getPayrollSummary(new Date().toISOString().slice(0, 7)),
        payrollService.getEmployees()
      ]);
      
      setSummary(summaryData);
      setEmployees(employeeData);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScheduleSelect = (schedule: PayrollSchedule) => {
    setSelectedSchedule(schedule);
    setActiveTab('generator');
  };

  const handleRunPayroll = (scheduleId: string) => {
    setActiveTab('generator');
  };

  const handlePayrollGenerated = (entries: PayrollEntry[]) => {
    setActiveTab('dashboard');
    loadInitialData(); // Refresh data
  };

  const handleViewEntry = (entry: PayrollEntry) => {
    setSelectedEntry(entry);
    setActiveTab('viewer');
  };

  const handleEditEntry = (entry: PayrollEntry) => {
    setSelectedEntry(entry);
    setActiveTab('generator');
  };

  const tabs = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: BarChart3,
      description: 'Payroll overview and analytics',
      color: 'blue'
    },
    {
      id: 'calendar',
      name: 'Payroll Calendar',
      icon: Calendar,
      description: 'Schedule management and deadlines',
      color: 'green'
    },
    {
      id: 'generator',
      name: 'Generate Payroll',
      icon: Calculator,
      description: 'Create and process payroll',
      color: 'indigo'
    },
    {
      id: 'viewer',
      name: 'Payslip Viewer',
      icon: Eye,
      description: 'View and export payslips',
      color: 'purple'
    },
    {
      id: 'settings',
      name: 'Configuration',
      icon: Settings,
      description: 'Payroll settings and rules',
      color: 'gray'
    }
  ];

  const getTabColor = (color: string, isActive: boolean) => {
    if (isActive) {
      switch (color) {
        case 'blue': return 'border-blue-500 text-blue-600 bg-blue-50';
        case 'green': return 'border-green-500 text-green-600 bg-green-50';
        case 'indigo': return 'border-indigo-500 text-indigo-600 bg-indigo-50';
        case 'purple': return 'border-purple-500 text-purple-600 bg-purple-50';
        case 'gray': return 'border-gray-500 text-gray-600 bg-gray-50';
        default: return 'border-blue-500 text-blue-600 bg-blue-50';
      }
    }
    return 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300';
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <PayrollSummaryDashboard 
            onPeriodChange={() => loadInitialData()}
          />
        );
      
      case 'calendar':
        return (
          <PayrollCalendar 
            onScheduleSelect={handleScheduleSelect}
            onRunPayroll={handleRunPayroll}
          />
        );
      
      case 'generator':
        return (
          <PayslipGenerator 
            selectedSchedule={selectedSchedule}
            onPayrollGenerated={handlePayrollGenerated}
          />
        );
      
      case 'viewer':
        return (
          <PayslipViewer 
            payrollEntry={selectedEntry}
            onClose={() => {
              setSelectedEntry(null);
              setActiveTab('dashboard');
            }}
            onEdit={handleEditEntry}
            onSync={() => loadInitialData()}
          />
        );
      
      case 'settings':
        return <PayrollConfiguration />;
      
      default:
        return (
          <PayrollSummaryDashboard 
            onPeriodChange={() => loadInitialData()}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading salary management system...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Employee Salary Management</h1>
                <p className="text-gray-600">Comprehensive payroll processing and salary administration</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {summary && (
              <div className="text-right">
                <div className="text-sm text-gray-600">This Month</div>
                <div className="text-lg font-bold text-green-600">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'SAR',
                    minimumFractionDigits: 0
                  }).format(summary.totalNetPay)}
                </div>
                <div className="text-sm text-gray-500">{summary.totalEmployees} employees</div>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                🇸🇦 KSA Compliant
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                Automated
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{summary.totalEmployees}</div>
              <div className="text-sm text-gray-600">Active Employees</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'SAR',
                  minimumFractionDigits: 0
                }).format(summary.averageNetPay)}
              </div>
              <div className="text-sm text-gray-600">Average Salary</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'SAR',
                  minimumFractionDigits: 0
                }).format(summary.totalGOSI)}
              </div>
              <div className="text-sm text-gray-600">GOSI Contributions</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{summary.departmentSummaries.length}</div>
              <div className="text-sm text-gray-600">Departments</div>
            </div>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${getTabColor(tab.color, activeTab === tab.id)}`}
              >
                <div className="flex items-center gap-2">
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                  {tab.id === 'generator' && selectedSchedule && (
                    <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs">
                      Ready
                    </span>
                  )}
                  {tab.id === 'viewer' && selectedEntry && (
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                      Viewing
                    </span>
                  )}
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

// Configuration Component
const PayrollConfiguration: React.FC = () => {
  const [configuration, setConfiguration] = useState(payrollService.getConfiguration());

  const handleSave = async () => {
    try {
      await payrollService.updateConfiguration(configuration);
      alert('Configuration saved successfully');
    } catch (error) {
      console.error('Error saving configuration:', error);
      alert('Error saving configuration');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Payroll Configuration</h2>
        <p className="text-gray-600">Configure payroll calculation rules and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Settings */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
              <input
                type="text"
                value={configuration.companyName}
                onChange={(e) => setConfiguration(prev => ({ ...prev, companyName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
              <select
                value={configuration.currency}
                onChange={(e) => setConfiguration(prev => ({ ...prev, currency: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SAR">Saudi Riyal (SAR)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Working Days per Month</label>
              <input
                type="number"
                value={configuration.workingDaysPerMonth}
                onChange={(e) => setConfiguration(prev => ({ ...prev, workingDaysPerMonth: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Working Hours per Day</label>
              <input
                type="number"
                value={configuration.workingHoursPerDay}
                onChange={(e) => setConfiguration(prev => ({ ...prev, workingHoursPerDay: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* GOSI Settings */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">GOSI Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Employee GOSI Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={configuration.gosiEmployeeRate}
                onChange={(e) => setConfiguration(prev => ({ ...prev, gosiEmployeeRate: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Employer GOSI Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={configuration.gosiEmployerRate}
                onChange={(e) => setConfiguration(prev => ({ ...prev, gosiEmployerRate: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">GOSI Salary Limit (SAR)</label>
              <input
                type="number"
                value={configuration.gosiSalaryLimit}
                onChange={(e) => setConfiguration(prev => ({ ...prev, gosiSalaryLimit: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Overtime Settings */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Overtime Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Overtime Threshold (hours)</label>
              <input
                type="number"
                value={configuration.overtimeThreshold}
                onChange={(e) => setConfiguration(prev => ({ ...prev, overtimeThreshold: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Overtime Multiplier</label>
              <input
                type="number"
                step="0.1"
                value={configuration.overtimeMultiplier}
                onChange={(e) => setConfiguration(prev => ({ ...prev, overtimeMultiplier: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Integration Settings */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Integration Settings</h3>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoSyncToLedger"
                checked={configuration.autoSyncToLedger}
                onChange={(e) => setConfiguration(prev => ({ ...prev, autoSyncToLedger: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="autoSyncToLedger" className="ml-2 text-sm text-gray-700">
                Auto-sync to finance ledger
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoSyncToBudget"
                checked={configuration.autoSyncToBudget}
                onChange={(e) => setConfiguration(prev => ({ ...prev, autoSyncToBudget: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="autoSyncToBudget" className="ml-2 text-sm text-gray-700">
                Auto-sync to budget system
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="sendNotifications"
                checked={configuration.sendNotifications}
                onChange={(e) => setConfiguration(prev => ({ ...prev, sendNotifications: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="sendNotifications" className="ml-2 text-sm text-gray-700">
                Send automated notifications
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="requireApprovalForPayroll"
                checked={configuration.requireApprovalForPayroll}
                onChange={(e) => setConfiguration(prev => ({ ...prev, requireApprovalForPayroll: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="requireApprovalForPayroll" className="ml-2 text-sm text-gray-700">
                Require approval for payroll
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Save Configuration
        </Button>
      </div>
    </div>
  );
};

export default SalaryManagementPage; 