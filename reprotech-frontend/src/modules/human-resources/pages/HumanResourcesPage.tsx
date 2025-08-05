import React, { useState } from 'react';
import { 
  Users, 
  User,
  Clock, 
  Calendar, 
  DollarSign, 
  Shield, 
  UserCheck,
  Briefcase,
  FileText,
  BarChart3,
  CheckCircle,
  Zap,
  Flag,
  Calculator,
  Bell,
  FileSpreadsheet,
  UserCog,
  Settings,
  ClipboardCheck,
  TimerIcon,
  CalendarDays,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  FileBarChart,
  AlertTriangle,
  Target,
  Award,
  Star,
  UserPlus,
  Search,
  Building,
  Network,
  Shuffle,
  UserPlus2,
  ClipboardList,
  Navigation,
  BarChart4
} from 'lucide-react';

// Core HR Components
import EmployeeDashboard from '../core/EmployeeDashboard';
import JobPositions from '../core/JobPositions';
import ContractManagement from '../core/ContractManagement';

// Self-Service Components
import ESSPortal from '../self-service/ESSPortal';

// Attendance & Leave Components
import AttendanceManagementPage from './AttendanceManagementPage';
import AttendanceDashboard from '../attendance/AttendanceDashboard';

// Payroll Components
import PayrollManagement from '../payroll/PayrollManagement';
import KSAPayrollManagement from '../payroll/KSAPayrollManagement';

// Claims & Benefits Components
import BenefitsManagement from '../claims-benefits/BenefitsManagement';
import ExpenseClaimsManagement from '../claims-benefits/ExpenseClaimsManagement';

// Analytics Components
import HRAnalytics from '../analytics/HRAnalytics';

// Technician Schedule Dashboard
import TechnicianScheduleDashboard from '../components/TechnicianScheduleDashboard';

// Enhanced Salary Management System
import SalaryManagementPage from './SalaryManagementPage';
import PayrollManagementPage from './PayrollManagementPage';

// Performance Management System
import PerformanceManagementPage from './PerformanceManagementPage';

// Request Center Components
import HRRequestDashboard from '../request-center/HRRequestDashboard';
import AdminRequestReview from '../request-center/AdminRequestReview';

// Payroll Engine Components
import PayrollDashboard from '../payroll/PayrollDashboard';
import PayrollProcessor from '../payroll/PayrollProcessor';
import SalarySlipViewer from '../payroll/SalarySlipViewer';

// Performance Management Components
import EmployeeEvaluationForm from '../performance/EmployeeEvaluationForm';
import GoalTracker from '../performance/GoalTracker';
import PerformanceDashboard from '../performance/PerformanceDashboard';
import PerformanceBonusProcessor from '../performance/PerformanceBonusProcessor';

// Recruitment & Onboarding Components
import RecruitmentPage from '../recruitment/RecruitmentPage';

// Training & Certification Components
import TrainingPage from '../training/TrainingPage';

// Organization Structure Components
import OrgChart from '../organization/OrgChart';
import TeamBuilder from '../organization/TeamBuilder';
import OrgSettings from '../organization/OrgSettings';

// Onboarding Components
import OnboardingDashboard from '../onboarding/OnboardingDashboard';
import NewHireForm from '../onboarding/NewHireForm';
import OnboardingTracker from '../onboarding/OnboardingTracker';



const HumanResourcesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Organized module groups with unique icons and distinct colors
  const moduleGroups = [
    {
      groupName: "Self-Service Portals",
      groupIcon: UserCog,
      groupColor: "emerald",
      description: "Employee and Manager self-service dashboards",
      modules: [
        {
          id: 'ess',
          name: 'Employee Portal',
          icon: User,
          description: 'Submit requests, access documents, manage profile',
          badge: 'ESS',
          status: 'NEW',
          color: 'emerald',
          ksaFeatures: ['Request Submission', 'Document Access', 'Leave Calendar']
        },
        {
          id: 'mss',
          name: 'Manager Portal',
          icon: UserCog,
          description: 'Team oversight, approvals, and workflow management',
          badge: 'MSS',
          status: 'NEW',
          color: 'violet',
          ksaFeatures: ['Team Overview', 'Approval Queue', 'Delegation']
        },
        {
          id: 'dashboard',
          name: 'HR Dashboard',
          icon: Settings,
          description: 'Comprehensive HR overview and quick access',
          badge: 'OVERVIEW',
          status: 'ACTIVE',
          color: 'slate',
          ksaFeatures: ['Quick Stats', 'System Overview', 'Navigation Hub']
        },
        {
          id: 'request-center',
          name: 'Request Center',
          icon: FileText,
          description: 'Submit and track leave, travel, device, and training requests',
          badge: 'NEW',
          status: 'NEW',
          color: 'blue',
          ksaFeatures: ['Leave Requests', 'Travel Requests', 'Device Requests', 'Training Requests']
        },
        {
          id: 'technician-schedule',
          name: 'Technician Schedule',
          icon: Calendar,
          description: 'Technician task management and schedule dashboard',
          badge: 'SCHEDULE',
          status: 'NEW',
          color: 'indigo',
          ksaFeatures: ['Task Management', 'Schedule View', 'Performance Tracking', 'Workload Balance']
        },
        {
          id: 'admin-requests',
          name: 'Admin Review',
          icon: CheckCircle,
          description: 'Review and approve/reject employee requests',
          badge: 'ADMIN',
          status: 'NEW',
          color: 'indigo',
          ksaFeatures: ['Request Approval', 'Bulk Actions', 'Workflow Management', 'Analytics']
        }
      ]
    },
    {
      groupName: "Employee Management",
      groupIcon: Users,
      groupColor: "blue",
      description: "Core employee data and organizational structure",
      modules: [
        {
          id: 'employees',
          name: 'Employee Database',
          icon: Users,
          description: 'Complete employee records with KSA compliance',
          badge: 'CORE',
          status: 'COMPLETED',
          color: 'blue',
          ksaFeatures: ['Iqama Numbers', 'Visa Status', 'GOSI Registration']
        },
        {
          id: 'positions',
          name: 'Job Positions',
          icon: Briefcase,
          description: 'Job roles with GOSI categories and requirements',
          badge: 'CORE',
          status: 'COMPLETED',
          color: 'sky',
          ksaFeatures: ['GOSI Categories', 'Salary Bands', 'Requirements']
        },
        {
          id: 'contracts',
          name: 'Contracts',
          icon: FileText,
          description: 'Labor law compliant contract management',
          badge: 'CORE',
          status: 'COMPLETED',
          color: 'cyan',
          ksaFeatures: ['Labor Law', 'Auto-Renewals', 'Sponsorship']
        }
      ]
    },
    {
      groupName: "Organization Structure",
      groupIcon: Network,
      groupColor: "purple",
      description: "Visual organizational hierarchy and team management",
      modules: [
        {
          id: 'org-chart',
          name: 'Organization Chart',
          icon: Network,
          description: 'Interactive hierarchical visualization with drag-and-drop',
          badge: 'STEP 6',
          status: 'NEW',
          color: 'purple',
          ksaFeatures: ['Interactive Hierarchy', 'Expand/Collapse Teams', 'Employee Profiles', 'Export Charts']
        },
        {
          id: 'team-builder',
          name: 'Team Builder',
          icon: Shuffle,
          description: 'Drag-and-drop team reassignment and restructuring',
          badge: 'STEP 6',
          status: 'NEW',
          color: 'indigo',
          ksaFeatures: ['Drag-Drop Assignment', 'Supervisor Management', 'Real-time Updates', 'Approval Workflow']
        },
        {
          id: 'org-settings',
          name: 'Organization Settings',
          icon: Settings,
          description: 'Configure hierarchy levels and approval paths',
          badge: 'STEP 6',
          status: 'NEW',
          color: 'violet',
          ksaFeatures: ['Hierarchy Config', 'Approval Paths', 'Department Rules', 'Permission Management']
        }
      ]
    },
    {
      groupName: "Onboarding Workflow",
      groupIcon: UserPlus2,
      groupColor: "emerald",
      description: "Smart onboarding system to streamline new hires",
      modules: [
        {
          id: 'onboarding-dashboard',
          name: 'Onboarding Dashboard',
          icon: BarChart4,
          description: 'Progress tracking and analytics for all onboarding employees',
          badge: 'STEP 6',
          status: 'NEW',
          color: 'emerald',
          ksaFeatures: ['Progress Analytics', 'Department Stats', 'Overdue Alerts', 'Completion Trends']
        },
        {
          id: 'new-hire-form',
          name: 'New Hire Registration',
          icon: UserPlus,
          description: 'Employee registration with automatic onboarding trigger',
          badge: 'STEP 6',
          status: 'NEW',
          color: 'green',
          ksaFeatures: ['Employee Setup', 'Department Assignment', 'Supervisor Selection', 'Template Selection']
        },
        {
          id: 'onboarding-tracker',
          name: 'Onboarding Tracker',
          icon: Navigation,
          description: 'Track progress and send automated reminders',
          badge: 'STEP 6',
          status: 'NEW',
          color: 'teal',
          ksaFeatures: ['Progress Tracking', 'Automated Reminders', 'Task Management', 'Status Updates']
        }
      ]
    },
    {
      groupName: "Recruitment & Onboarding",
      groupIcon: UserPlus,
      groupColor: "pink",
      description: "Complete recruitment workflow from application to onboarding",
      modules: [
        {
          id: 'recruitment',
          name: 'Recruitment System',
          icon: Search,
          description: 'Full recruitment workflow with candidate management',
          badge: 'NEW',
          status: 'NEW',
          color: 'pink',
          ksaFeatures: ['Candidate Management', 'Interview Scheduling', 'Offer Generation', 'Onboarding Checklists']
        }
      ]
    },
    {
      groupName: "Training & Certification",
      groupIcon: Award,
      groupColor: "amber",
      description: "Comprehensive training management and certification tracking",
      modules: [
        {
          id: 'training',
          name: 'Training & Certification Tracker',
          icon: Award,
          description: 'Complete training management with certification tracking',
          badge: 'NEW',
          status: 'NEW',
          color: 'amber',
          ksaFeatures: ['Session Management', 'Certification Tracking', 'Trainer Assignment', 'Compliance Monitoring']
        }
      ]
    },
    {
      groupName: "Time & Attendance",
      groupIcon: ClipboardCheck,
      groupColor: "green",
      description: "Attendance tracking and leave management",
      modules: [
        {
          id: 'attendance',
          name: 'Smart Attendance Engine',
          icon: TimerIcon,
          description: 'AI-powered attendance automation with biometric integration',
          badge: 'SMART',
          status: 'NEW',
          color: 'green',
          ksaFeatures: ['Auto Penalties', 'Smart Rules', 'Biometric Ready', 'Real-time Alerts']
        },
        {
          id: 'leave',
          name: 'Leave Management',
          icon: CalendarDays,
          description: 'Leave requests with Saudi holidays',
          badge: 'TIME',
          status: 'COMPLETED',
          color: 'lime',
          ksaFeatures: ['Hajj/Umrah', 'National Holidays', 'Balance Tracking']
        }
      ]
    },
    {
      groupName: "Payroll & Benefits",
      groupIcon: CreditCard,
      groupColor: "indigo",
      description: "Compensation, benefits, and financial management",
      modules: [
        {
          id: 'payroll',
          name: 'Payroll & GOSI',
          icon: DollarSign,
          description: 'Complete payroll with GOSI calculations',
          badge: 'FINANCE',
          status: 'COMPLETED',
          color: 'indigo',
          ksaFeatures: ['GOSI Auto-Calc', 'WPS Integration', 'Tax Compliance']
        },
        {
          id: 'payroll-management',
          name: 'Payroll Engine & Automation',
          icon: Calculator,
          description: 'Automated payroll processing with AI-powered rules',
          badge: 'ENGINE',
          status: 'NEW',
          color: 'blue',
          ksaFeatures: ['Auto Processing', 'PDF Generation', 'Attendance Sync', 'Smart Notifications']
        },
        {
          id: 'payroll-dashboard',
          name: 'Payroll Dashboard',
          icon: BarChart3,
          description: 'Comprehensive payroll overview and processing management',
          badge: 'NEW',
          status: 'NEW',
          color: 'emerald',
          ksaFeatures: ['Period Management', 'Bulk Processing', 'Department Analytics', 'Status Tracking']
        },
        {
          id: 'payroll-processor',
          name: 'Payroll Processor',
          icon: Calculator,
          description: 'Individual payroll processing with attendance integration',
          badge: 'NEW',
          status: 'NEW',
          color: 'teal',
          ksaFeatures: ['Attendance Integration', 'Salary Calculations', 'Adjustments', 'Validation']
        },
        {
          id: 'payslip-viewer',
          name: 'Salary Slip Viewer',
          icon: FileText,
          description: 'Generate, view, and manage employee payslips',
          badge: 'NEW',
          status: 'NEW',
          color: 'cyan',
          ksaFeatures: ['Payslip Generation', 'PDF Export', 'Email Distribution', 'Archive Management']
        },
        {
          id: 'benefits',
          name: 'Benefits & Insurance',
          icon: ShieldCheck,
          description: 'Employee benefits and insurance management',
          badge: 'FINANCE',
          status: 'COMPLETED',
          color: 'purple',
          ksaFeatures: ['Medical Insurance', 'GOSI Benefits', 'Allowances']
        },
        {
          id: 'eos-calculator',
          name: 'End-of-Service Calculator',
          icon: Calculator,
          description: 'Progressive EOS calculation per Saudi law',
          badge: 'FINANCE',
          status: 'ACTIVE',
          color: 'fuchsia',
          ksaFeatures: ['Progressive Rates', 'Leave Encashment', 'Final Settlement']
        },
        {
          id: 'expense-claims',
          name: 'Expense Claims',
          icon: FileText,
          description: 'Employee expense reimbursement management',
          badge: 'FINANCE',
          status: 'NEW',
          color: 'rose',
          ksaFeatures: ['Cost Center Tracking', 'Receipt Upload', 'Approval Workflow']
        },
        {
          id: 'salary-management',
          name: 'Salary Management System',
          icon: Calculator,
          description: 'Comprehensive payroll processing with calendar, generation, and analytics',
          badge: 'ENHANCED',
          status: 'NEW',
          color: 'violet',
          ksaFeatures: ['Automated Payroll', 'PDF Payslips', 'Ledger Integration', 'Schedule Management', 'Real-time Analytics']
        }
      ]
    },
    {
      groupName: "Performance Management",
      groupIcon: TrendingUp,
      groupColor: "purple",
      description: "Employee performance tracking and goal management",
      modules: [
        {
          id: 'performance-reviews',
          name: 'Performance Reviews',
          icon: ClipboardCheck,
          description: 'Comprehensive performance review system with goals, KPIs, and analytics',
          badge: 'NEW',
          status: 'NEW',
          color: 'blue',
          ksaFeatures: ['Performance Reviews', 'Goal Setting', 'KPI Management', 'Employee Profiles', 'Review History', 'Analytics Dashboard']
        },
        {
          id: 'performance-dashboard',
          name: 'Performance Dashboard',
          icon: BarChart3,
          description: 'Analytics and insights for employee performance',
          badge: 'NEW',
          status: 'NEW',
          color: 'purple',
          ksaFeatures: ['Performance Analytics', 'Department Comparisons', 'Trend Analysis', 'Export Reports']
        },
        {
          id: 'employee-evaluation',
          name: 'Employee Evaluation',
          icon: Star,
          description: 'Comprehensive performance evaluation system',
          badge: 'NEW',
          status: 'NEW',
          color: 'violet',
          ksaFeatures: ['Performance Metrics', 'Grade Calculation', 'Bonus Recommendations', 'Feedback System']
        },
        {
          id: 'goal-tracker',
          name: 'Goal Tracker',
          icon: Target,
          description: 'Employee goal setting and progress monitoring',
          badge: 'NEW',
          status: 'NEW',
          color: 'indigo',
          ksaFeatures: ['Goal Setting', 'Progress Tracking', 'Milestone Management', 'Achievement Analytics']
        },
        {
          id: 'performance-bonus',
          name: 'Performance Bonus',
          icon: Award,
          description: 'Process performance bonuses for payroll integration',
          badge: 'NEW',
          status: 'NEW',
          color: 'emerald',
          ksaFeatures: ['Bonus Calculation', 'Payroll Integration', 'Performance Scoring', 'Bulk Processing']
        },

      ]
    },
    {
      groupName: "KSA Compliance",
      groupIcon: Flag,
      groupColor: "teal",
      description: "Saudi-specific compliance and regulatory features",
      modules: [
        {
          id: 'wps-center',
          name: 'WPS Center',
          icon: FileSpreadsheet,
          description: 'Wage Protection System integration',
          badge: 'KSA',
          status: 'ACTIVE',
          color: 'teal',
          ksaFeatures: ['SAMA Integration', 'Bank Files', 'Payment Validation']
        },
        {
          id: 'compliance',
          name: 'Compliance Tracking',
          icon: AlertTriangle,
          description: 'Automated compliance monitoring',
          badge: 'KSA',
          status: 'COMPLETED',
          color: 'amber',
          ksaFeatures: ['Visa Renewals', 'Contract Alerts', 'Document Expiry']
        }
      ]
    },
    {
      groupName: "Analytics & Reports",
      groupIcon: TrendingUp,
      groupColor: "orange",
      description: "Performance analytics and business intelligence",
      modules: [
        {
          id: 'analytics',
          name: 'HR Analytics',
          icon: FileBarChart,
          description: 'Comprehensive HR analytics and insights',
          badge: 'ANALYTICS',
          status: 'COMPLETED',
          color: 'orange',
          ksaFeatures: ['Performance Metrics', 'Compliance Reports', 'Saudization']
        }
      ]
    }
  ];

  // Flatten modules for backward compatibility
  const tabs = moduleGroups.flatMap(group => group.modules);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <EmployeeDashboard />;
      case 'ess':
        return <ESSPortal userRole="Employee" />;
      case 'mss':
        return <ESSPortal userRole="Manager" />;
      case 'employees':
        return <EmployeeDashboard />; // Using EmployeeDashboard as EmployeeManagement component
      case 'positions':
        return <JobPositions />;
      case 'contracts':
        return <ContractManagement />;
      
      // Organization Structure Components (Step 6)
      case 'org-chart':
        return <OrgChart />;
      case 'team-builder':
        return <TeamBuilder />;
      case 'org-settings':
        return <OrgSettings />;
      
      // Onboarding Workflow Components (Step 6)
      case 'onboarding-dashboard':
        return <OnboardingDashboard />;
      case 'new-hire-form':
        return <NewHireForm />;
      case 'onboarding-tracker':
        return <OnboardingTracker />;
      
      case 'recruitment':
        return <RecruitmentPage />;
      case 'training':
        return <TrainingPage />;
      case 'attendance':
        return <AttendanceManagementPage userRole="HR" />;
      case 'leave':
        return <AttendanceDashboard />;
      case 'payroll':
      case 'wps-center':
      case 'eos-calculator':
        return <KSAPayrollManagement />;
      case 'payroll-management':
        return <PayrollManagement />;
      case 'payroll-dashboard':
        return <PayrollDashboard />;
      case 'payroll-processor':
        return <PayrollProcessor />;
      case 'payslip-viewer':
        return <SalarySlipViewer />;
      case 'benefits':
        return <BenefitsManagement />;
      case 'expense-claims':
        return <ExpenseClaimsManagement />;
      case 'salary-management':
        return <SalaryManagementPage />;
      case 'performance-reviews':
        return <PerformanceManagementPage />;
      case 'performance-dashboard':
        return <PerformanceDashboard />;
      case 'employee-evaluation':
        return <EmployeeEvaluationForm />;
      case 'goal-tracker':
        return <GoalTracker />;
      case 'performance-bonus':
        return <PerformanceBonusProcessor />;

      case 'request-center':
        return <HRRequestDashboard employeeId="EMP-001" isAdmin={false} />;
      case 'admin-requests':
        return <AdminRequestReview adminId="MGR-001" />;
      case 'technician-schedule':
        return <TechnicianScheduleDashboard 
          technicianId="tech-001" 
          technicianName="Dr. Sarah Ahmed" 
          isAdmin={false} 
        />;
      case 'compliance':
        return <KSAPayrollManagement />; // Will show compliance tab
      case 'analytics':
        return <HRAnalytics />;
      default:
        return <EmployeeDashboard />;
    }
  };

  const getBadgeColor = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-800',
      sky: 'bg-sky-100 text-sky-800',
      cyan: 'bg-cyan-100 text-cyan-800',
      green: 'bg-green-100 text-green-800',
      lime: 'bg-lime-100 text-lime-800',
      purple: 'bg-purple-100 text-purple-800',
      violet: 'bg-violet-100 text-violet-800',
      fuchsia: 'bg-fuchsia-100 text-fuchsia-800',
      indigo: 'bg-indigo-100 text-indigo-800',
      orange: 'bg-orange-100 text-orange-800',
      amber: 'bg-amber-100 text-amber-800',
      teal: 'bg-teal-100 text-teal-800',
      emerald: 'bg-emerald-100 text-emerald-800',
      slate: 'bg-slate-100 text-slate-800',
      rose: 'bg-rose-100 text-rose-800',
      pink: 'bg-pink-100 text-pink-800',
      gray: 'bg-gray-100 text-gray-800'
    };
    return colors[color as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'ACTIVE':
        return <Zap className="w-4 h-4 text-teal-600" />;
      case 'NEW':
        return <Zap className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'ACTIVE':
        return 'bg-teal-100 text-teal-800';
      case 'NEW':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Count modules by status
  const completedModules = tabs.filter(tab => tab.status === 'COMPLETED').length;
  const activeModules = tabs.filter(tab => tab.status === 'ACTIVE').length;
  const newModules = tabs.filter(tab => tab.status === 'NEW').length;
  const totalModules = tabs.length;
  const totalGroups = moduleGroups.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Human Resources
                    {activeTab && (
                      <span className="text-lg font-normal text-gray-500 ml-2">
                        → {tabs.find(tab => tab.id === activeTab)?.name}
                      </span>
                    )}
                  </h1>
                  <p className="text-sm text-gray-600">KSA-Native HR Management System</p>
                </div>
              </div>
              
              {/* Quick Module Statistics */}
              <div className="flex items-center space-x-4 bg-gray-50 rounded-lg p-3">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{completedModules}</div>
                  <div className="text-xs text-gray-500">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{activeModules}</div>
                  <div className="text-xs text-gray-500">Active</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{newModules}</div>
                  <div className="text-xs text-gray-500">New</div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                🇸🇦 KSA COMPLIANT
              </span>
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                {completedModules + activeModules}/{totalModules} MODULES
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Module Access - Organized by Groups */}
        <div className="mb-6 space-y-4">
          {moduleGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="bg-white rounded-lg border border-gray-200 shadow-sm">
              {/* Group Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div className="flex items-center space-x-2">
                  <group.groupIcon className="w-4 h-4 text-blue-600" />
                  <h3 className="font-medium text-gray-900">{group.groupName}</h3>
                  <span className="text-sm text-gray-500">({group.modules.length})</span>
                </div>
                <span className="text-xs text-gray-500">{group.description}</span>
              </div>
              
              {/* Group Modules - Horizontal Layout */}
              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  {group.modules.map((module) => (
                    <button
                      key={module.id}
                      onClick={() => setActiveTab(module.id)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 ${
                        activeTab === module.id
                          ? 'border-blue-300 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      <module.icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{module.name}</span>
                      <span className={`px-1.5 py-0.5 text-xs rounded-full ${getBadgeColor(module.color)}`}>
                        {module.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>



        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm border">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default HumanResourcesPage; 