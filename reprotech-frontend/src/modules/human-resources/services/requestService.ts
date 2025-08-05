// HR Request Center Service
import { 
  HRRequest, 
  RequestType, 
  RequestStatus, 
  RequestFilter, 
  RequestFormData, 
  RequestResponse, 
  RequestListResponse, 
  RequestReviewPayload,
  RequestAnalytics,
  LeaveBalance,
  CalendarEvent,
  RequestNotification,
  DepartmentConfig,
  RequestActivity
} from '../types/requestTypes';

class RequestService {
  private requests: HRRequest[] = [
    {
      id: 'REQ-2025-001',
      employeeId: 'EMP-001',
      employeeName: 'Sarah Johnson',
      employeeEmail: 'sarah.johnson@reprotech.com',
      department: 'Research & Development',
      type: 'Leave',
      subject: 'Annual Leave - Family Vacation',
      description: 'Taking annual leave for family vacation to Dubai. All current projects are on track and will be covered by team members.',
      startDate: '2025-01-20',
      endDate: '2025-01-30',
      priority: 'Medium',
      status: 'Pending',
      approverId: 'MGR-001',
      approverName: 'Dr. Ahmed Hassan',
      createdAt: '2025-01-09T10:00:00Z',
      updatedAt: '2025-01-09T10:00:00Z',
      metadata: {
        leaveType: 'Annual',
        totalDays: 10,
        remainingBalance: 25,
        coveringEmployee: 'John Smith'
      }
    },
    {
      id: 'REQ-2025-002',
      employeeId: 'EMP-002',
      employeeName: 'Dr. Ahmed Hassan',
      employeeEmail: 'ahmed.hassan@reprotech.com',
      department: 'Clinical Operations',
      type: 'Travel',
      subject: 'Conference Travel - Dubai Genetics Summit',
      description: 'Business travel to attend the Dubai Genetics Summit. Will present our research findings and network with industry leaders.',
      startDate: '2025-01-25',
      endDate: '2025-01-28',
      priority: 'High',
      status: 'Approved',
      approverId: 'DIR-001',
      approverName: 'Dr. Khalid Al-Rashid',
      createdAt: '2025-01-05T14:30:00Z',
      updatedAt: '2025-01-07T09:15:00Z',
      reviewedAt: '2025-01-07T09:15:00Z',
      response: 'Approved. Please coordinate with finance for travel arrangements.',
      metadata: {
        destination: 'Dubai, UAE',
        purpose: 'Conference Attendance & Presentation',
        estimatedCost: 8500,
        currency: 'SAR',
        accommodation: 'Dubai International Hotel',
        transportation: 'Flight + Ground Transport'
      }
    },
    {
      id: 'REQ-2025-003',
      employeeId: 'EMP-003',
      employeeName: 'Lisa Chen',
      employeeEmail: 'lisa.chen@reprotech.com',
      department: 'Quality Assurance',
      type: 'Device',
      subject: 'Laptop Replacement - Performance Issues',
      description: 'Current laptop (Dell Latitude 7420) is experiencing frequent crashes and slow performance affecting daily work productivity.',
      priority: 'High',
      status: 'Under Review',
      approverId: 'IT-001',
      approverName: 'Michael Rodriguez',
      createdAt: '2025-01-08T11:20:00Z',
      updatedAt: '2025-01-08T11:20:00Z',
      metadata: {
        deviceType: 'Laptop',
        specification: 'Dell Latitude 7430 or equivalent - 16GB RAM, 512GB SSD, i7 processor',
        urgency: 'Urgent',
        currentDevice: 'Dell Latitude 7420 - Asset #LAP-2021-045'
      }
    },
    {
      id: 'REQ-2025-004',
      employeeId: 'EMP-004',
      employeeName: 'Michael Rodriguez',
      employeeEmail: 'michael.rodriguez@reprotech.com',
      department: 'IT Support',
      type: 'Training',
      subject: 'Cloud Security Certification',
      description: 'Request to attend AWS Security Specialty certification training to enhance our cloud security capabilities.',
      priority: 'Medium',
      status: 'Pending',
      approverId: 'MGR-002',
      approverName: 'Sarah Johnson',
      createdAt: '2025-01-09T08:45:00Z',
      updatedAt: '2025-01-09T08:45:00Z',
      metadata: {
        trainingType: 'External',
        provider: 'AWS Training Center',
        duration: '5 days',
        cost: 12000,
        expectedOutcome: 'AWS Security Specialty Certification and improved cloud security practices'
      }
    },
    {
      id: 'REQ-2025-005',
      employeeId: 'EMP-005',
      employeeName: 'Emily Watson',
      employeeEmail: 'emily.watson@reprotech.com',
      department: 'Regulatory Affairs',
      type: 'Leave',
      subject: 'Maternity Leave',
      description: 'Maternity leave request as per Saudi Labor Law provisions. Expected due date is February 15, 2025.',
      startDate: '2025-02-01',
      endDate: '2025-05-01',
      priority: 'High',
      status: 'Approved',
      approverId: 'HR-001',
      approverName: 'Dr. Fatima Al-Zahra',
      createdAt: '2025-01-03T16:00:00Z',
      updatedAt: '2025-01-04T10:30:00Z',
      reviewedAt: '2025-01-04T10:30:00Z',
      response: 'Approved as per Saudi Labor Law. HR will coordinate handover procedures.',
      metadata: {
        leaveType: 'Maternity',
        totalDays: 90,
        remainingBalance: 90,
        coveringEmployee: 'Dr. Amira Hassan'
      }
    },
    {
      id: 'REQ-2025-006',
      employeeId: 'EMP-006',
      employeeName: 'Dr. Khalid Al-Rashid',
      employeeEmail: 'khalid.rashid@reprotech.com',
      department: 'Executive',
      type: 'Travel',
      subject: 'International Partnership Meeting',
      description: 'Travel to London for partnership negotiations with UK biotech companies.',
      startDate: '2025-01-30',
      endDate: '2025-02-05',
      priority: 'Urgent',
      status: 'Approved',
      approverId: 'BOARD-001',
      approverName: 'Board of Directors',
      createdAt: '2025-01-02T09:00:00Z',
      updatedAt: '2025-01-02T14:00:00Z',
      reviewedAt: '2025-01-02T14:00:00Z',
      response: 'Approved by board. High priority for company expansion.',
      metadata: {
        destination: 'London, UK',
        purpose: 'Partnership Negotiations',
        estimatedCost: 25000,
        currency: 'SAR',
        accommodation: 'The Langham Hotel',
        transportation: 'Business Class + Executive Car Service'
      }
    }
  ];

  private leaveBalances: LeaveBalance[] = [
    {
      employeeId: 'EMP-001',
      leaveType: 'Annual',
      totalEntitlement: 30,
      used: 5,
      remaining: 25,
      carryOver: 0,
      year: 2025
    },
    {
      employeeId: 'EMP-001',
      leaveType: 'Sick',
      totalEntitlement: 10,
      used: 2,
      remaining: 8,
      carryOver: 0,
      year: 2025
    },
    {
      employeeId: 'EMP-002',
      leaveType: 'Annual',
      totalEntitlement: 35,
      used: 8,
      remaining: 27,
      carryOver: 0,
      year: 2025
    },
    {
      employeeId: 'EMP-005',
      leaveType: 'Maternity',
      totalEntitlement: 90,
      used: 0,
      remaining: 90,
      carryOver: 0,
      year: 2025
    }
  ];

  private departmentConfigs: DepartmentConfig[] = [
    {
      id: 'RD',
      name: 'Research & Development',
      allowedRequestTypes: ['Leave', 'Travel', 'Device', 'Training'],
      approvers: {
        primary: 'MGR-001',
        secondary: 'DIR-001'
      },
      autoApprovalLimits: {
        leave: 5,
        travel: 5000,
        device: 3000,
        training: 8000
      }
    },
    {
      id: 'CO',
      name: 'Clinical Operations',
      allowedRequestTypes: ['Leave', 'Travel', 'Device', 'Training'],
      approvers: {
        primary: 'DIR-001',
        secondary: 'CEO-001'
      },
      autoApprovalLimits: {
        leave: 7,
        travel: 10000,
        device: 5000,
        training: 15000
      }
    },
    {
      id: 'QA',
      name: 'Quality Assurance',
      allowedRequestTypes: ['Leave', 'Travel', 'Device', 'Training'],
      approvers: {
        primary: 'MGR-002',
        secondary: 'DIR-002'
      },
      autoApprovalLimits: {
        leave: 5,
        travel: 7000,
        device: 4000,
        training: 10000
      }
    }
  ];

  private generateId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `REQ-${new Date().getFullYear()}-${String(timestamp).slice(-6)}${String(random).padStart(3, '0')}`;
  }

  // Get requests by user
  async getRequestsByUser(employeeId: string, filters?: RequestFilter): Promise<RequestListResponse> {
    try {
      let userRequests = this.requests.filter(req => req.employeeId === employeeId);
      
      if (filters) {
        userRequests = this.applyFilters(userRequests, filters);
      }

      return {
        success: true,
        data: userRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Failed to fetch user requests'
      };
    }
  }

  // Get all requests (admin only)
  async getAllRequests(filters?: RequestFilter): Promise<RequestListResponse> {
    try {
      let allRequests = [...this.requests];
      
      if (filters) {
        allRequests = this.applyFilters(allRequests, filters);
      }

      return {
        success: true,
        data: allRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        pagination: {
          total: allRequests.length,
          page: 1,
          pageSize: 50,
          totalPages: Math.ceil(allRequests.length / 50)
        }
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Failed to fetch all requests'
      };
    }
  }

  // Submit new request
  async submitRequest(formData: RequestFormData, employeeId: string): Promise<RequestResponse> {
    try {
      const newRequest: HRRequest = {
        id: this.generateId(),
        employeeId,
        employeeName: this.getEmployeeName(employeeId),
        employeeEmail: this.getEmployeeEmail(employeeId),
        department: this.getEmployeeDepartment(employeeId),
        type: formData.type,
        subject: formData.subject,
        description: formData.description,
        startDate: formData.startDate,
        endDate: formData.endDate,
        priority: formData.priority,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: formData.metadata
      };

      // Auto-assign approver based on department
      const deptConfig = this.departmentConfigs.find(
        dept => dept.name === newRequest.department
      );
      if (deptConfig) {
        newRequest.approverId = deptConfig.approvers.primary;
        newRequest.approverName = this.getApproverName(deptConfig.approvers.primary);
      }

      this.requests.push(newRequest);

      // Create notification for approver
      await this.createNotification({
        type: 'New Request',
        title: 'New Request Submitted',
        message: `${newRequest.employeeName} submitted a ${newRequest.type} request`,
        requestId: newRequest.id,
        recipientId: newRequest.approverId || 'ADMIN'
      });

      return {
        success: true,
        message: 'Request submitted successfully',
        data: newRequest
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to submit request'
      };
    }
  }

  // Approve request
  async approveRequest(payload: RequestReviewPayload): Promise<RequestResponse> {
    try {
      const request = this.requests.find(req => req.id === payload.requestId);
      if (!request) {
        return {
          success: false,
          message: 'Request not found'
        };
      }

      request.status = 'Approved';
      request.response = payload.response;
      request.approverId = payload.approverId;
      request.approverName = this.getApproverName(payload.approverId);
      request.reviewedAt = new Date().toISOString();
      request.updatedAt = new Date().toISOString();

      // Create calendar event for approved leave/travel
      if (request.type === 'Leave' || request.type === 'Travel') {
        await this.createCalendarEvent(request);
      }

      // Update leave balance for approved leave
      if (request.type === 'Leave' && request.metadata?.leaveType && request.metadata?.totalDays) {
        await this.updateLeaveBalance(request.employeeId, request.metadata.leaveType, request.metadata.totalDays);
      }

      // Create notification for employee
      await this.createNotification({
        type: 'Status Change',
        title: 'Request Approved',
        message: `Your ${request.type} request has been approved`,
        requestId: request.id,
        recipientId: request.employeeId
      });

      return {
        success: true,
        message: 'Request approved successfully',
        data: request
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to approve request'
      };
    }
  }

  // Reject request
  async rejectRequest(payload: RequestReviewPayload): Promise<RequestResponse> {
    try {
      const request = this.requests.find(req => req.id === payload.requestId);
      if (!request) {
        return {
          success: false,
          message: 'Request not found'
        };
      }

      request.status = 'Rejected';
      request.response = payload.response;
      request.approverId = payload.approverId;
      request.approverName = this.getApproverName(payload.approverId);
      request.reviewedAt = new Date().toISOString();
      request.updatedAt = new Date().toISOString();

      // Create notification for employee
      await this.createNotification({
        type: 'Status Change',
        title: 'Request Rejected',
        message: `Your ${request.type} request has been rejected`,
        requestId: request.id,
        recipientId: request.employeeId
      });

      return {
        success: true,
        message: 'Request rejected successfully',
        data: request
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to reject request'
      };
    }
  }

  // Get request analytics
  async getRequestAnalytics(): Promise<RequestAnalytics> {
    const totalRequests = this.requests.length;
    const pendingRequests = this.requests.filter(req => req.status === 'Pending').length;
    const approvedRequests = this.requests.filter(req => req.status === 'Approved').length;
    const rejectedRequests = this.requests.filter(req => req.status === 'Rejected').length;

    const requestsByType = {
      leave: this.requests.filter(req => req.type === 'Leave').length,
      travel: this.requests.filter(req => req.type === 'Travel').length,
      device: this.requests.filter(req => req.type === 'Device').length,
      training: this.requests.filter(req => req.type === 'Training').length
    };

    // Calculate average processing time for approved/rejected requests
    const processedRequests = this.requests.filter(req => req.reviewedAt);
    const averageProcessingTime = processedRequests.length > 0 
      ? processedRequests.reduce((sum, req) => {
          const created = new Date(req.createdAt).getTime();
          const reviewed = new Date(req.reviewedAt!).getTime();
          return sum + (reviewed - created);
        }, 0) / processedRequests.length / (1000 * 60 * 60 * 24) // Convert to days
      : 0;

    const recentActivity: RequestActivity[] = this.requests
      .slice(-5)
      .map(req => ({
        id: `ACT-${req.id}`,
        requestId: req.id,
        type: req.status === 'Pending' ? 'Created' : req.status === 'Approved' ? 'Approved' : 'Rejected',
        description: `${req.type} request ${req.status.toLowerCase()} for ${req.employeeName}`,
        timestamp: req.updatedAt,
        actor: req.status === 'Pending' ? req.employeeName : req.approverName || 'System'
      }));

    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      requestsByType,
      averageProcessingTime,
      recentActivity
    };
  }

  // Get leave balance for employee
  async getLeaveBalance(employeeId: string): Promise<LeaveBalance[]> {
    return this.leaveBalances.filter(balance => balance.employeeId === employeeId);
  }

  // Get department configuration
  async getDepartmentConfig(departmentId: string): Promise<DepartmentConfig | null> {
    return this.departmentConfigs.find(config => config.id === departmentId) || null;
  }

  // Filter requests
  private applyFilters(requests: HRRequest[], filters: RequestFilter): HRRequest[] {
    let filtered = requests;

    if (filters.types && filters.types.length > 0) {
      filtered = filtered.filter(req => filters.types!.includes(req.type));
    }

    if (filters.statuses && filters.statuses.length > 0) {
      filtered = filtered.filter(req => filters.statuses!.includes(req.status));
    }

    if (filters.priority && filters.priority.length > 0) {
      filtered = filtered.filter(req => filters.priority!.includes(req.priority));
    }

    if (filters.employee) {
      filtered = filtered.filter(req => 
        req.employeeName.toLowerCase().includes(filters.employee!.toLowerCase()) ||
        req.employeeEmail.toLowerCase().includes(filters.employee!.toLowerCase())
      );
    }

    if (filters.department) {
      filtered = filtered.filter(req => 
        req.department.toLowerCase().includes(filters.department!.toLowerCase())
      );
    }

    if (filters.dateRange) {
      filtered = filtered.filter(req => {
        const createdDate = new Date(req.createdAt);
        const startDate = new Date(filters.dateRange!.start);
        const endDate = new Date(filters.dateRange!.end);
        return createdDate >= startDate && createdDate <= endDate;
      });
    }

    return filtered;
  }

  // Helper methods
  private getEmployeeName(employeeId: string): string {
    const employeeMap: { [key: string]: string } = {
      'EMP-001': 'Sarah Johnson',
      'EMP-002': 'Dr. Ahmed Hassan',
      'EMP-003': 'Lisa Chen',
      'EMP-004': 'Michael Rodriguez',
      'EMP-005': 'Emily Watson',
      'EMP-006': 'Dr. Khalid Al-Rashid'
    };
    return employeeMap[employeeId] || 'Unknown Employee';
  }

  private getEmployeeEmail(employeeId: string): string {
    const employeeMap: { [key: string]: string } = {
      'EMP-001': 'sarah.johnson@reprotech.com',
      'EMP-002': 'ahmed.hassan@reprotech.com',
      'EMP-003': 'lisa.chen@reprotech.com',
      'EMP-004': 'michael.rodriguez@reprotech.com',
      'EMP-005': 'emily.watson@reprotech.com',
      'EMP-006': 'khalid.rashid@reprotech.com'
    };
    return employeeMap[employeeId] || 'unknown@reprotech.com';
  }

  private getEmployeeDepartment(employeeId: string): string {
    const deptMap: { [key: string]: string } = {
      'EMP-001': 'Research & Development',
      'EMP-002': 'Clinical Operations',
      'EMP-003': 'Quality Assurance',
      'EMP-004': 'IT Support',
      'EMP-005': 'Regulatory Affairs',
      'EMP-006': 'Executive'
    };
    return deptMap[employeeId] || 'General';
  }

  private getApproverName(approverId: string): string {
    const approverMap: { [key: string]: string } = {
      'MGR-001': 'Dr. Ahmed Hassan',
      'MGR-002': 'Sarah Johnson',
      'DIR-001': 'Dr. Khalid Al-Rashid',
      'DIR-002': 'Dr. Fatima Al-Zahra',
      'HR-001': 'Dr. Fatima Al-Zahra',
      'IT-001': 'Michael Rodriguez',
      'BOARD-001': 'Board of Directors',
      'CEO-001': 'Dr. Khalid Al-Rashid'
    };
    return approverMap[approverId] || 'Unknown Approver';
  }

  private async createCalendarEvent(request: HRRequest): Promise<void> {
    // Mock calendar event creation
    // In real implementation, this would integrate with calendar system
    console.log('Creating calendar event for request:', request.id);
  }

  private async updateLeaveBalance(employeeId: string, leaveType: string, days: number): Promise<void> {
    const balance = this.leaveBalances.find(
      b => b.employeeId === employeeId && b.leaveType === leaveType
    );
    if (balance) {
      balance.used += days;
      balance.remaining -= days;
    }
  }

  private async createNotification(notification: Omit<RequestNotification, 'id' | 'read' | 'createdAt'>): Promise<void> {
    // Mock notification creation
    // In real implementation, this would integrate with notification system
    console.log('Creating notification:', notification);
  }
}

// Export singleton instance
export const requestService = new RequestService(); 