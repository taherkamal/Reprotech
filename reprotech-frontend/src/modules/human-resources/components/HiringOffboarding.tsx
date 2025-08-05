import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  UserMinus,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Briefcase,
  Key,
  CreditCard,
  Shield,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Building,
  Users,
  Download,
  Upload,
  Eye,
  Edit,
  Trash2,
  Plus,
  ArrowRight,
  MessageSquare,
  Star,
  XCircle,
  Award,
  Target,
  TrendingUp,
  DollarSign
} from 'lucide-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
  category: 'Documentation' | 'Equipment' | 'Access' | 'Training' | 'Admin';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  completedDate?: string;
  notes?: string;
  attachments: string[];
}

interface OffboardingStep {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
  category: 'Documentation' | 'Equipment' | 'Access' | 'Handover' | 'Admin' | 'Finance';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  completedDate?: string;
  notes?: string;
  attachments: string[];
}

interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  email: string;
  phone?: string;
  startDate: string;
  endDate?: string;
  manager: string;
  status: 'Active' | 'Onboarding' | 'Offboarding' | 'Inactive';
  avatar?: string;
}

interface OnboardingProcess {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  startDate: string;
  manager: string;
  buddyId?: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  completionPercentage: number;
  steps: OnboardingStep[];
  createdAt: string;
  completedAt?: string;
}

interface OffboardingProcess {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  lastWorkingDay: string;
  reason: 'Resignation' | 'Termination' | 'Retirement' | 'Contract End' | 'Other';
  manager: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  completionPercentage: number;
  steps: OffboardingStep[];
  exitInterview?: ExitInterview;
  finalPayroll?: FinalPayroll;
  createdAt: string;
  completedAt?: string;
}

interface ExitInterview {
  id: string;
  employeeId: string;
  interviewerId: string;
  scheduledDate: string;
  completedDate?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  overallSatisfaction: number;
  wouldRecommend: boolean;
  feedback: {
    positives: string[];
    improvements: string[];
    additionalComments: string;
  };
  ratings: {
    workEnvironment: number;
    management: number;
    compensation: number;
    careerDevelopment: number;
    workLifeBalance: number;
  };
}

interface FinalPayroll {
  id: string;
  employeeId: string;
  lastWorkingDay: string;
  finalSalary: number;
  accruedLeave: number;
  severancePay: number;
  benefits: number;
  deductions: number;
  netAmount: number;
  status: 'Calculated' | 'Approved' | 'Paid';
  approvedBy?: string;
  paidDate?: string;
  notes?: string;
}

interface HiringOffboardingProps {
  onProcessComplete?: (processId: string, type: 'onboarding' | 'offboarding') => void;
}

const HiringOffboarding: React.FC<HiringOffboardingProps> = ({
  onProcessComplete
}) => {
  const [activeTab, setActiveTab] = useState<'onboarding' | 'offboarding' | 'analytics'>('onboarding');
  const [onboardingProcesses, setOnboardingProcesses] = useState<OnboardingProcess[]>([]);
  const [offboardingProcesses, setOffboardingProcesses] = useState<OffboardingProcess[]>([]);
  const [selectedProcess, setSelectedProcess] = useState<OnboardingProcess | OffboardingProcess | null>(null);
  const [showNewProcessModal, setShowNewProcessModal] = useState(false);
  const [showExitInterviewModal, setShowExitInterviewModal] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    loadProcessData();
    loadEmployees();
  }, []);

  const loadProcessData = async () => {
    // Mock onboarding processes
    const mockOnboardingProcesses: OnboardingProcess[] = [
      {
        id: 'ONB-001',
        employeeId: 'EMP-101',
        employeeName: 'Ahmed Al-Mansouri',
        position: 'Senior Veterinarian',
        department: 'Veterinary Services',
        startDate: '2024-01-15',
        manager: 'Dr. Sarah Johnson',
        buddyId: 'EMP-003',
        status: 'In Progress',
        completionPercentage: 65,
        createdAt: '2024-01-01T10:00:00Z',
        steps: [
          {
            id: 'STEP-001',
            title: 'Complete Employment Contract',
            description: 'Sign and submit employment contract and related documents',
            assignedTo: 'HR Department',
            dueDate: '2024-01-10',
            status: 'Completed',
            category: 'Documentation',
            priority: 'Critical',
            completedDate: '2024-01-08',
            attachments: ['contract_signed.pdf']
          },
          {
            id: 'STEP-002',
            title: 'IT Equipment Setup',
            description: 'Provide laptop, phone, and access credentials',
            assignedTo: 'IT Department',
            dueDate: '2024-01-12',
            status: 'Completed',
            category: 'Equipment',
            priority: 'High',
            completedDate: '2024-01-11',
            attachments: ['equipment_checklist.pdf']
          },
          {
            id: 'STEP-003',
            title: 'System Access Provisioning',
            description: 'Set up access to veterinary management systems',
            assignedTo: 'IT Department',
            dueDate: '2024-01-15',
            status: 'In Progress',
            category: 'Access',
            priority: 'High',
            attachments: []
          },
          {
            id: 'STEP-004',
            title: 'Veterinary Protocols Training',
            description: 'Complete training on clinic protocols and procedures',
            assignedTo: 'Dr. Sarah Johnson',
            dueDate: '2024-01-20',
            status: 'Pending',
            category: 'Training',
            priority: 'Medium',
            attachments: []
          }
        ]
      }
    ];

    // Mock offboarding processes
    const mockOffboardingProcesses: OffboardingProcess[] = [
      {
        id: 'OFF-001',
        employeeId: 'EMP-205',
        employeeName: 'Maria Rodriguez',
        position: 'Lab Technician',
        department: 'Laboratory',
        lastWorkingDay: '2024-02-15',
        reason: 'Resignation',
        manager: 'Dr. Lisa Chen',
        status: 'In Progress',
        completionPercentage: 40,
        createdAt: '2024-01-20T14:30:00Z',
        steps: [
          {
            id: 'OFF-STEP-001',
            title: 'Exit Interview',
            description: 'Conduct exit interview to gather feedback',
            assignedTo: 'HR Department',
            dueDate: '2024-02-10',
            status: 'Completed',
            category: 'Admin',
            priority: 'Medium',
            completedDate: '2024-02-08',
            attachments: ['exit_interview_notes.pdf']
          },
          {
            id: 'OFF-STEP-002',
            title: 'Equipment Return',
            description: 'Return laptop, ID card, and laboratory equipment',
            assignedTo: 'IT Department',
            dueDate: '2024-02-15',
            status: 'In Progress',
            category: 'Equipment',
            priority: 'High',
            attachments: []
          },
          {
            id: 'OFF-STEP-003',
            title: 'Knowledge Transfer',
            description: 'Document current projects and hand over to replacement',
            assignedTo: 'Dr. Lisa Chen',
            dueDate: '2024-02-12',
            status: 'Pending',
            category: 'Handover',
            priority: 'Critical',
            attachments: []
          },
          {
            id: 'OFF-STEP-004',
            title: 'Final Payroll Calculation',
            description: 'Calculate final salary including benefits and deductions',
            assignedTo: 'Finance Department',
            dueDate: '2024-02-20',
            status: 'Pending',
            category: 'Finance',
            priority: 'High',
            attachments: []
          }
        ],
        finalPayroll: {
          id: 'FP-001',
          employeeId: 'EMP-205',
          lastWorkingDay: '2024-02-15',
          finalSalary: 15000,
          accruedLeave: 2500,
          severancePay: 0,
          benefits: 800,
          deductions: 1200,
          netAmount: 17100,
          status: 'Calculated',
          notes: 'Includes 10 days accrued vacation'
        }
      }
    ];

    setOnboardingProcesses(mockOnboardingProcesses);
    setOffboardingProcesses(mockOffboardingProcesses);
  };

  const loadEmployees = async () => {
    // Mock employee data
    const mockEmployees: Employee[] = [
      {
        id: 'EMP-101',
        name: 'Ahmed Al-Mansouri',
        position: 'Senior Veterinarian',
        department: 'Veterinary Services',
        email: 'ahmed.almansouri@reprotech.com',
        phone: '+966-11-123-4567',
        startDate: '2024-01-15',
        manager: 'Dr. Sarah Johnson',
        status: 'Onboarding'
      },
      {
        id: 'EMP-205',
        name: 'Maria Rodriguez',
        position: 'Lab Technician',
        department: 'Laboratory',
        email: 'maria.rodriguez@reprotech.com',
        startDate: '2022-03-01',
        endDate: '2024-02-15',
        manager: 'Dr. Lisa Chen',
        status: 'Offboarding'
      }
    ];

    setEmployees(mockEmployees);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Overdue': return 'bg-red-100 text-red-800';
      case 'Not Started': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Documentation': return <FileText className="w-4 h-4" />;
      case 'Equipment': return <Briefcase className="w-4 h-4" />;
      case 'Access': return <Key className="w-4 h-4" />;
      case 'Training': return <Award className="w-4 h-4" />;
      case 'Admin': return <Shield className="w-4 h-4" />;
      case 'Handover': return <ArrowRight className="w-4 h-4" />;
      case 'Finance': return <DollarSign className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const updateStepStatus = async (processId: string, stepId: string, newStatus: string) => {
    if (activeTab === 'onboarding') {
      setOnboardingProcesses(prev => prev.map(process => {
        if (process.id === processId) {
          const updatedSteps = process.steps.map(step => {
            if (step.id === stepId) {
              return {
                ...step,
                status: newStatus as any,
                completedDate: newStatus === 'Completed' ? new Date().toISOString().split('T')[0] : undefined
              };
            }
            return step;
          });
          
          const completedSteps = updatedSteps.filter(step => step.status === 'Completed').length;
          const completionPercentage = Math.round((completedSteps / updatedSteps.length) * 100);
          
          return {
            ...process,
            steps: updatedSteps,
            completionPercentage,
            status: completionPercentage === 100 ? 'Completed' : 'In Progress'
          };
        }
        return process;
      }));
    } else {
      setOffboardingProcesses(prev => prev.map(process => {
        if (process.id === processId) {
          const updatedSteps = process.steps.map(step => {
            if (step.id === stepId) {
              return {
                ...step,
                status: newStatus as any,
                completedDate: newStatus === 'Completed' ? new Date().toISOString().split('T')[0] : undefined
              };
            }
            return step;
          });
          
          const completedSteps = updatedSteps.filter(step => step.status === 'Completed').length;
          const completionPercentage = Math.round((completedSteps / updatedSteps.length) * 100);
          
          return {
            ...process,
            steps: updatedSteps,
            completionPercentage,
            status: completionPercentage === 100 ? 'Completed' : 'In Progress'
          };
        }
        return process;
      }));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const renderProcessCard = (process: OnboardingProcess | OffboardingProcess, type: 'onboarding' | 'offboarding') => {
    const isOnboarding = type === 'onboarding';
    
    return (
      <div
        key={process.id}
        className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        onClick={() => setSelectedProcess(process)}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${isOnboarding ? 'bg-green-100' : 'bg-red-100'}`}>
                {isOnboarding ? (
                  <UserPlus className={`w-5 h-5 ${isOnboarding ? 'text-green-600' : 'text-red-600'}`} />
                ) : (
                  <UserMinus className={`w-5 h-5 ${isOnboarding ? 'text-green-600' : 'text-red-600'}`} />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{process.employeeName}</h3>
                <p className="text-sm text-gray-600">{process.position} • {process.department}</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(process.status)}`}>
              {process.status}
            </span>
          </div>
          
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{process.completionPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  process.completionPercentage === 100 ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{ width: `${process.completionPercentage}%` }}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">
                {isOnboarding ? 'Start Date:' : 'Last Working Day:'}
              </span>
              <div className="font-medium">
                {isOnboarding ? (process as OnboardingProcess).startDate : (process as OffboardingProcess).lastWorkingDay}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Manager:</span>
              <div className="font-medium">{process.manager}</div>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{process.steps.length} steps</span>
            </div>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View Details →
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderProcessDetails = (process: OnboardingProcess | OffboardingProcess) => {
    const isOnboarding = 'startDate' in process;
    
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-lg ${isOnboarding ? 'bg-green-100' : 'bg-red-100'}`}>
                {isOnboarding ? (
                  <UserPlus className="w-6 h-6 text-green-600" />
                ) : (
                  <UserMinus className="w-6 h-6 text-red-600" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{process.employeeName}</h2>
                <p className="text-gray-600">{process.position} • {process.department}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedProcess(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Progress</div>
              <div className="text-2xl font-bold text-gray-900">{process.completionPercentage}%</div>
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      process.completionPercentage === 100 ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${process.completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">
                {isOnboarding ? 'Start Date' : 'Last Working Day'}
              </div>
              <div className="text-lg font-semibold text-gray-900">
                {isOnboarding ? (process as OnboardingProcess).startDate : (process as OffboardingProcess).lastWorkingDay}
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Manager</div>
              <div className="text-lg font-semibold text-gray-900">{process.manager}</div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Process Steps</h3>
            <div className="text-sm text-gray-600">
              {process.steps.filter(step => step.status === 'Completed').length} of {process.steps.length} completed
            </div>
          </div>
          
          <div className="space-y-4">
            {process.steps.map((step, index) => (
              <div
                key={step.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="flex-shrink-0 mt-1">
                      {getCategoryIcon(step.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900">{step.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(step.priority)}`}>
                          {step.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{step.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Assigned to: {step.assignedTo}</span>
                        <span>Due: {step.dueDate}</span>
                        {step.completedDate && <span>Completed: {step.completedDate}</span>}
                      </div>
                      {step.attachments.length > 0 && (
                        <div className="mt-2 flex items-center space-x-2">
                          <FileText className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">
                            {step.attachments.length} attachment(s)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(step.status)}`}>
                      {step.status}
                    </span>
                    <select
                      value={step.status}
                      onChange={(e) => updateStepStatus(process.id, step.id, e.target.value)}
                      className="text-xs border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Final Payroll Section for Offboarding */}
        {!isOnboarding && (process as OffboardingProcess).finalPayroll && (
          <div className="p-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Final Payroll Calculation</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Final Salary:</span>
                  <div className="font-semibold">{formatCurrency((process as OffboardingProcess).finalPayroll!.finalSalary)}</div>
                </div>
                <div>
                  <span className="text-gray-600">Accrued Leave:</span>
                  <div className="font-semibold">{formatCurrency((process as OffboardingProcess).finalPayroll!.accruedLeave)}</div>
                </div>
                <div>
                  <span className="text-gray-600">Deductions:</span>
                  <div className="font-semibold text-red-600">-{formatCurrency((process as OffboardingProcess).finalPayroll!.deductions)}</div>
                </div>
                <div>
                  <span className="text-gray-600">Net Amount:</span>
                  <div className="font-bold text-green-600">{formatCurrency((process as OffboardingProcess).finalPayroll!.netAmount)}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  (process as OffboardingProcess).finalPayroll!.status === 'Paid' ? 'bg-green-100 text-green-800' :
                  (process as OffboardingProcess).finalPayroll!.status === 'Approved' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {(process as OffboardingProcess).finalPayroll!.status}
                </span>
                {(process as OffboardingProcess).finalPayroll!.notes && (
                  <span className="text-xs text-gray-500">{(process as OffboardingProcess).finalPayroll!.notes}</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAnalytics = () => {
    const totalOnboarding = onboardingProcesses.length;
    const completedOnboarding = onboardingProcesses.filter(p => p.status === 'Completed').length;
    const totalOffboarding = offboardingProcesses.length;
    const completedOffboarding = offboardingProcesses.filter(p => p.status === 'Completed').length;
    
    return (
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Onboarding</p>
                <p className="text-2xl font-bold text-green-600">{totalOnboarding}</p>
              </div>
              <UserPlus className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 text-sm text-gray-500">
              {completedOnboarding} completed
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Offboarding</p>
                <p className="text-2xl font-bold text-red-600">{totalOffboarding}</p>
              </div>
              <UserMinus className="h-8 w-8 text-red-600" />
            </div>
            <div className="mt-2 text-sm text-gray-500">
              {completedOffboarding} completed
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Onboarding Time</p>
                <p className="text-2xl font-bold text-blue-600">5.2</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 text-sm text-gray-500">days</div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Employee Satisfaction</p>
                <p className="text-2xl font-bold text-yellow-600">4.3</p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="mt-2 text-sm text-gray-500">out of 5.0</div>
          </div>
        </div>
        
        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">Ahmed Al-Mansouri completed IT Equipment Setup</p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">Maria Rodriguez - Exit interview scheduled</p>
                <p className="text-xs text-gray-500">1 day ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">Knowledge transfer overdue for departing employee</p>
                <p className="text-xs text-gray-500">3 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <Users className="h-6 w-6 text-blue-600" />
              <span>Hiring & Offboarding Management</span>
            </h1>
            <p className="text-gray-600 mt-1">
              Manage employee onboarding and offboarding processes end-to-end
            </p>
          </div>
          
          <button
            onClick={() => setShowNewProcessModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>New Process</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'onboarding', name: 'Onboarding', icon: UserPlus, count: onboardingProcesses.length },
              { id: 'offboarding', name: 'Offboarding', icon: UserMinus, count: offboardingProcesses.length },
              { id: 'analytics', name: 'Analytics', icon: TrendingUp }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.name}</span>
                {tab.count !== undefined && (
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {selectedProcess ? (
            renderProcessDetails(selectedProcess)
          ) : (
            <>
              {activeTab === 'onboarding' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Onboarding Processes</h2>
                    <div className="text-sm text-gray-600">
                      {onboardingProcesses.length} active processes
                    </div>
                  </div>
                  
                  {onboardingProcesses.length === 0 ? (
                    <div className="text-center py-12">
                      <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Onboarding</h3>
                      <p className="text-gray-600">Start a new onboarding process for new hires.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {onboardingProcesses.map(process => renderProcessCard(process, 'onboarding'))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'offboarding' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Offboarding Processes</h2>
                    <div className="text-sm text-gray-600">
                      {offboardingProcesses.length} active processes
                    </div>
                  </div>
                  
                  {offboardingProcesses.length === 0 ? (
                    <div className="text-center py-12">
                      <UserMinus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Offboarding</h3>
                      <p className="text-gray-600">Start a new offboarding process for departing employees.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {offboardingProcesses.map(process => renderProcessCard(process, 'offboarding'))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'analytics' && renderAnalytics()}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HiringOffboarding; 