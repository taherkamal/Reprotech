import {
  TrainingSession,
  Certification,
  TrainingLog,
  Trainer,
  TrainingMaterial,
  TrainingFeedback,
  TrainingStatistics,
  TrainingPlan,
  TrainingAlert,
  TrainingSessionFormData,
  CertificationFormData,
  TrainingLogFormData,
  TrainerFormData,
  TrainingFilters,
  CertificationFilters,
  DEFAULT_TRAINING_CATEGORIES,
  DEFAULT_TRAINING_TYPES,
  DEFAULT_SPECIALIZATIONS
} from '../types/trainingTypes';

class TrainingService {
  private storageKeys = {
    sessions: 'training_sessions',
    certifications: 'training_certifications',
    logs: 'training_logs',
    trainers: 'training_trainers',
    materials: 'training_materials',
    feedback: 'training_feedback',
    plans: 'training_plans',
    alerts: 'training_alerts'
  };

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize only if no existing data
    if (!localStorage.getItem(this.storageKeys.sessions)) {
      this.seedMockData();
    }
  }

  private seedMockData() {
    // Mock Trainers
    const mockTrainers: Trainer[] = [
      {
        id: 'trainer-001',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@reprotech.com',
        phone: '+1-555-0101',
        specializations: ['Technical Training', 'Safety Training', 'Quality Assurance'],
        experience: 8,
        rating: 4.8,
        totalSessions: 45,
        department: 'Training & Development',
        isExternal: false,
        bio: 'Expert in veterinary biotechnology training with 8 years experience',
        credentials: ['PhD in Veterinary Sciences', 'Certified Corporate Trainer', 'ISO 9001 Auditor'],
        createdAt: '2023-01-15T08:00:00Z',
        updatedAt: '2024-01-15T08:00:00Z'
      },
      {
        id: 'trainer-002',
        name: 'Prof. Ahmed Al-Rashid',
        email: 'ahmed.alrashid@external.com',
        phone: '+966-50-123-4567',
        specializations: ['Leadership Development', 'Compliance Training', 'Industry Specific'],
        experience: 12,
        rating: 4.9,
        totalSessions: 38,
        department: 'External',
        isExternal: true,
        bio: 'Senior consultant specializing in Saudi labor law and compliance training',
        credentials: ['PhD in Business Administration', 'HRCI Certified', 'Saudi Labor Law Expert'],
        createdAt: '2023-03-20T09:00:00Z',
        updatedAt: '2024-01-10T09:00:00Z'
      },
      {
        id: 'trainer-003',
        name: 'Maria Rodriguez',
        email: 'maria.rodriguez@reprotech.com',
        phone: '+1-555-0102',
        specializations: ['Software Training', 'Communication Skills', 'Project Management'],
        experience: 5,
        rating: 4.6,
        totalSessions: 32,
        department: 'IT',
        isExternal: false,
        bio: 'IT specialist with focus on software training and digital transformation',
        credentials: ['MS in Computer Science', 'PMP Certified', 'Microsoft Certified Trainer'],
        createdAt: '2023-06-10T10:00:00Z',
        updatedAt: '2024-01-05T10:00:00Z'
      }
    ];

    // Mock Training Sessions
    const mockSessions: TrainingSession[] = [
      {
        id: 'session-001',
        topic: 'Advanced Embryo Transfer Techniques',
        trainer: 'Dr. Sarah Johnson',
        trainerId: 'trainer-001',
        mode: 'In-Person',
        location: 'Laboratory Complex - Room 101',
        date: '2024-01-25',
        startTime: '09:00',
        endTime: '12:00',
        attendees: ['emp-001', 'emp-002', 'emp-003', 'emp-004'],
        materials: 'embryo-transfer-manual.pdf',
        description: 'Comprehensive training on latest embryo transfer techniques and best practices',
        department: 'Reproduction Lab',
        maxAttendees: 8,
        status: 'Scheduled',
        createdAt: '2024-01-10T14:30:00Z',
        updatedAt: '2024-01-10T14:30:00Z'
      },
      {
        id: 'session-002',
        topic: 'Saudi Labor Law Compliance Update',
        trainer: 'Prof. Ahmed Al-Rashid',
        trainerId: 'trainer-002',
        mode: 'Online',
        location: undefined,
        date: '2024-01-20',
        startTime: '14:00',
        endTime: '16:00',
        attendees: ['emp-005', 'emp-006', 'emp-007', 'emp-008', 'emp-009'],
        materials: 'labor-law-2024-updates.pdf',
        description: 'Updated regulations and compliance requirements for Saudi labor law',
        department: 'HR',
        maxAttendees: 25,
        status: 'Completed',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-20T16:00:00Z'
      },
      {
        id: 'session-003',
        topic: 'Laboratory Safety and OSHA Standards',
        trainer: 'Dr. Sarah Johnson',
        trainerId: 'trainer-001',
        mode: 'In-Person',
        location: 'Safety Training Center',
        date: '2024-01-15',
        startTime: '08:30',
        endTime: '11:30',
        attendees: ['emp-010', 'emp-011', 'emp-012'],
        materials: 'safety-manual-2024.pdf',
        description: 'Annual mandatory safety training for laboratory personnel',
        department: 'Safety',
        maxAttendees: 12,
        status: 'Completed',
        createdAt: '2023-12-15T09:00:00Z',
        updatedAt: '2024-01-15T11:30:00Z'
      },
      {
        id: 'session-004',
        topic: 'New ERP System Training',
        trainer: 'Maria Rodriguez',
        trainerId: 'trainer-003',
        mode: 'Online',
        location: undefined,
        date: '2024-01-30',
        startTime: '10:00',
        endTime: '13:00',
        attendees: ['emp-013', 'emp-014', 'emp-015', 'emp-016'],
        materials: 'erp-user-guide.pdf',
        description: 'Training on new ERP system features and workflows',
        department: 'IT',
        maxAttendees: 20,
        status: 'Scheduled',
        createdAt: '2024-01-05T13:00:00Z',
        updatedAt: '2024-01-05T13:00:00Z'
      },
      {
        id: 'session-005',
        topic: 'Quality Management System ISO 9001',
        trainer: 'Dr. Sarah Johnson',
        trainerId: 'trainer-001',
        mode: 'In-Person',
        location: 'Conference Room A',
        date: '2024-02-05',
        startTime: '13:00',
        endTime: '17:00',
        attendees: ['emp-017', 'emp-018', 'emp-019'],
        materials: 'iso-9001-standards.pdf',
        description: 'Quality management system training for ISO 9001 compliance',
        department: 'Quality Assurance',
        maxAttendees: 15,
        status: 'Scheduled',
        createdAt: '2024-01-12T11:00:00Z',
        updatedAt: '2024-01-12T11:00:00Z'
      }
    ];

    // Mock Certifications
    const mockCertifications: Certification[] = [
      {
        id: 'cert-001',
        employeeId: 'emp-001',
        employeeName: 'Dr. Ahmed Hassan',
        title: 'Certified Embryologist',
        issueDate: '2023-06-15',
        expiryDate: '2025-06-15',
        authority: 'International Embryology Society',
        status: 'Valid',
        certificateNumber: 'IES-2023-001',
        credentialUrl: 'https://credentials.ies.org/cert-001',
        attachments: ['embryologist-certificate.pdf'],
        reminderSent: false,
        category: 'Technical Skills',
        createdAt: '2023-06-15T10:00:00Z',
        updatedAt: '2023-06-15T10:00:00Z'
      },
      {
        id: 'cert-002',
        employeeId: 'emp-002',
        employeeName: 'Sarah Al-Mahmoud',
        title: 'Laboratory Safety Certification',
        issueDate: '2023-01-20',
        expiryDate: '2024-01-20',
        authority: 'OSHA',
        status: 'Expired',
        certificateNumber: 'OSHA-2023-LSC-002',
        credentialUrl: undefined,
        attachments: ['safety-certificate.pdf'],
        reminderSent: true,
        category: 'Safety Training',
        createdAt: '2023-01-20T09:00:00Z',
        updatedAt: '2024-01-21T09:00:00Z'
      },
      {
        id: 'cert-003',
        employeeId: 'emp-003',
        employeeName: 'Mohammed Abdullah',
        title: 'ISO 9001 Internal Auditor',
        issueDate: '2023-09-10',
        expiryDate: '2026-09-10',
        authority: 'ISO Training Institute',
        status: 'Valid',
        certificateNumber: 'ISO-2023-IA-003',
        credentialUrl: 'https://iso-training.org/cert-003',
        attachments: ['iso-auditor-certificate.pdf'],
        reminderSent: false,
        category: 'Quality Assurance',
        createdAt: '2023-09-10T14:00:00Z',
        updatedAt: '2023-09-10T14:00:00Z'
      },
      {
        id: 'cert-004',
        employeeId: 'emp-004',
        employeeName: 'Fatima Al-Zahra',
        title: 'Project Management Professional (PMP)',
        issueDate: '2023-11-05',
        expiryDate: '2026-11-05',
        authority: 'Project Management Institute',
        status: 'Valid',
        certificateNumber: 'PMI-2023-PMP-004',
        credentialUrl: 'https://pmi.org/cert-004',
        attachments: ['pmp-certificate.pdf'],
        reminderSent: false,
        category: 'Professional Development',
        createdAt: '2023-11-05T16:00:00Z',
        updatedAt: '2023-11-05T16:00:00Z'
      },
      {
        id: 'cert-005',
        employeeId: 'emp-005',
        employeeName: 'Omar Al-Rashid',
        title: 'Saudi Labor Law Compliance',
        issueDate: '2024-01-20',
        expiryDate: '2025-01-20',
        authority: 'Ministry of Human Resources',
        status: 'Valid',
        certificateNumber: 'MOHR-2024-LLC-005',
        credentialUrl: undefined,
        attachments: ['labor-law-certificate.pdf'],
        reminderSent: false,
        category: 'Compliance',
        createdAt: '2024-01-20T17:00:00Z',
        updatedAt: '2024-01-20T17:00:00Z'
      },
      {
        id: 'cert-006',
        employeeId: 'emp-006',
        employeeName: 'Aisha Ibrahim',
        title: 'First Aid & CPR Certification',
        issueDate: '2022-08-15',
        expiryDate: '2024-08-15',
        authority: 'Saudi Red Crescent',
        status: 'Expired',
        certificateNumber: 'SRC-2022-FA-006',
        credentialUrl: undefined,
        attachments: ['first-aid-certificate.pdf'],
        reminderSent: true,
        category: 'Health & Safety',
        createdAt: '2022-08-15T11:00:00Z',
        updatedAt: '2024-08-16T11:00:00Z'
      }
    ];

    // Mock Training Logs
    const mockLogs: TrainingLog[] = [
      {
        id: 'log-001',
        employeeId: 'emp-005',
        employeeName: 'Omar Al-Rashid',
        sessionId: 'session-002',
        sessionTopic: 'Saudi Labor Law Compliance Update',
        completionStatus: 'Completed',
        attendanceDate: '2024-01-20',
        feedback: 'Excellent presentation, very informative updates on new regulations',
        score: 95,
        certificate: 'cert-005',
        notes: 'Demonstrated strong understanding of compliance requirements',
        createdAt: '2024-01-20T16:00:00Z',
        updatedAt: '2024-01-20T16:00:00Z'
      },
      {
        id: 'log-002',
        employeeId: 'emp-006',
        employeeName: 'Aisha Ibrahim',
        sessionId: 'session-002',
        sessionTopic: 'Saudi Labor Law Compliance Update',
        completionStatus: 'Completed',
        attendanceDate: '2024-01-20',
        feedback: 'Good coverage of topics, would like more practical examples',
        score: 87,
        certificate: undefined,
        notes: 'Passed the assessment, understands key compliance areas',
        createdAt: '2024-01-20T16:00:00Z',
        updatedAt: '2024-01-20T16:00:00Z'
      },
      {
        id: 'log-003',
        employeeId: 'emp-010',
        employeeName: 'Khalid Al-Mansour',
        sessionId: 'session-003',
        sessionTopic: 'Laboratory Safety and OSHA Standards',
        completionStatus: 'Failed',
        attendanceDate: '2024-01-15',
        feedback: 'Need to review safety protocols more thoroughly',
        score: 62,
        certificate: undefined,
        notes: 'Requires additional training on emergency procedures',
        createdAt: '2024-01-15T11:30:00Z',
        updatedAt: '2024-01-15T11:30:00Z'
      },
      {
        id: 'log-004',
        employeeId: 'emp-001',
        employeeName: 'Dr. Ahmed Hassan',
        sessionId: 'session-001',
        sessionTopic: 'Advanced Embryo Transfer Techniques',
        completionStatus: 'Pending',
        attendanceDate: '2024-01-25',
        feedback: undefined,
        score: undefined,
        certificate: undefined,
        notes: 'Registered for upcoming session',
        createdAt: '2024-01-10T14:30:00Z',
        updatedAt: '2024-01-10T14:30:00Z'
      },
      {
        id: 'log-005',
        employeeId: 'emp-007',
        employeeName: 'Noura Al-Saud',
        sessionId: 'session-002',
        sessionTopic: 'Saudi Labor Law Compliance Update',
        completionStatus: 'Absent',
        attendanceDate: '2024-01-20',
        feedback: undefined,
        score: undefined,
        certificate: undefined,
        notes: 'Did not attend scheduled session - medical leave',
        createdAt: '2024-01-20T16:00:00Z',
        updatedAt: '2024-01-20T16:00:00Z'
      }
    ];

    // Mock Training Alerts
    const mockAlerts: TrainingAlert[] = [
      {
        id: 'alert-001',
        type: 'Certification Expiry',
        title: 'Laboratory Safety Certification Expiring',
        message: 'Sarah Al-Mahmoud\'s Laboratory Safety Certification has expired',
        severity: 'High',
        employeeId: 'emp-002',
        sessionId: undefined,
        certificationId: 'cert-002',
        isRead: false,
        createdAt: '2024-01-21T09:00:00Z',
        dueDate: '2024-01-20'
      },
      {
        id: 'alert-002',
        type: 'Session Reminder',
        title: 'Upcoming Training Session',
        message: 'Advanced Embryo Transfer Techniques session starting tomorrow',
        severity: 'Medium',
        employeeId: undefined,
        sessionId: 'session-001',
        certificationId: undefined,
        isRead: false,
        createdAt: '2024-01-24T10:00:00Z',
        dueDate: '2024-01-25'
      },
      {
        id: 'alert-003',
        type: 'Completion Due',
        title: 'Training Completion Required',
        message: 'Khalid Al-Mansour needs to retake Laboratory Safety training',
        severity: 'High',
        employeeId: 'emp-010',
        sessionId: 'session-003',
        certificationId: undefined,
        isRead: false,
        createdAt: '2024-01-16T08:00:00Z',
        dueDate: '2024-02-01'
      }
    ];

    // Save to localStorage
    localStorage.setItem(this.storageKeys.trainers, JSON.stringify(mockTrainers));
    localStorage.setItem(this.storageKeys.sessions, JSON.stringify(mockSessions));
    localStorage.setItem(this.storageKeys.certifications, JSON.stringify(mockCertifications));
    localStorage.setItem(this.storageKeys.logs, JSON.stringify(mockLogs));
    localStorage.setItem(this.storageKeys.alerts, JSON.stringify(mockAlerts));
  }

  // Training Session Methods
  async getAllSessions(): Promise<TrainingSession[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const sessions = JSON.parse(localStorage.getItem(this.storageKeys.sessions) || '[]');
        resolve(sessions);
      }, 100);
    });
  }

  async getSessionById(id: string): Promise<TrainingSession | null> {
    const sessions = await this.getAllSessions();
    return sessions.find(session => session.id === id) || null;
  }

  async addTrainingSession(formData: TrainingSessionFormData): Promise<TrainingSession> {
    const sessions = await this.getAllSessions();
    const trainers = await this.getAllTrainers();
    const trainer = trainers.find(t => t.id === formData.trainerId);
    
    const newSession: TrainingSession = {
      id: `session-${Date.now()}`,
      topic: formData.topic,
      trainer: trainer?.name || 'Unknown Trainer',
      trainerId: formData.trainerId,
      mode: formData.mode,
      location: formData.location,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      attendees: formData.attendees,
      materials: formData.materials,
      description: formData.description,
      department: formData.department,
      maxAttendees: formData.maxAttendees,
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    sessions.push(newSession);
    localStorage.setItem(this.storageKeys.sessions, JSON.stringify(sessions));
    
    return newSession;
  }

  async updateTrainingSession(id: string, updates: Partial<TrainingSession>): Promise<TrainingSession> {
    const sessions = await this.getAllSessions();
    const index = sessions.findIndex(session => session.id === id);
    
    if (index === -1) {
      throw new Error('Training session not found');
    }

    sessions[index] = { ...sessions[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(this.storageKeys.sessions, JSON.stringify(sessions));
    
    return sessions[index];
  }

  async deleteTrainingSession(id: string): Promise<void> {
    const sessions = await this.getAllSessions();
    const filteredSessions = sessions.filter(session => session.id !== id);
    localStorage.setItem(this.storageKeys.sessions, JSON.stringify(filteredSessions));
  }

  async getSessionsByFilters(filters: TrainingFilters): Promise<TrainingSession[]> {
    const sessions = await this.getAllSessions();
    
    return sessions.filter(session => {
      if (filters.department && session.department !== filters.department) return false;
      if (filters.trainer && session.trainerId !== filters.trainer) return false;
      if (filters.mode && session.mode !== filters.mode) return false;
      if (filters.status && session.status !== filters.status) return false;
      if (filters.search && !session.topic.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.dateRange) {
        const sessionDate = new Date(session.date);
        const startDate = new Date(filters.dateRange.start);
        const endDate = new Date(filters.dateRange.end);
        if (sessionDate < startDate || sessionDate > endDate) return false;
      }
      return true;
    });
  }

  // Certification Methods
  async getCertificationsByEmployee(employeeId: string): Promise<Certification[]> {
    const certifications = await this.getAllCertifications();
    return certifications.filter(cert => cert.employeeId === employeeId);
  }

  async getAllCertifications(): Promise<Certification[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const certifications = JSON.parse(localStorage.getItem(this.storageKeys.certifications) || '[]');
        resolve(certifications);
      }, 100);
    });
  }

  async addCertification(formData: CertificationFormData): Promise<Certification> {
    const certifications = await this.getAllCertifications();
    
    const newCertification: Certification = {
      id: `cert-${Date.now()}`,
      employeeId: formData.employeeId,
      employeeName: 'Employee Name', // Would be fetched from employee service
      title: formData.title,
      issueDate: formData.issueDate,
      expiryDate: formData.expiryDate,
      authority: formData.authority,
      status: formData.expiryDate ? 'Valid' : 'Pending',
      certificateNumber: formData.certificateNumber,
      credentialUrl: formData.credentialUrl,
      attachments: formData.attachments,
      reminderSent: false,
      category: formData.category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    certifications.push(newCertification);
    localStorage.setItem(this.storageKeys.certifications, JSON.stringify(certifications));
    
    return newCertification;
  }

  async updateCertification(id: string, updates: Partial<Certification>): Promise<Certification> {
    const certifications = await this.getAllCertifications();
    const index = certifications.findIndex(cert => cert.id === id);
    
    if (index === -1) {
      throw new Error('Certification not found');
    }

    certifications[index] = { ...certifications[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(this.storageKeys.certifications, JSON.stringify(certifications));
    
    return certifications[index];
  }

  async deleteCertification(id: string): Promise<void> {
    const certifications = await this.getAllCertifications();
    const filteredCertifications = certifications.filter(cert => cert.id !== id);
    localStorage.setItem(this.storageKeys.certifications, JSON.stringify(filteredCertifications));
  }

  async getCertificationsByFilters(filters: CertificationFilters): Promise<Certification[]> {
    const certifications = await this.getAllCertifications();
    
    return certifications.filter(cert => {
      if (filters.status && cert.status !== filters.status) return false;
      if (filters.category && cert.category !== filters.category) return false;
      if (filters.employee && cert.employeeId !== filters.employee) return false;
      if (filters.search && !cert.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.expiryRange && cert.expiryDate) {
        const expiryDate = new Date(cert.expiryDate);
        const startDate = new Date(filters.expiryRange.start);
        const endDate = new Date(filters.expiryRange.end);
        if (expiryDate < startDate || expiryDate > endDate) return false;
      }
      return true;
    });
  }

  // Training Log Methods
  async logEmployeeTraining(formData: TrainingLogFormData): Promise<TrainingLog> {
    const logs = await this.getAllTrainingLogs();
    const sessions = await this.getAllSessions();
    const session = sessions.find(s => s.id === formData.sessionId);
    
    const newLog: TrainingLog = {
      id: `log-${Date.now()}`,
      employeeId: formData.employeeId,
      employeeName: 'Employee Name', // Would be fetched from employee service
      sessionId: formData.sessionId,
      sessionTopic: session?.topic || 'Unknown Session',
      completionStatus: formData.completionStatus,
      attendanceDate: new Date().toISOString().split('T')[0],
      feedback: formData.feedback,
      score: formData.score,
      certificate: formData.certificate,
      notes: formData.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    logs.push(newLog);
    localStorage.setItem(this.storageKeys.logs, JSON.stringify(logs));
    
    return newLog;
  }

  async getAllTrainingLogs(): Promise<TrainingLog[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const logs = JSON.parse(localStorage.getItem(this.storageKeys.logs) || '[]');
        resolve(logs);
      }, 100);
    });
  }

  async getTrainingLogsByEmployee(employeeId: string): Promise<TrainingLog[]> {
    const logs = await this.getAllTrainingLogs();
    return logs.filter(log => log.employeeId === employeeId);
  }

  async updateTrainingLog(id: string, updates: Partial<TrainingLog>): Promise<TrainingLog> {
    const logs = await this.getAllTrainingLogs();
    const index = logs.findIndex(log => log.id === id);
    
    if (index === -1) {
      throw new Error('Training log not found');
    }

    logs[index] = { ...logs[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(this.storageKeys.logs, JSON.stringify(logs));
    
    return logs[index];
  }

  // Trainer Methods
  async getAllTrainers(): Promise<Trainer[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const trainers = JSON.parse(localStorage.getItem(this.storageKeys.trainers) || '[]');
        resolve(trainers);
      }, 100);
    });
  }

  async addTrainer(formData: TrainerFormData): Promise<Trainer> {
    const trainers = await this.getAllTrainers();
    
    const newTrainer: Trainer = {
      id: `trainer-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      specializations: formData.specializations,
      experience: formData.experience,
      rating: 0,
      totalSessions: 0,
      department: formData.department,
      isExternal: formData.isExternal,
      bio: formData.bio,
      credentials: formData.credentials,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    trainers.push(newTrainer);
    localStorage.setItem(this.storageKeys.trainers, JSON.stringify(trainers));
    
    return newTrainer;
  }

  async updateTrainer(id: string, updates: Partial<Trainer>): Promise<Trainer> {
    const trainers = await this.getAllTrainers();
    const index = trainers.findIndex(trainer => trainer.id === id);
    
    if (index === -1) {
      throw new Error('Trainer not found');
    }

    trainers[index] = { ...trainers[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(this.storageKeys.trainers, JSON.stringify(trainers));
    
    return trainers[index];
  }

  async deleteTrainer(id: string): Promise<void> {
    const trainers = await this.getAllTrainers();
    const filteredTrainers = trainers.filter(trainer => trainer.id !== id);
    localStorage.setItem(this.storageKeys.trainers, JSON.stringify(filteredTrainers));
  }

  // Statistics and Analytics
  async getTrainingStatistics(): Promise<TrainingStatistics> {
    const [sessions, certifications, logs, trainers] = await Promise.all([
      this.getAllSessions(),
      this.getAllCertifications(),
      this.getAllTrainingLogs(),
      this.getAllTrainers()
    ]);

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // Calculate statistics
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'Completed').length;
    const upcomingSessions = sessions.filter(s => s.status === 'Scheduled' && new Date(s.date) > now).length;
    const cancelledSessions = sessions.filter(s => s.status === 'Cancelled').length;

    const totalCertifications = certifications.length;
    const validCertifications = certifications.filter(c => c.status === 'Valid').length;
    const expiredCertifications = certifications.filter(c => c.status === 'Expired').length;
    const pendingCertifications = certifications.filter(c => c.status === 'Pending').length;

    const expiringThisMonth = certifications.filter(c => {
      if (!c.expiryDate) return false;
      const expiryDate = new Date(c.expiryDate);
      return expiryDate >= thisMonth && expiryDate < nextMonth;
    }).length;

    const totalAttendees = sessions.reduce((sum, session) => sum + session.attendees.length, 0);
    const averageAttendance = totalSessions > 0 ? totalAttendees / totalSessions : 0;

    // Top trainers
    const topTrainers = trainers
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5)
      .map(trainer => ({
        id: trainer.id,
        name: trainer.name,
        sessionsCount: trainer.totalSessions,
        averageRating: trainer.rating,
        totalAttendees: 0 // Would be calculated from actual sessions
      }));

    // Department training stats
    const departments = [...new Set(sessions.map(s => s.department).filter(Boolean))];
    const trainingByDepartment = departments.map(dept => ({
      department: dept || 'Unknown',
      totalSessions: sessions.filter(s => s.department === dept).length,
      completedSessions: sessions.filter(s => s.department === dept && s.status === 'Completed').length,
      totalEmployees: 10, // Mock data
      trainedEmployees: 8, // Mock data
      certifications: certifications.filter(c => c.category === dept).length
    }));

    // Monthly trends (last 6 months)
    const monthlyTrends = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      return {
        month: monthName,
        sessions: Math.floor(Math.random() * 10) + 3,
        attendees: Math.floor(Math.random() * 50) + 20,
        completions: Math.floor(Math.random() * 45) + 15
      };
    }).reverse();

    // Certification categories
    const categoryStats = DEFAULT_TRAINING_CATEGORIES.map(category => {
      const count = certifications.filter(c => c.category === category).length;
      return {
        category,
        count,
        percentage: totalCertifications > 0 ? (count / totalCertifications) * 100 : 0
      };
    });

    return {
      totalSessions,
      completedSessions,
      upcomingSessions,
      cancelledSessions,
      totalAttendees,
      averageAttendance,
      totalCertifications,
      validCertifications,
      expiredCertifications,
      pendingCertifications,
      expiringThisMonth,
      topTrainers,
      trainingByDepartment,
      monthlyTrainingTrends: monthlyTrends,
      certificationsByCategory: categoryStats
    };
  }

  // Alert Methods
  async getAllAlerts(): Promise<TrainingAlert[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const alerts = JSON.parse(localStorage.getItem(this.storageKeys.alerts) || '[]');
        resolve(alerts);
      }, 100);
    });
  }

  async markAlertAsRead(id: string): Promise<void> {
    const alerts = await this.getAllAlerts();
    const index = alerts.findIndex(alert => alert.id === id);
    
    if (index !== -1) {
      alerts[index].isRead = true;
      localStorage.setItem(this.storageKeys.alerts, JSON.stringify(alerts));
    }
  }

  // Utility Methods
  async getEmployeeOptions(): Promise<{ id: string; name: string; department: string }[]> {
    // Mock employee data - in real app, this would come from employee service
    return [
      { id: 'emp-001', name: 'Dr. Ahmed Hassan', department: 'Reproduction Lab' },
      { id: 'emp-002', name: 'Sarah Al-Mahmoud', department: 'Laboratory' },
      { id: 'emp-003', name: 'Mohammed Abdullah', department: 'Quality Assurance' },
      { id: 'emp-004', name: 'Fatima Al-Zahra', department: 'Project Management' },
      { id: 'emp-005', name: 'Omar Al-Rashid', department: 'HR' },
      { id: 'emp-006', name: 'Aisha Ibrahim', department: 'Administration' },
      { id: 'emp-007', name: 'Noura Al-Saud', department: 'Finance' },
      { id: 'emp-008', name: 'Khalid Al-Othman', department: 'IT' },
      { id: 'emp-009', name: 'Mariam Al-Harbi', department: 'Operations' },
      { id: 'emp-010', name: 'Khalid Al-Mansour', department: 'Laboratory' }
    ];
  }

  async getDepartmentOptions(): Promise<string[]> {
    return [
      'Reproduction Lab',
      'Laboratory',
      'Quality Assurance',
      'Project Management',
      'HR',
      'Administration',
      'Finance',
      'IT',
      'Operations',
      'Safety',
      'Training & Development'
    ];
  }
}

export const trainingService = new TrainingService(); 