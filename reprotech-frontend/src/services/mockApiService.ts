// Enhanced Mock API Service with all module endpoints
class MockApiService {
  private delay = 500; // Simulate network delay

  private async simulateDelay() {
    return new Promise(resolve => setTimeout(resolve, this.delay));
  }

  private generateId() {
    return Math.random().toString(36).substr(2, 9);
  }

  // ============================================================================
  // ANIMAL MANAGEMENT MOCK DATA
  // ============================================================================

  private mockAnimals = [
    {
      id: '1',
      name: 'Bella',
      animalID: 'RT-C-001',
      internalNumber: 'C001',
      species: 'CAMEL',
      breed: 'Dromedary',
      sex: 'FEMALE',
      role: 'DONOR',
      birthDate: '2020-03-15',
      age: '4 years',
      weight: 450.5,
      status: 'ACTIVE',
      customer: {
        id: '1',
        name: 'Al-Rashid Farm',
        customerId: 'CLM001'
      }
    },
    {
      id: '2',
      name: 'Luna',
      animalID: 'RT-C-002',
      internalNumber: 'C002',
      species: 'CAMEL',
      breed: 'Dromedary',
      sex: 'FEMALE',
      role: 'RECIPIENT',
      birthDate: '2019-07-22',
      age: '5 years',
      weight: 420.0,
      status: 'ACTIVE',
      customer: {
        id: '1',
        name: 'Al-Rashid Farm',
        customerId: 'CLM001'
      }
    }
  ];

  private mockCustomers = [
    {
      id: '1',
      name: 'Al-Rashid Farm',
      customerId: 'CLM001',
      email: 'info@alrashid.com',
      phone: '+966-50-123-4567',
      city: 'Riyadh',
      country: 'Saudi Arabia',
      farmType: 'large',
      status: 'ACTIVE',
      animalsCount: 2
    },
    {
      id: '2',
      name: 'Desert Oasis Ranch',
      customerId: 'CLM002',
      email: 'contact@desertoasis.com',
      phone: '+966-50-987-6543',
      city: 'Jeddah',
      country: 'Saudi Arabia',
      farmType: 'medium',
      status: 'ACTIVE',
      animalsCount: 0
    }
  ];

  // ============================================================================
  // REPRODUCTION MODULE MOCK DATA
  // ============================================================================

  private mockUltrasoundExams = [
    {
      id: '1',
      animalId: '1',
      examDate: '2025-01-15',
      examType: 'FOLLICLE_MONITORING',
      leftOvaryFollicles: 8,
      rightOvaryFollicles: 6,
      leftCL: true,
      rightCL: false,
      uterineStatus: 'GOOD',
      breedingReadiness: 'READY'
    }
  ];

  private mockBreedings = [
    {
      id: '1',
      animalId: '1',
      breedingDate: '2025-01-16',
      method: 'AI',
      sireId: 'SIRE-001',
      status: 'COMPLETED'
    }
  ];

  private mockFlushingSessions = [
    {
      id: '1',
      donorId: '1',
      sireId: 'SIRE-001',
      sessionDate: '2025-01-20',
      embryosRecovered: 12,
      viableEmbryos: 8,
      status: 'COMPLETED'
    }
  ];

  private mockEmbryoTransfers = [
    {
      id: '1',
      embryoId: 'EMB-001',
      recipientId: '2',
      transferDate: '2025-01-25',
      embryoGrade: 'AA',
      status: 'COMPLETED'
    }
  ];

  // ============================================================================
  // ART MODULE MOCK DATA
  // ============================================================================

  private mockFertilizationSessions = [
    {
      id: '1',
      sessionType: 'IVF',
      donorId: '1',
      sireId: 'SIRE-001',
      sessionDate: '2025-01-18',
      oocytesCollected: 15,
      embryosCreated: 8,
      status: 'COMPLETED'
    }
  ];

  private mockSemenCollections = [
    {
      id: '1',
      animalId: 'SIRE-001',
      collectionDate: '2025-01-10',
      volume: 5.2,
      concentration: 1200000000,
      motility: 85,
      status: 'COMPLETED'
    }
  ];

  // ============================================================================
  // LABORATORY MODULE MOCK DATA
  // ============================================================================

  private mockLaboratoryTests = [
    {
      id: '1',
      testId: 'LAB-001',
      testType: 'BLOOD',
      sampleId: 'SMPL-001',
      animalId: '1',
      status: 'COMPLETED',
      requestedDate: '2025-01-15',
      completedDate: '2025-01-16'
    }
  ];

  private mockSamples = [
    {
      id: '1',
      sampleId: 'SMPL-001',
      animalId: '1',
      sampleType: 'BLOOD',
      collectionDate: '2025-01-15',
      status: 'PROCESSED',
      location: 'Laboratory'
    }
  ];

  // ============================================================================
  // ANIMAL MANAGEMENT API
  // ============================================================================

  async getAnimals(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockAnimals,
      total: this.mockAnimals.length
    };
  }

  async getAnimal(id: string) {
    await this.simulateDelay();
    const animal = this.mockAnimals.find(a => a.id === id);
    return {
      success: true,
      data: animal
    };
  }

  async createAnimal(data: any) {
    await this.simulateDelay();
    const newAnimal = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockAnimals.push(newAnimal);
    return {
      success: true,
      data: newAnimal
    };
  }

  async updateAnimal(id: string, data: any) {
    await this.simulateDelay();
    const index = this.mockAnimals.findIndex(a => a.id === id);
    if (index !== -1) {
      this.mockAnimals[index] = { ...this.mockAnimals[index], ...data };
      return {
        success: true,
        data: this.mockAnimals[index]
      };
    }
    throw new Error('Animal not found');
  }

  async deleteAnimal(id: string) {
    await this.simulateDelay();
    const index = this.mockAnimals.findIndex(a => a.id === id);
    if (index !== -1) {
      this.mockAnimals.splice(index, 1);
      return {
        success: true,
        message: 'Animal deleted successfully'
      };
    }
    throw new Error('Animal not found');
  }

  async getAnimalStats() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        totalAnimals: this.mockAnimals.length,
        activeAnimals: this.mockAnimals.filter(a => a.status === 'ACTIVE').length,
        speciesDistribution: {
          CAMEL: this.mockAnimals.filter(a => a.species === 'CAMEL').length
        },
        genderDistribution: {
          MALE: this.mockAnimals.filter(a => a.sex === 'MALE').length,
          FEMALE: this.mockAnimals.filter(a => a.sex === 'FEMALE').length
        }
      }
    };
  }

  // ============================================================================
  // CUSTOMER MANAGEMENT API
  // ============================================================================

  async getCustomers(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockCustomers,
      total: this.mockCustomers.length
    };
  }

  async getCustomer(id: string) {
    await this.simulateDelay();
    const customer = this.mockCustomers.find(c => c.id === id);
    return {
      success: true,
      data: customer
    };
  }

  async createCustomer(data: any) {
    await this.simulateDelay();
    const newCustomer = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockCustomers.push(newCustomer);
    return {
      success: true,
      data: newCustomer
    };
  }

  async updateCustomer(id: string, data: any) {
    await this.simulateDelay();
    const index = this.mockCustomers.findIndex(c => c.id === id);
    if (index !== -1) {
      this.mockCustomers[index] = { ...this.mockCustomers[index], ...data };
      return {
        success: true,
        data: this.mockCustomers[index]
      };
    }
    throw new Error('Customer not found');
  }

  async deleteCustomer(id: string) {
    await this.simulateDelay();
    const index = this.mockCustomers.findIndex(c => c.id === id);
    if (index !== -1) {
      this.mockCustomers.splice(index, 1);
      return {
        success: true,
        message: 'Customer deleted successfully'
      };
    }
    throw new Error('Customer not found');
  }

  async getCustomerStats() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        totalCustomers: this.mockCustomers.length,
        activeCustomers: this.mockCustomers.filter(c => c.status === 'ACTIVE').length,
        totalAnimals: this.mockAnimals.length
      }
    };
  }

  async getCustomerAnimals(id: string) {
    await this.simulateDelay();
    const animals = this.mockAnimals.filter(a => a.customer?.id === id);
    return {
      success: true,
      data: animals
    };
  }

  // ============================================================================
  // REPRODUCTION MODULE API
  // ============================================================================

  async getReproductionHealth() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        status: 'OK',
        module: 'reproduction',
        submodules: ['ultrasound', 'breeding', 'flushing', 'embryo-transfer'],
        timestamp: new Date().toISOString()
      }
    };
  }

  async getReproductionWorkflow(animalId: string) {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        animalId,
        workflow: {
          currentPhase: 'SYNCHRONIZATION',
          nextEvent: 'ULTRASOUND',
          scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          progress: 25
        }
      }
    };
  }

  // Ultrasound
  async getUltrasoundExams(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockUltrasoundExams,
      total: this.mockUltrasoundExams.length
    };
  }

  async createUltrasoundExam(data: any) {
    await this.simulateDelay();
    const newExam = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockUltrasoundExams.push(newExam);
    return {
      success: true,
      data: newExam
    };
  }

  // Breeding
  async getBreedings(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockBreedings,
      total: this.mockBreedings.length
    };
  }

  async createBreeding(data: any) {
    await this.simulateDelay();
    const newBreeding = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockBreedings.push(newBreeding);
    return {
      success: true,
      data: newBreeding
    };
  }

  // Flushing
  async getFlushingSessions(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockFlushingSessions,
      total: this.mockFlushingSessions.length
    };
  }

  async createFlushingSession(data: any) {
    await this.simulateDelay();
    const newSession = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockFlushingSessions.push(newSession);
    return {
      success: true,
      data: newSession
    };
  }

  // Embryo Transfer
  async getEmbryoTransfers(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockEmbryoTransfers,
      total: this.mockEmbryoTransfers.length
    };
  }

  async createEmbryoTransfer(data: any) {
    await this.simulateDelay();
    const newTransfer = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockEmbryoTransfers.push(newTransfer);
    return {
      success: true,
      data: newTransfer
    };
  }

  // ============================================================================
  // ART MODULE API
  // ============================================================================

  // Fertilization (IVF/ICSI)
  async getFertilizationSessions(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockFertilizationSessions,
      total: this.mockFertilizationSessions.length
    };
  }

  async createFertilizationSession(data: any) {
    await this.simulateDelay();
    const newSession = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockFertilizationSessions.push(newSession);
    return {
      success: true,
      data: newSession
    };
  }

  async getIVFSessions() {
    await this.simulateDelay();
    const ivfSessions = this.mockFertilizationSessions.filter(s => s.sessionType === 'IVF');
    return {
      success: true,
      data: ivfSessions
    };
  }

  async getICSISessions() {
    await this.simulateDelay();
    const icsiSessions = this.mockFertilizationSessions.filter(s => s.sessionType === 'ICSI');
    return {
      success: true,
      data: icsiSessions
    };
  }

  // Semen Management
  async getSemenCollections(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockSemenCollections,
      total: this.mockSemenCollections.length
    };
  }

  async createSemenCollection(data: any) {
    await this.simulateDelay();
    const newCollection = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockSemenCollections.push(newCollection);
    return {
      success: true,
      data: newCollection
    };
  }

  async getSemenAnalysis(id: string) {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        id,
        analysis: {
          volume: 5.2,
          concentration: 1200000000,
          motility: 85,
          morphology: 90
        }
      }
    };
  }

  async createSemenAnalysis(data: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        id: this.generateId(),
        ...data,
        createdAt: new Date().toISOString()
      }
    };
  }

  async getSemenSorting(id: string) {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        id,
        sorting: {
          method: 'FLOW_CYTOMETRY',
          xSperm: 45,
          ySperm: 55,
          purity: 95
        }
      }
    };
  }

  async createSemenSorting(data: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        id: this.generateId(),
        ...data,
        createdAt: new Date().toISOString()
      }
    };
  }

  // ============================================================================
  // LABORATORY MODULE API
  // ============================================================================

  async getLaboratoryTests(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockLaboratoryTests,
      total: this.mockLaboratoryTests.length
    };
  }

  async createLaboratoryTest(data: any) {
    await this.simulateDelay();
    const newTest = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockLaboratoryTests.push(newTest);
    return {
      success: true,
      data: newTest
    };
  }

  async getLaboratoryStats() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        totalTests: this.mockLaboratoryTests.length,
        pendingTests: this.mockLaboratoryTests.filter(t => t.status === 'PENDING').length,
        completedTests: this.mockLaboratoryTests.filter(t => t.status === 'COMPLETED').length,
        averageTurnaround: 18.5
      }
    };
  }

  // Sample Management Integration
  async getSamples(params?: any) {
    await this.simulateDelay();
    return {
      success: true,
      data: this.mockSamples,
      total: this.mockSamples.length
    };
  }

  async getSample(id: string) {
    await this.simulateDelay();
    const sample = this.mockSamples.find(s => s.id === id);
    return {
      success: true,
      data: sample
    };
  }

  async createSample(data: any) {
    await this.simulateDelay();
    const newSample = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };
    this.mockSamples.push(newSample);
    return {
      success: true,
      data: newSample
    };
  }

  async getEquipmentStatus() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        equipment: [
          {
            id: 'equipment-1',
            name: 'Microscope',
            status: 'ONLINE',
            lastMaintenance: '2025-01-15'
          },
          {
            id: 'equipment-2',
            name: 'Centrifuge',
            status: 'ONLINE',
            lastMaintenance: '2025-01-10'
          }
        ]
      }
    };
  }

  // ============================================================================
  // AUTHENTICATION API
  // ============================================================================

  async login(credentials: { email: string; password: string }) {
    await this.simulateDelay();
    if (credentials.email === 'admin@reprotech.com' && credentials.password === 'admin123') {
      return {
        success: true,
        data: {
          token: 'mock-jwt-token',
          user: {
            id: '1',
            email: credentials.email,
            name: 'Admin User',
            role: 'ADMIN'
          }
        }
      };
    }
    throw new Error('Invalid credentials');
  }

  async logout() {
    await this.simulateDelay();
    return {
      success: true,
      message: 'Logged out successfully'
    };
  }

  async refreshToken() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        token: 'new-mock-jwt-token'
      }
    };
  }

  // ============================================================================
  // HEALTH CHECK
  // ============================================================================

  async getHealth() {
    await this.simulateDelay();
    return {
      success: true,
      data: {
        status: 'OK',
        timestamp: new Date().toISOString(),
        environment: 'development',
        version: '3.0.0',
        modules: [
          'customers', 
          'animals', 
          'reproduction', 
          'ultrasound', 
          'flushing',
          'fertilization',
          'semen-management',
          'laboratory',
          'all-modules-active'
        ],
        database: 'MOCK'
      }
    };
  }
}

// Create singleton instance
const mockApiService = new MockApiService();
export default mockApiService; 
