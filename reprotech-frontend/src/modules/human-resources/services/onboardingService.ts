import {
  OrgNode,
  OrgStructure,
  TeamAssignment,
  HierarchyConfig,
  ApprovalPath,
  OnboardingTask,
  OnboardingTemplate,
  NewHireRequest,
  OnboardingProgress,
  OnboardingDashboard,
  EmployeeProfile,
  OnboardingFilters,
  OrgSearchFilters,
  ApiResponse,
  PaginatedResponse,
  HierarchyLevel,
  OnboardingStatus,
  OnboardingPhase,
  OnboardingCategory,
  TaskPriority,
  DEFAULT_DEPARTMENTS,
  HIERARCHY_LEVELS,
  ONBOARDING_PHASES
} from '../types/hrOrgTypes';

class OnboardingService {
  private baseUrl = '/api/hr/onboarding';

  // Organizational Structure Management
  async getOrgStructure(): Promise<ApiResponse<OrgStructure>> {
    try {
      // Mock comprehensive organizational structure
      const mockOrgStructure: OrgStructure = {
        rootNode: {
          id: 'org-1',
          employeeId: 'EMP-001',
          name: 'Dr. Ahmed Al-Mansouri',
          title: 'Chief Executive Officer',
          department: 'Executive',
          level: 'CEO',
          email: 'ahmed.mansouri@reprotech.com',
          phone: '+966-11-234-5678',
          photoUrl: '/avatars/ceo.jpg',
          startDate: '2020-01-15',
          status: 'active',
          location: 'Riyadh HQ',
          directReports: 4,
          isExpanded: true,
          children: [
            {
              id: 'org-2',
              employeeId: 'EMP-002',
              name: 'Dr. Fatima Al-Zahra',
              title: 'Chief Technology Officer',
              department: 'Research & Development',
              level: 'Executive',
              supervisorId: 'EMP-001',
              email: 'fatima.alzahra@reprotech.com',
              phone: '+966-11-234-5679',
              photoUrl: '/avatars/cto.jpg',
              startDate: '2020-03-01',
              status: 'active',
              location: 'Riyadh HQ',
              directReports: 12,
              isExpanded: true,
              children: [
                {
                  id: 'org-3',
                  employeeId: 'EMP-003',
                  name: 'Dr. Mohammed Al-Rashid',
                  title: 'Laboratory Director',
                  department: 'Laboratory Operations',
                  level: 'Director',
                  supervisorId: 'EMP-002',
                  email: 'mohammed.rashid@reprotech.com',
                  phone: '+966-11-234-5680',
                  photoUrl: '/avatars/lab-director.jpg',
                  startDate: '2020-05-15',
                  status: 'active',
                  location: 'Riyadh Lab',
                  directReports: 8,
                  isExpanded: false,
                  children: []
                },
                {
                  id: 'org-4',
                  employeeId: 'EMP-004',
                  name: 'Dr. Aisha Al-Qasimi',
                  title: 'Clinical Services Manager',
                  department: 'Clinical Services',
                  level: 'Manager',
                  supervisorId: 'EMP-002',
                  email: 'aisha.qasimi@reprotech.com',
                  phone: '+966-11-234-5681',
                  photoUrl: '/avatars/clinical-manager.jpg',
                  startDate: '2020-07-01',
                  status: 'active',
                  location: 'Jeddah Clinic',
                  directReports: 15,
                  isExpanded: false,
                  children: []
                }
              ]
            },
            {
              id: 'org-5',
              employeeId: 'EMP-005',
              name: 'Sarah Al-Mutairi',
              title: 'Chief Financial Officer',
              department: 'Finance & Accounting',
              level: 'Executive',
              supervisorId: 'EMP-001',
              email: 'sarah.mutairi@reprotech.com',
              phone: '+966-11-234-5682',
              photoUrl: '/avatars/cfo.jpg',
              startDate: '2020-02-10',
              status: 'active',
              location: 'Riyadh HQ',
              directReports: 6,
              isExpanded: false,
              children: []
            },
            {
              id: 'org-6',
              employeeId: 'EMP-006',
              name: 'Omar Al-Fahd',
              title: 'Chief Human Resources Officer',
              department: 'Human Resources',
              level: 'Executive',
              supervisorId: 'EMP-001',
              email: 'omar.fahd@reprotech.com',
              phone: '+966-11-234-5683',
              photoUrl: '/avatars/chro.jpg',
              startDate: '2020-04-20',
              status: 'active',
              location: 'Riyadh HQ',
              directReports: 4,
              isExpanded: false,
              children: []
            }
          ]
        },
        totalEmployees: 156,
        departmentCounts: {
          'Research & Development': 32,
          'Laboratory Operations': 28,
          'Clinical Services': 35,
          'Sales & Marketing': 18,
          'Administration': 12,
          'Quality Assurance': 8,
          'IT & Technology': 15,
          'Human Resources': 8
        },
        levelCounts: {
          'CEO': 1,
          'Executive': 4,
          'Director': 8,
          'Manager': 15,
          'Senior Staff': 28,
          'Staff': 64,
          'Junior Staff': 32,
          'Intern': 4
        },
        lastUpdated: new Date().toISOString()
      };

      return {
        success: true,
        data: mockOrgStructure,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch organizational structure',
        timestamp: new Date().toISOString()
      };
    }
  }

  async updateOrgNode(employeeId: string, updates: Partial<OrgNode>): Promise<ApiResponse<OrgNode>> {
    try {
      // Mock update
      const updatedNode: OrgNode = {
        id: `org-${employeeId}`,
        employeeId,
        name: updates.name || 'Updated Employee',
        title: updates.title || 'Updated Title',
        department: updates.department || 'Updated Department',
        level: updates.level || 'Staff',
        email: updates.email || 'updated@reprotech.com',
        startDate: updates.startDate || new Date().toISOString(),
        status: updates.status || 'active',
        location: updates.location || 'Riyadh',
        directReports: updates.directReports || 0,
        supervisorId: updates.supervisorId
      };

      return {
        success: true,
        data: updatedNode,
        message: 'Employee organizational data updated successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to update organizational node',
        timestamp: new Date().toISOString()
      };
    }
  }

  async createTeamAssignment(assignment: Omit<TeamAssignment, 'status'>): Promise<ApiResponse<TeamAssignment>> {
    try {
      const newAssignment: TeamAssignment = {
        ...assignment,
        status: 'pending'
      };

      return {
        success: true,
        data: newAssignment,
        message: 'Team assignment created and pending approval',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to create team assignment',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getHierarchyConfig(): Promise<ApiResponse<HierarchyConfig[]>> {
    try {
      const mockConfig: HierarchyConfig[] = [
        {
          level: 'CEO',
          order: 1,
          title: 'Chief Executive Officer',
          description: 'Top-level executive responsible for overall company strategy',
          maxDirectReports: 8,
          approvalLimits: { leave: true, payroll: true, hiring: true, performance: true }
        },
        {
          level: 'Executive',
          order: 2,
          title: 'C-Level Executive',
          description: 'Senior executives responsible for major business functions',
          maxDirectReports: 12,
          approvalLimits: { leave: true, payroll: true, hiring: true, performance: true }
        },
        {
          level: 'Director',
          order: 3,
          title: 'Director',
          description: 'Department heads and senior managers',
          maxDirectReports: 15,
          approvalLimits: { leave: true, payroll: false, hiring: true, performance: true }
        },
        {
          level: 'Manager',
          order: 4,
          title: 'Manager',
          description: 'Team managers and supervisors',
          maxDirectReports: 10,
          approvalLimits: { leave: true, payroll: false, hiring: false, performance: true }
        },
        {
          level: 'Senior Staff',
          order: 5,
          title: 'Senior Staff',
          description: 'Experienced team members with specialized expertise',
          maxDirectReports: 5,
          approvalLimits: { leave: false, payroll: false, hiring: false, performance: false }
        },
        {
          level: 'Staff',
          order: 6,
          title: 'Staff',
          description: 'Regular team members',
          maxDirectReports: 2,
          approvalLimits: { leave: false, payroll: false, hiring: false, performance: false }
        },
        {
          level: 'Junior Staff',
          order: 7,
          title: 'Junior Staff',
          description: 'Entry-level employees',
          maxDirectReports: 0,
          approvalLimits: { leave: false, payroll: false, hiring: false, performance: false }
        },
        {
          level: 'Intern',
          order: 8,
          title: 'Intern',
          description: 'Temporary learning positions',
          maxDirectReports: 0,
          approvalLimits: { leave: false, payroll: false, hiring: false, performance: false }
        }
      ];

      return {
        success: true,
        data: mockConfig,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch hierarchy configuration',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Onboarding Task Management
  async getOnboardingTasks(employeeId: string): Promise<ApiResponse<OnboardingTask[]>> {
    try {
      const mockTasks: OnboardingTask[] = [
        {
          id: 'task-1',
          employeeId,
          taskName: 'Complete Employment Contract',
          description: 'Review and sign the employment contract and job description',
          category: 'documentation',
          assignedTo: 'HR-001',
          assignedToRole: 'hr',
          priority: 'critical',
          dueDate: '2025-01-15',
          estimatedDuration: 30,
          status: 'completed',
          dependencies: [],
          completedAt: '2025-01-12T10:30:00Z',
          completedBy: employeeId,
          isRequired: true,
          departmentSpecific: false
        },
        {
          id: 'task-2',
          employeeId,
          taskName: 'IT Equipment Setup',
          description: 'Receive laptop, phone, and access credentials',
          category: 'it_setup',
          assignedTo: 'IT-001',
          assignedToRole: 'it',
          priority: 'high',
          dueDate: '2025-01-16',
          estimatedDuration: 60,
          status: 'in_progress',
          dependencies: ['task-1'],
          isRequired: true,
          departmentSpecific: false
        },
        {
          id: 'task-3',
          employeeId,
          taskName: 'Laboratory Safety Training',
          description: 'Complete mandatory laboratory safety certification',
          category: 'training',
          assignedTo: 'SAFETY-001',
          assignedToRole: 'manager',
          priority: 'high',
          dueDate: '2025-01-20',
          estimatedDuration: 120,
          status: 'not_started',
          dependencies: ['task-2'],
          isRequired: true,
          departmentSpecific: true
        },
        {
          id: 'task-4',
          employeeId,
          taskName: 'Meet Team Members',
          description: 'Schedule introductory meetings with direct team members',
          category: 'introductions',
          assignedTo: 'MGR-001',
          assignedToRole: 'manager',
          priority: 'medium',
          dueDate: '2025-01-18',
          estimatedDuration: 90,
          status: 'not_started',
          dependencies: ['task-2'],
          isRequired: false,
          departmentSpecific: false
        },
        {
          id: 'task-5',
          employeeId,
          taskName: 'Benefits Enrollment',
          description: 'Complete health insurance and retirement plan enrollment',
          category: 'benefits_enrollment',
          assignedTo: 'HR-002',
          assignedToRole: 'hr',
          priority: 'medium',
          dueDate: '2025-01-25',
          estimatedDuration: 45,
          status: 'not_started',
          dependencies: ['task-1'],
          isRequired: true,
          departmentSpecific: false
        }
      ];

      return {
        success: true,
        data: mockTasks,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch onboarding tasks',
        timestamp: new Date().toISOString()
      };
    }
  }

  async updateOnboardingStatus(taskId: string, status: OnboardingStatus, notes?: string): Promise<ApiResponse<OnboardingTask>> {
    try {
      // Mock task update
      const updatedTask: OnboardingTask = {
        id: taskId,
        employeeId: 'EMP-NEW-001',
        taskName: 'Updated Task',
        description: 'Task description',
        category: 'documentation',
        assignedTo: 'HR-001',
        assignedToRole: 'hr',
        priority: 'medium',
        dueDate: new Date().toISOString(),
        estimatedDuration: 30,
        status,
        dependencies: [],
        isRequired: true,
        departmentSpecific: false,
        completedAt: status === 'completed' ? new Date().toISOString() : undefined,
        notes
      };

      return {
        success: true,
        data: updatedTask,
        message: `Task status updated to ${status}`,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to update task status',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getOnboardingTemplates(): Promise<ApiResponse<OnboardingTemplate[]>> {
    try {
      const mockTemplates: OnboardingTemplate[] = [
        {
          id: 'template-lab',
          name: 'Laboratory Staff Onboarding',
          department: 'Laboratory Operations',
          description: 'Comprehensive onboarding for laboratory technicians and researchers',
          tasks: [
            {
              taskName: 'Laboratory Safety Training',
              description: 'Complete mandatory lab safety certification',
              category: 'training',
              assignedToRole: 'manager',
              priority: 'critical',
              estimatedDuration: 120,
              status: 'not_started',
              dependencies: [],
              isRequired: true,
              departmentSpecific: true
            },
            {
              taskName: 'Equipment Training',
              description: 'Learn to operate specialized laboratory equipment',
              category: 'training',
              assignedToRole: 'mentor',
              priority: 'high',
              estimatedDuration: 180,
              status: 'not_started',
              dependencies: [],
              isRequired: true,
              departmentSpecific: true
            }
          ],
          estimatedDuration: 14,
          isActive: true,
          createdBy: 'HR-001',
          createdAt: '2024-12-01T00:00:00Z',
          lastModified: '2024-12-15T00:00:00Z'
        },
        {
          id: 'template-clinical',
          name: 'Clinical Services Onboarding',
          department: 'Clinical Services',
          description: 'Onboarding process for clinical staff and veterinarians',
          tasks: [
            {
              taskName: 'Clinical Protocols Review',
              description: 'Study clinical procedures and protocols',
              category: 'training',
              assignedToRole: 'manager',
              priority: 'high',
              estimatedDuration: 240,
              status: 'not_started',
              dependencies: [],
              isRequired: true,
              departmentSpecific: true
            },
            {
              taskName: 'Patient Management System Training',
              description: 'Learn to use the clinical management software',
              category: 'it_setup',
              assignedToRole: 'it',
              priority: 'high',
              estimatedDuration: 90,
              status: 'not_started',
              dependencies: [],
              isRequired: true,
              departmentSpecific: true
            }
          ],
          estimatedDuration: 21,
          isActive: true,
          createdBy: 'HR-001',
          createdAt: '2024-12-01T00:00:00Z',
          lastModified: '2024-12-10T00:00:00Z'
        },
        {
          id: 'template-general',
          name: 'General Staff Onboarding',
          department: 'All Departments',
          description: 'Standard onboarding for all new employees',
          tasks: [
            {
              taskName: 'Company Orientation',
              description: 'Introduction to company culture, values, and policies',
              category: 'orientation',
              assignedToRole: 'hr',
              priority: 'high',
              estimatedDuration: 120,
              status: 'not_started',
              dependencies: [],
              isRequired: true,
              departmentSpecific: false
            },
            {
              taskName: 'IT Setup',
              description: 'Computer, email, and system access setup',
              category: 'it_setup',
              assignedToRole: 'it',
              priority: 'critical',
              estimatedDuration: 60,
              status: 'not_started',
              dependencies: [],
              isRequired: true,
              departmentSpecific: false
            }
          ],
          estimatedDuration: 7,
          isActive: true,
          createdBy: 'HR-001',
          createdAt: '2024-11-15T00:00:00Z',
          lastModified: '2024-12-01T00:00:00Z'
        }
      ];

      return {
        success: true,
        data: mockTemplates,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch onboarding templates',
        timestamp: new Date().toISOString()
      };
    }
  }

  // New Hire Management
  async createNewHire(hireRequest: Omit<NewHireRequest, 'id' | 'status' | 'createdAt'>): Promise<ApiResponse<NewHireRequest>> {
    try {
      const newHire: NewHireRequest = {
        ...hireRequest,
        id: `hire-${Date.now()}`,
        status: 'pending_approval',
        createdAt: new Date().toISOString()
      };

      return {
        success: true,
        data: newHire,
        message: 'New hire request created successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to create new hire request',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getOnboardingProgress(employeeId?: string): Promise<ApiResponse<OnboardingProgress[]>> {
    try {
      const mockProgress: OnboardingProgress[] = [
        {
          employeeId: 'EMP-NEW-001',
          employeeName: 'Layla Al-Saud',
          position: 'Laboratory Technician',
          department: 'Laboratory Operations',
          startDate: '2025-01-15',
          daysOnboarding: 3,
          totalTasks: 8,
          completedTasks: 3,
          overdueTasks: 0,
          progressPercentage: 37.5,
          currentPhase: 'first_week',
          estimatedCompletionDate: '2025-01-29',
          mentor: {
            id: 'EMP-MENTOR-001',
            name: 'Dr. Khalid Al-Mutawa',
            email: 'khalid.mutawa@reprotech.com'
          },
          checkIns: [
            {
              id: 'checkin-1',
              date: '2025-01-17',
              conductedBy: 'HR-001',
              employeeSatisfaction: 4,
              managerSatisfaction: 5,
              issues: [],
              feedback: 'Great enthusiasm and quick learning',
              actionItems: ['Schedule equipment training', 'Assign lab buddy'],
              nextCheckIn: '2025-01-24'
            }
          ]
        },
        {
          employeeId: 'EMP-NEW-002',
          employeeName: 'Ahmed Al-Dosari',
          position: 'Clinical Veterinarian',
          department: 'Clinical Services',
          startDate: '2025-01-10',
          daysOnboarding: 8,
          totalTasks: 12,
          completedTasks: 9,
          overdueTasks: 1,
          progressPercentage: 75,
          currentPhase: 'first_month',
          estimatedCompletionDate: '2025-01-31',
          mentor: {
            id: 'EMP-MENTOR-002',
            name: 'Dr. Fatima Al-Hajri',
            email: 'fatima.hajri@reprotech.com'
          },
          checkIns: [
            {
              id: 'checkin-2',
              date: '2025-01-15',
              conductedBy: 'MGR-002',
              employeeSatisfaction: 4,
              managerSatisfaction: 4,
              issues: ['Need more training on software'],
              feedback: 'Good technical skills, needs system training',
              actionItems: ['Schedule software training', 'Provide user manual'],
              nextCheckIn: '2025-01-22'
            }
          ]
        },
        {
          employeeId: 'EMP-NEW-003',
          employeeName: 'Norah Al-Rashid',
          position: 'Research Assistant',
          department: 'Research & Development',
          startDate: '2025-01-08',
          daysOnboarding: 10,
          totalTasks: 10,
          completedTasks: 8,
          overdueTasks: 0,
          progressPercentage: 80,
          currentPhase: 'first_month',
          estimatedCompletionDate: '2025-01-25',
          checkIns: []
        }
      ];

      const filteredProgress = employeeId 
        ? mockProgress.filter(p => p.employeeId === employeeId)
        : mockProgress;

      return {
        success: true,
        data: filteredProgress,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch onboarding progress',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getOnboardingDashboard(): Promise<ApiResponse<OnboardingDashboard>> {
    try {
      const mockDashboard: OnboardingDashboard = {
        activePeriod: 'January 2025',
        summary: {
          activeOnboarding: 3,
          completedThisMonth: 2,
          overdueItems: 1,
          averageCompletionDays: 18.5,
          satisfactionScore: 4.2
        },
        departmentStats: [
          {
            department: 'Laboratory Operations',
            activeEmployees: 1,
            completionRate: 85,
            averageDays: 16,
            satisfactionScore: 4.5,
            overdueItems: 0
          },
          {
            department: 'Clinical Services',
            activeEmployees: 1,
            completionRate: 75,
            averageDays: 21,
            satisfactionScore: 4.0,
            overdueItems: 1
          },
          {
            department: 'Research & Development',
            activeEmployees: 1,
            completionRate: 80,
            averageDays: 17,
            satisfactionScore: 4.2,
            overdueItems: 0
          }
        ],
        upcomingDeadlines: [
          {
            employeeName: 'Layla Al-Saud',
            taskName: 'Laboratory Safety Training',
            dueDate: '2025-01-20',
            priority: 'high',
            daysUntilDue: 2
          },
          {
            employeeName: 'Ahmed Al-Dosari',
            taskName: 'Clinical Systems Training',
            dueDate: '2025-01-22',
            priority: 'medium',
            daysUntilDue: 4
          }
        ],
        recentCompletions: [
          {
            employeeName: 'Norah Al-Rashid',
            taskName: 'Research Protocols Review',
            completedDate: '2025-01-17',
            completionTime: 2,
            isOnTime: true
          },
          {
            employeeName: 'Ahmed Al-Dosari',
            taskName: 'Equipment Orientation',
            completedDate: '2025-01-16',
            completionTime: 3,
            isOnTime: true
          }
        ],
        trends: [
          {
            month: 'Nov 2024',
            newHires: 4,
            completionRate: 88,
            averageDays: 19,
            satisfactionScore: 4.1
          },
          {
            month: 'Dec 2024',
            newHires: 2,
            completionRate: 92,
            averageDays: 17,
            satisfactionScore: 4.3
          },
          {
            month: 'Jan 2025',
            newHires: 3,
            completionRate: 80,
            averageDays: 18.5,
            satisfactionScore: 4.2
          }
        ],
        alerts: [
          {
            id: 'alert-1',
            type: 'deadline_approaching',
            severity: 'medium',
            message: 'Layla Al-Saud has 2 tasks due within 2 days',
            employeeId: 'EMP-NEW-001',
            employeeName: 'Layla Al-Saud',
            createdAt: '2025-01-18T08:00:00Z',
            isRead: false,
            actionRequired: true
          },
          {
            id: 'alert-2',
            type: 'overdue',
            severity: 'high',
            message: 'Ahmed Al-Dosari has 1 overdue task requiring attention',
            employeeId: 'EMP-NEW-002',
            employeeName: 'Ahmed Al-Dosari',
            taskId: 'task-overdue-1',
            createdAt: '2025-01-18T09:15:00Z',
            isRead: false,
            actionRequired: true
          }
        ]
      };

      return {
        success: true,
        data: mockDashboard,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch onboarding dashboard',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Employee Profile Management
  async getEmployeeProfile(employeeId: string): Promise<ApiResponse<EmployeeProfile>> {
    try {
      const mockProfile: EmployeeProfile = {
        id: employeeId,
        personalInfo: {
          firstName: 'Layla',
          lastName: 'Al-Saud',
          email: 'layla.alsaud@reprotech.com',
          phone: '+966-50-123-4567',
          photoUrl: '/avatars/layla-alsaud.jpg'
        },
        employment: {
          employeeId,
          position: 'Laboratory Technician',
          department: 'Laboratory Operations',
          startDate: '2025-01-15',
          employmentType: 'full_time',
          status: 'onboarding',
          location: 'Riyadh Lab',
          workSchedule: {
            type: 'standard',
            hoursPerWeek: 40,
            workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
            startTime: '08:00',
            endTime: '17:00'
          }
        },
        organizational: {
          supervisorId: 'EMP-003',
          supervisorName: 'Dr. Mohammed Al-Rashid',
          directReports: [],
          level: 'Staff',
          orgPath: ['Executive', 'Research & Development', 'Laboratory Operations']
        },
        performance: {
          performanceBadge: 'meets'
        },
        attendance: {
          daysPresent: 3,
          daysAbsent: 0,
          attendanceRate: 100,
          lastThirtyDays: [
            {
              date: '2025-01-15',
              status: 'present',
              hoursWorked: 8,
              checkIn: '08:00',
              checkOut: '17:00'
            },
            {
              date: '2025-01-16',
              status: 'present',
              hoursWorked: 8,
              checkIn: '08:05',
              checkOut: '17:10'
            },
            {
              date: '2025-01-17',
              status: 'present',
              hoursWorked: 8,
              checkIn: '07:55',
              checkOut: '17:00'
            }
          ]
        },
        onboarding: {
          isOnboarding: true,
          progress: 37.5,
          currentPhase: 'first_week',
          mentorId: 'EMP-MENTOR-001'
        }
      };

      return {
        success: true,
        data: mockProfile,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch employee profile',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Search and Filter Utilities
  async searchOrganization(filters: OrgSearchFilters): Promise<ApiResponse<PaginatedResponse<OrgNode>>> {
    try {
      // Mock search results
      const allNodes: OrgNode[] = [
        {
          id: 'search-1',
          employeeId: 'EMP-001',
          name: 'Dr. Ahmed Al-Mansouri',
          title: 'Chief Executive Officer',
          department: 'Executive',
          level: 'CEO',
          email: 'ahmed.mansouri@reprotech.com',
          startDate: '2020-01-15',
          status: 'active',
          location: 'Riyadh HQ',
          directReports: 4
        }
        // Add more mock search results as needed
      ];

      const filteredNodes = allNodes.filter(node => {
        if (filters.searchTerm && !node.name.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
          return false;
        }
        if (filters.department && node.department !== filters.department) {
          return false;
        }
        if (filters.level && node.level !== filters.level) {
          return false;
        }
        if (filters.status && node.status !== filters.status) {
          return false;
        }
        if (filters.location && node.location !== filters.location) {
          return false;
        }
        return true;
      });

      const paginatedResult: PaginatedResponse<OrgNode> = {
        items: filteredNodes,
        total: filteredNodes.length,
        page: 1,
        pageSize: 50,
        totalPages: Math.ceil(filteredNodes.length / 50)
      };

      return {
        success: true,
        data: paginatedResult,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to search organization',
        timestamp: new Date().toISOString()
      };
    }
  }

  async searchOnboardingTasks(filters: OnboardingFilters): Promise<ApiResponse<PaginatedResponse<OnboardingTask>>> {
    try {
      // Mock search implementation
      const mockTasks: OnboardingTask[] = [];
      // Add filtered task logic here

      const paginatedResult: PaginatedResponse<OnboardingTask> = {
        items: mockTasks,
        total: mockTasks.length,
        page: 1,
        pageSize: 50,
        totalPages: Math.ceil(mockTasks.length / 50)
      };

      return {
        success: true,
        data: paginatedResult,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to search onboarding tasks',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Utility Methods
  getDefaultWorkSchedule(employmentType: string): WorkSchedule {
    switch (employmentType) {
      case 'full_time':
        return {
          type: 'standard',
          hoursPerWeek: 40,
          workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          startTime: '08:00',
          endTime: '17:00'
        };
      case 'part_time':
        return {
          type: 'flexible',
          hoursPerWeek: 20,
          workDays: ['monday', 'wednesday', 'friday'],
          startTime: '09:00',
          endTime: '14:00'
        };
      case 'contract':
        return {
          type: 'flexible',
          hoursPerWeek: 40,
          workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
        };
      case 'intern':
        return {
          type: 'standard',
          hoursPerWeek: 32,
          workDays: ['monday', 'tuesday', 'wednesday', 'thursday'],
          startTime: '09:00',
          endTime: '17:00'
        };
      default:
        return {
          type: 'standard',
          hoursPerWeek: 40,
          workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          startTime: '08:00',
          endTime: '17:00'
        };
    }
  }

  calculateOnboardingProgress(tasks: OnboardingTask[]): number {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    return Math.round((completedTasks / tasks.length) * 100);
  }

  determineOnboardingPhase(daysOnboarding: number): OnboardingPhase {
    if (daysOnboarding < 0) return 'pre_arrival';
    if (daysOnboarding === 0) return 'first_day';
    if (daysOnboarding <= 7) return 'first_week';
    if (daysOnboarding <= 30) return 'first_month';
    if (daysOnboarding <= 90) return 'probation';
    return 'completed';
  }
}

export const onboardingService = new OnboardingService();
export default onboardingService; 