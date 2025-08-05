import React, { useState } from 'react';
import { DollarSign, FileText, Calculator, BarChart3, Settings, Users, Clock, CheckCircle, Zap, Target, TrendingUp, AlertCircle } from 'lucide-react';
import SalaryStructureEditor from '../payroll/SalaryStructureEditor';
import PayrollProcessor from '../payroll/PayrollProcessor';
import PayslipGenerator from '../payroll/PayslipGenerator';
import PayrollSummaryDashboard from '../payroll/PayrollSummaryDashboard';

const PayrollManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Overview and analytics',
      color: 'blue'
    },
    {
      id: 'salary-structure',
      label: 'Salary Structure',
      icon: Settings,
      description: 'Configure employee salaries',
      color: 'green'
    },
    {
      id: 'processor',
      label: 'Payroll Processor',
      icon: Calculator,
      description: 'Run payroll calculations',
      color: 'purple'
    },
    {
      id: 'payslips',
      label: 'Payslip Generator',
      icon: FileText,
      description: 'Generate and distribute payslips',
      color: 'orange'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <PayrollSummaryDashboard />;
      case 'salary-structure':
        return <SalaryStructureEditor />;
      case 'processor':
        return <PayrollProcessor />;
      case 'payslips':
        return <PayslipGenerator />;
      default:
        return <PayrollSummaryDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <DollarSign className="w-8 h-8 text-blue-600 mr-3" />
                Payroll Management
              </h1>
              <p className="text-gray-600 mt-1">Comprehensive payroll processing and management system</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Status Indicators */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span>System Active</span>
                </div>
                <div className="flex items-center space-x-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  <Zap className="w-4 h-4" />
                  <span>Auto Processing</span>
                </div>
                <div className="flex items-center space-x-1 bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                  <Target className="w-4 h-4" />
                  <span>Compliance Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Bar */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Total Employees</div>
                <div className="text-lg font-semibold text-gray-900">23</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Monthly Payroll</div>
                <div className="text-lg font-semibold text-gray-900">425,000 SAR</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Processing Time</div>
                <div className="text-lg font-semibold text-gray-900">2.3 hours</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Accuracy Rate</div>
                <div className="text-lg font-semibold text-gray-900">99.8%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="px-6">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    isActive
                      ? `border-${tab.color}-500 text-${tab.color}-600`
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? `text-${tab.color}-600` : 'text-gray-400'}`} />
                  <div className="text-left">
                    <div className="font-medium">{tab.label}</div>
                    <div className="text-xs text-gray-500">{tab.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* System Features Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Automated Calculations</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">PDF Generation</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Attendance Integration</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Notification System</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <AlertCircle className="w-4 h-4" />
              <span>All systems operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-full">
          {renderTabContent()}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t mt-8">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Reprotech Payroll Management System - Version 1.0.0
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>Last updated: {new Date().toLocaleDateString()}</span>
              <span>•</span>
              <span>Next payroll: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayrollManagementPage; 