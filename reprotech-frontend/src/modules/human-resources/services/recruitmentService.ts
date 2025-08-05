import {
  Candidate,
  CandidateStatus,
  OnboardingStatus,
  Interview,
  InterviewType,
  InterviewStatus,
  OfferDetails,
  OnboardingChecklistItem,
  RecruitmentDashboardStats,
  RecruitmentFilters,
  NewCandidateForm,
  InterviewScheduleForm,
  OfferLetterForm,
  DEFAULT_ONBOARDING_CHECKLIST,
  RecruitmentMetrics
} from '../types/recruitmentTypes';

class RecruitmentService {
  private readonly CANDIDATES_KEY = 'reprotech_candidates';
  private readonly INTERVIEWS_KEY = 'reprotech_interviews';
  private readonly OFFERS_KEY = 'reprotech_offers';

  // Helper method to generate unique IDs
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Helper method to generate offer codes
  private generateOfferCode(): string {
    const prefix = 'OFF';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 999).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  }

  // Helper method to format date
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // Storage operations
  private getCandidatesFromStorage(): Candidate[] {
    const candidates = localStorage.getItem(this.CANDIDATES_KEY);
    return candidates ? JSON.parse(candidates) : this.generateMockCandidates();
  }

  private saveCandidatesToStorage(candidates: Candidate[]): void {
    localStorage.setItem(this.CANDIDATES_KEY, JSON.stringify(candidates));
  }

  private getInterviewsFromStorage(): Interview[] {
    const interviews = localStorage.getItem(this.INTERVIEWS_KEY);
    return interviews ? JSON.parse(interviews) : this.generateMockInterviews();
  }

  private saveInterviewsToStorage(interviews: Interview[]): void {
    localStorage.setItem(this.INTERVIEWS_KEY, JSON.stringify(interviews));
  }

  private getOffersFromStorage(): OfferDetails[] {
    const offers = localStorage.getItem(this.OFFERS_KEY);
    return offers ? JSON.parse(offers) : [];
  }

  private saveOffersToStorage(offers: OfferDetails[]): void {
    localStorage.setItem(this.OFFERS_KEY, JSON.stringify(offers));
  }

  // Mock data generation
  private generateMockCandidates(): Candidate[] {
    const mockCandidates: Candidate[] = [
      {
        id: '1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@email.com',
        phone: '+1-234-567-8901',
        position: 'Veterinarian',
        department: 'Clinical',
        status: 'Interview Scheduled',
        resumeUrl: 'https://example.com/resume1.pdf',
        applicationDate: '2024-01-15',
        interviewDate: '2024-01-20',
        interviewer: 'Dr. Ahmed Hassan',
        notes: 'Excellent background in reproductive medicine',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-18T14:30:00Z'
      },
      {
        id: '2',
        name: 'Michael Chen',
        email: 'michael.chen@email.com',
        phone: '+1-234-567-8902',
        position: 'Lab Technician',
        department: 'Laboratory',
        status: 'Offered',
        resumeUrl: 'https://example.com/resume2.pdf',
        applicationDate: '2024-01-10',
        interviewDate: '2024-01-15',
        interviewer: 'Dr. Fatima Al-Rashid',
        interviewNotes: 'Strong technical skills, good cultural fit',
        salary: 45000,
        startDate: '2024-02-01',
        notes: 'Specializes in embryology',
        createdAt: '2024-01-10T09:00:00Z',
        updatedAt: '2024-01-19T11:15:00Z'
      },
      {
        id: '3',
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@email.com',
        phone: '+1-234-567-8903',
        position: 'Research Scientist',
        department: 'Research',
        status: 'Hired',
        resumeUrl: 'https://example.com/resume3.pdf',
        applicationDate: '2024-01-05',
        interviewDate: '2024-01-12',
        interviewer: 'Dr. Omar Al-Mahmoud',
        interviewNotes: 'PhD in Animal Genetics, published researcher',
        salary: 75000,
        startDate: '2024-01-25',
        onboardingStatus: 'In Progress',
        notes: 'Expertise in genomic analysis',
        createdAt: '2024-01-05T08:30:00Z',
        updatedAt: '2024-01-25T10:00:00Z'
      },
      {
        id: '4',
        name: 'Ahmed Al-Khouri',
        email: 'ahmed.alkhouri@email.com',
        phone: '+966-50-123-4567',
        position: 'Animal Technician',
        department: 'Animal Care',
        status: 'Applied',
        resumeUrl: 'https://example.com/resume4.pdf',
        applicationDate: '2024-01-20',
        notes: 'Local candidate with camel handling experience',
        createdAt: '2024-01-20T12:00:00Z',
        updatedAt: '2024-01-20T12:00:00Z'
      },
      {
        id: '5',
        name: 'Lisa Thompson',
        email: 'lisa.thompson@email.com',
        phone: '+1-234-567-8905',
        position: 'Data Analyst',
        department: 'IT',
        status: 'Rejected',
        resumeUrl: 'https://example.com/resume5.pdf',
        applicationDate: '2024-01-08',
        interviewDate: '2024-01-14',
        interviewer: 'Dr. Khalid Al-Rashid',
        interviewNotes: 'Good technical skills but lacks domain knowledge',
        notes: 'Insufficient experience in biological data analysis',
        createdAt: '2024-01-08T11:30:00Z',
        updatedAt: '2024-01-16T09:45:00Z'
      }
    ];

    // Generate onboarding checklist for hired candidates
    mockCandidates.forEach(candidate => {
      if (candidate.status === 'Hired' && candidate.onboardingStatus) {
        candidate.onboardingProgress = DEFAULT_ONBOARDING_CHECKLIST.map(item => ({
          ...item,
          id: this.generateId(),
          completed: Math.random() > 0.6, // Random completion status
          completedAt: Math.random() > 0.6 ? this.formatDate(new Date()) : undefined,
          completedBy: Math.random() > 0.6 ? 'HR Team' : undefined
        }));
      }
    });

    this.saveCandidatesToStorage(mockCandidates);
    return mockCandidates;
  }

  private generateMockInterviews(): Interview[] {
    const mockInterviews: Interview[] = [
      {
        id: '1',
        candidateId: '1',
        candidateName: 'Sarah Johnson',
        position: 'Veterinarian',
        scheduledDate: '2024-01-20',
        scheduledTime: '14:00',
        duration: 60,
        interviewer: 'Dr. Ahmed Hassan',
        interviewerEmail: 'ahmed.hassan@reprotech.com',
        type: 'In-Person',
        location: 'Conference Room A',
        status: 'Scheduled',
        notes: 'Focus on reproductive medicine experience',
        createdAt: '2024-01-18T14:30:00Z',
        updatedAt: '2024-01-18T14:30:00Z'
      },
      {
        id: '2',
        candidateId: '2',
        candidateName: 'Michael Chen',
        position: 'Lab Technician',
        scheduledDate: '2024-01-15',
        scheduledTime: '10:00',
        duration: 45,
        interviewer: 'Dr. Fatima Al-Rashid',
        interviewerEmail: 'fatima.rashid@reprotech.com',
        type: 'Video Call',
        location: 'Online',
        meetingLink: 'https://meet.google.com/abc-def-ghi',
        status: 'Completed',
        feedback: 'Excellent technical knowledge and communication skills',
        rating: 9,
        notes: 'Recommended for hire',
        createdAt: '2024-01-12T09:00:00Z',
        updatedAt: '2024-01-15T11:00:00Z'
      }
    ];

    this.saveInterviewsToStorage(mockInterviews);
    return mockInterviews;
  }

  // Main service methods
  async getCandidates(filters?: RecruitmentFilters): Promise<Candidate[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        let candidates = this.getCandidatesFromStorage();

        if (filters) {
          candidates = candidates.filter(candidate => {
            if (filters.position && candidate.position !== filters.position) {
              return false;
            }
            if (filters.department && candidate.department !== filters.department) {
              return false;
            }
            if (filters.status && candidate.status !== filters.status) {
              return false;
            }
            if (filters.interviewer && candidate.interviewer !== filters.interviewer) {
              return false;
            }
            if (filters.dateRange) {
              const applicationDate = new Date(candidate.applicationDate);
              const startDate = new Date(filters.dateRange.start);
              const endDate = new Date(filters.dateRange.end);
              if (applicationDate < startDate || applicationDate > endDate) {
                return false;
              }
            }
            return true;
          });
        }

        resolve(candidates);
      }, 100);
    });
  }

  async getCandidateById(id: string): Promise<Candidate | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const candidate = candidates.find(c => c.id === id) || null;
        resolve(candidate);
      }, 100);
    });
  }

  async addCandidate(candidateData: NewCandidateForm): Promise<Candidate> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const newCandidate: Candidate = {
          id: this.generateId(),
          name: candidateData.name,
          email: candidateData.email,
          phone: candidateData.phone,
          position: candidateData.position,
          department: candidateData.department,
          status: 'Applied',
          resumeUrl: candidateData.resumeUrl,
          applicationDate: this.formatDate(new Date()),
          notes: candidateData.notes,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        candidates.push(newCandidate);
        this.saveCandidatesToStorage(candidates);
        resolve(newCandidate);
      }, 100);
    });
  }

  async updateCandidate(id: string, updates: Partial<Candidate>): Promise<Candidate | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const candidateIndex = candidates.findIndex(c => c.id === id);
        
        if (candidateIndex === -1) {
          resolve(null);
          return;
        }

        candidates[candidateIndex] = {
          ...candidates[candidateIndex],
          ...updates,
          updatedAt: new Date().toISOString()
        };

        this.saveCandidatesToStorage(candidates);
        resolve(candidates[candidateIndex]);
      }, 100);
    });
  }

  async updateCandidateStatus(id: string, status: CandidateStatus): Promise<Candidate | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const candidateIndex = candidates.findIndex(c => c.id === id);
        
        if (candidateIndex === -1) {
          resolve(null);
          return;
        }

        candidates[candidateIndex].status = status;
        candidates[candidateIndex].updatedAt = new Date().toISOString();

        // If status is 'Hired', initialize onboarding
        if (status === 'Hired') {
          candidates[candidateIndex].onboardingStatus = 'Pending';
          candidates[candidateIndex].onboardingProgress = DEFAULT_ONBOARDING_CHECKLIST.map(item => ({
            ...item,
            id: this.generateId(),
            completed: false
          }));
        }

        this.saveCandidatesToStorage(candidates);
        resolve(candidates[candidateIndex]);
      }, 100);
    });
  }

  async deleteCandidate(id: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const filteredCandidates = candidates.filter(c => c.id !== id);
        
        if (filteredCandidates.length === candidates.length) {
          resolve(false);
          return;
        }

        this.saveCandidatesToStorage(filteredCandidates);
        resolve(true);
      }, 100);
    });
  }

  // Interview management
  async getInterviews(): Promise<Interview[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const interviews = this.getInterviewsFromStorage();
        resolve(interviews);
      }, 100);
    });
  }

  async scheduleInterview(interviewData: InterviewScheduleForm): Promise<Interview> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const interviews = this.getInterviewsFromStorage();
        const candidates = this.getCandidatesFromStorage();
        
        const candidate = candidates.find(c => c.id === interviewData.candidateId);
        
        const newInterview: Interview = {
          id: this.generateId(),
          candidateId: interviewData.candidateId,
          candidateName: candidate?.name || 'Unknown',
          position: candidate?.position || 'Unknown',
          scheduledDate: interviewData.scheduledDate,
          scheduledTime: interviewData.scheduledTime,
          duration: interviewData.duration,
          interviewer: interviewData.interviewer,
          interviewerEmail: interviewData.interviewerEmail,
          type: interviewData.type,
          location: interviewData.location,
          meetingLink: interviewData.meetingLink,
          status: 'Scheduled',
          notes: interviewData.notes,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        interviews.push(newInterview);
        this.saveInterviewsToStorage(interviews);

        // Update candidate status
        if (candidate) {
          candidate.status = 'Interview Scheduled';
          candidate.interviewDate = `${interviewData.scheduledDate} ${interviewData.scheduledTime}`;
          candidate.interviewer = interviewData.interviewer;
          candidate.updatedAt = new Date().toISOString();
          this.saveCandidatesToStorage(candidates);
        }

        resolve(newInterview);
      }, 100);
    });
  }

  async updateInterviewStatus(id: string, status: InterviewStatus, feedback?: string, rating?: number): Promise<Interview | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const interviews = this.getInterviewsFromStorage();
        const interviewIndex = interviews.findIndex(i => i.id === id);
        
        if (interviewIndex === -1) {
          resolve(null);
          return;
        }

        interviews[interviewIndex].status = status;
        interviews[interviewIndex].updatedAt = new Date().toISOString();
        
        if (feedback) {
          interviews[interviewIndex].feedback = feedback;
        }
        if (rating) {
          interviews[interviewIndex].rating = rating;
        }

        this.saveInterviewsToStorage(interviews);

        // Update candidate status if interview is completed
        if (status === 'Completed') {
          const candidates = this.getCandidatesFromStorage();
          const candidateIndex = candidates.findIndex(c => c.id === interviews[interviewIndex].candidateId);
          if (candidateIndex !== -1) {
            candidates[candidateIndex].status = 'Interviewed';
            candidates[candidateIndex].interviewNotes = feedback;
            candidates[candidateIndex].updatedAt = new Date().toISOString();
            this.saveCandidatesToStorage(candidates);
          }
        }

        resolve(interviews[interviewIndex]);
      }, 100);
    });
  }

  // Offer management
  async generateOfferLetter(offerData: OfferLetterForm): Promise<OfferDetails> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const offers = this.getOffersFromStorage();
        const candidates = this.getCandidatesFromStorage();
        
        const newOffer: OfferDetails = {
          id: this.generateId(),
          candidateId: offerData.candidateId,
          offerCode: this.generateOfferCode(),
          salary: offerData.salary,
          currency: offerData.currency,
          startDate: offerData.startDate,
          benefits: offerData.benefits,
          terms: offerData.terms,
          validUntil: offerData.validUntil,
          status: 'Draft',
          generatedAt: new Date().toISOString()
        };

        offers.push(newOffer);
        this.saveOffersToStorage(offers);

        // Update candidate status and offer details
        const candidateIndex = candidates.findIndex(c => c.id === offerData.candidateId);
        if (candidateIndex !== -1) {
          candidates[candidateIndex].status = 'Offered';
          candidates[candidateIndex].offerDetails = newOffer;
          candidates[candidateIndex].salary = offerData.salary;
          candidates[candidateIndex].startDate = offerData.startDate;
          candidates[candidateIndex].updatedAt = new Date().toISOString();
          this.saveCandidatesToStorage(candidates);
        }

        resolve(newOffer);
      }, 100);
    });
  }

  async updateOfferStatus(id: string, status: OfferDetails['status']): Promise<OfferDetails | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const offers = this.getOffersFromStorage();
        const offerIndex = offers.findIndex(o => o.id === id);
        
        if (offerIndex === -1) {
          resolve(null);
          return;
        }

        offers[offerIndex].status = status;
        
        if (status === 'Accepted') {
          offers[offerIndex].acceptedAt = new Date().toISOString();
        }

        this.saveOffersToStorage(offers);
        resolve(offers[offerIndex]);
      }, 100);
    });
  }

  // Onboarding management
  async getOnboardingChecklist(candidateId: string): Promise<OnboardingChecklistItem[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const candidate = candidates.find(c => c.id === candidateId);
        
        if (!candidate || !candidate.onboardingProgress) {
          resolve([]);
          return;
        }

        resolve(candidate.onboardingProgress);
      }, 100);
    });
  }

  async updateOnboardingItem(candidateId: string, itemId: string, completed: boolean, notes?: string): Promise<OnboardingChecklistItem | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const candidateIndex = candidates.findIndex(c => c.id === candidateId);
        
        if (candidateIndex === -1 || !candidates[candidateIndex].onboardingProgress) {
          resolve(null);
          return;
        }

        const itemIndex = candidates[candidateIndex].onboardingProgress!.findIndex(item => item.id === itemId);
        if (itemIndex === -1) {
          resolve(null);
          return;
        }

        const item = candidates[candidateIndex].onboardingProgress![itemIndex];
        item.completed = completed;
        item.completedAt = completed ? new Date().toISOString() : undefined;
        item.completedBy = completed ? 'HR Team' : undefined;
        item.notes = notes;

        // Update onboarding status based on completion
        const progress = candidates[candidateIndex].onboardingProgress!;
        const completedCount = progress.filter(item => item.completed).length;
        const totalCount = progress.length;

        if (completedCount === 0) {
          candidates[candidateIndex].onboardingStatus = 'Pending';
        } else if (completedCount === totalCount) {
          candidates[candidateIndex].onboardingStatus = 'Completed';
        } else {
          candidates[candidateIndex].onboardingStatus = 'In Progress';
        }

        candidates[candidateIndex].updatedAt = new Date().toISOString();
        this.saveCandidatesToStorage(candidates);
        resolve(item);
      }, 100);
    });
  }

  // Dashboard and analytics
  async getDashboardStats(): Promise<RecruitmentDashboardStats> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const interviews = this.getInterviewsFromStorage();
        const offers = this.getOffersFromStorage();
        
        const now = new Date();
        const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const today = this.formatDate(now);

        // Basic stats
        const totalCandidates = candidates.length;
        const activeApplications = candidates.filter(c => 
          !['Hired', 'Rejected', 'Withdrawn'].includes(c.status)
        ).length;
        const hiredThisMonth = candidates.filter(c => 
          c.status === 'Hired' && new Date(c.updatedAt) >= thisMonth
        ).length;
        const interviewsToday = interviews.filter(i => 
          i.scheduledDate === today && i.status === 'Scheduled'
        ).length;
        const offersPending = offers.filter(o => 
          o.status === 'Sent'
        ).length;
        const onboardingInProgress = candidates.filter(c => 
          c.onboardingStatus === 'In Progress'
        ).length;

        // Status breakdown
        const statusCounts: { [key: string]: number } = {};
        candidates.forEach(c => {
          statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
        });

        const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
          status: status as CandidateStatus,
          count,
          percentage: (count / totalCandidates) * 100
        }));

        // Mock monthly hiring data
        const monthlyHiring = [
          { month: 'Jan', hired: 8, offers: 12 },
          { month: 'Feb', hired: 6, offers: 10 },
          { month: 'Mar', hired: 10, offers: 14 },
          { month: 'Apr', hired: 7, offers: 11 },
          { month: 'May', hired: 9, offers: 13 },
          { month: 'Jun', hired: 11, offers: 15 }
        ];

        // Position breakdown
        const positionCounts: { [key: string]: { total: number; hired: number } } = {};
        candidates.forEach(c => {
          if (!positionCounts[c.position]) {
            positionCounts[c.position] = { total: 0, hired: 0 };
          }
          positionCounts[c.position].total++;
          if (c.status === 'Hired') {
            positionCounts[c.position].hired++;
          }
        });

        const positionBreakdown = Object.entries(positionCounts).map(([position, counts]) => ({
          position,
          count: counts.total,
          hired: counts.hired
        }));

        const stats: RecruitmentDashboardStats = {
          totalCandidates,
          activeApplications,
          hiredThisMonth,
          interviewsToday,
          offersPending,
          onboardingInProgress,
          averageTimeToHire: 14, // Mock value
          statusBreakdown,
          monthlyHiring,
          positionBreakdown
        };

        resolve(stats);
      }, 100);
    });
  }

  async getRecruitmentMetrics(): Promise<RecruitmentMetrics> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const candidates = this.getCandidatesFromStorage();
        const interviews = this.getInterviewsFromStorage();
        
        const totalApplications = candidates.length;
        const hiredCount = candidates.filter(c => c.status === 'Hired').length;
        const conversionRate = (hiredCount / totalApplications) * 100;

        const metrics: RecruitmentMetrics = {
          totalApplications,
          conversionRate,
          averageTimeToHire: 14,
          costPerHire: 2500,
          sourceEffectiveness: [
            { source: 'Job Portal', applications: 45, hires: 12, conversion: 26.7 },
            { source: 'LinkedIn', applications: 32, hires: 8, conversion: 25.0 },
            { source: 'Referrals', applications: 18, hires: 7, conversion: 38.9 },
            { source: 'University', applications: 15, hires: 3, conversion: 20.0 }
          ],
          interviewMetrics: {
            totalInterviews: interviews.length,
            averageRating: 7.5,
            completionRate: 85.0
          }
        };

        resolve(metrics);
      }, 100);
    });
  }

  // Utility methods
  async getPositions(): Promise<string[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const positions = [
          'Veterinarian',
          'Lab Technician',
          'Research Scientist',
          'Animal Technician',
          'Data Analyst',
          'Embryologist',
          'Geneticist',
          'Clinical Coordinator',
          'Field Technician',
          'Quality Control Specialist'
        ];
        resolve(positions);
      }, 100);
    });
  }

  async getDepartments(): Promise<string[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const departments = [
          'Clinical',
          'Laboratory',
          'Research',
          'Animal Care',
          'IT',
          'Quality Assurance',
          'Administration',
          'Field Operations'
        ];
        resolve(departments);
      }, 100);
    });
  }

  async getInterviewers(): Promise<string[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const interviewers = [
          'Dr. Ahmed Hassan',
          'Dr. Fatima Al-Rashid',
          'Dr. Omar Al-Mahmoud',
          'Dr. Khalid Al-Rashid',
          'Dr. Nora Al-Zahra',
          'Dr. Hassan Al-Mansoori'
        ];
        resolve(interviewers);
      }, 100);
    });
  }
}

export const recruitmentService = new RecruitmentService();
export default recruitmentService; 