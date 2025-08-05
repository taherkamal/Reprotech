import realApiService from './realApiService';
import { RecipientRecord } from '../modules/embryo-transfer/types/transferTypes';

export interface UltrasoundRecipientData {
  id: string;
  animalId: string;
  animalName: string;
  animalInternalNumber: string;
  examDate: string;
  technician: string;
  yard: string;
  leftOvaryCL: boolean;
  leftOvaryDiameters: string;
  rightOvaryCL: boolean;
  rightOvaryDiameters: string;
  uterus: string;
  reproductiveStatus: string;
  injection: string;
  injectionStatus: string;
  injectionTechnician: string;
  bodyConditionScore: number;
  nextExamDate: string;
  nextScanType: string;
  notes: string;
  animal?: {
    id: string;
    name: string;
    species: string;
    breed: string;
    age: number;
    weight: number;
    customer?: {
      id: string;
      name: string;
    };
  };
}

export class UltrasoundRecipientService {
  /**
   * Fetch ultrasound data and convert to recipient records
   */
  async getRecipientsFromUltrasound(): Promise<RecipientRecord[]> {
    try {
      // Fetch ultrasound exams that are synchronized and ready for transfer
      const response = await realApiService.get('/ultrasound/exams', {
        reproductiveStatus: 'SYNCHRONIZED',
        leftOvaryCL: true,
        uterus: 'GOOD_UTERINE_TONE'
      });
      
      if (!response || !response.data) {
        console.warn('No ultrasound data available, using mock data');
        return this.generateMockRecipients();
      }
      
      // Convert ultrasound data to recipient records
      const recipients: RecipientRecord[] = response.data.map((exam: UltrasoundRecipientData) => ({
        id: exam.id,
        animalId: exam.animalId,
        animalName: exam.animalName || exam.animal?.name || 'Unknown',
        animalInternalNumber: exam.animalInternalNumber || exam.animal?.internalNumber || 'N/A',
        species: exam.animal?.species || 'CAMEL',
        breed: exam.animal?.breed || 'Unknown',
        age: exam.animal?.age || 0,
        weight: exam.animal?.weight || 0,
        synchronizationProtocol: exam.injection || 'PGF2α',
        synchronizationDate: exam.examDate,
        lastUltrasoundDate: exam.examDate,
        leftOvaryCL: exam.leftOvaryCL,
        leftOvaryDiameters: exam.leftOvaryDiameters,
        rightOvaryCL: exam.rightOvaryCL,
        rightOvaryDiameters: exam.rightOvaryDiameters,
        uterus: exam.uterus,
        reproductiveStatus: exam.reproductiveStatus,
        bodyConditionScore: exam.bodyConditionScore,
        nextExamDate: exam.nextExamDate,
        technician: exam.technician,
        yard: exam.yard,
        status: this.determineRecipientStatus(exam),
        priority: this.calculatePriority(exam),
        notes: exam.notes || '',
        customerId: exam.animal?.customerId || '',
        customerName: exam.animal?.customer?.name || 'Unknown'
      }));
      
      return recipients;
    } catch (error) {
      console.error('Error fetching ultrasound recipients:', error);
      console.warn('Falling back to mock data');
      return this.generateMockRecipients();
    }
  }

  /**
   * Calculate readiness score based on ultrasound findings
   */
  private static calculateReadinessScore(
    exam: UltrasoundRecipientData, 
    leftFollicles: number[], 
    rightFollicles: number[]
  ): number {
    let score = 70; // Base score

    // Uterine tone assessment
    if (exam.uterus.includes('EXCELLENT')) score += 15;
    else if (exam.uterus.includes('GOOD')) score += 10;
    else if (exam.uterus.includes('FAIR')) score += 5;

    // Corpus luteum presence (indicates proper cycle)
    if (exam.leftOvaryCL || exam.rightOvaryCL) score += 10;

    // Follicle development assessment
    const allFollicles = [...leftFollicles, ...rightFollicles];
    const dominantFollicles = allFollicles.filter(f => f >= 10).length;
    if (dominantFollicles >= 2) score += 10;
    else if (dominantFollicles >= 1) score += 5;

    // Body condition score
    if (exam.bodyConditionScore >= 7) score += 5;
    else if (exam.bodyConditionScore >= 5) score += 2;

    // Synchronization status
    if (exam.reproductiveStatus === 'SYNCHRONIZED') score += 10;

    return Math.min(100, score);
  }

  /**
   * Map injection type to synchronization protocol
   */
  private static mapInjectionToProtocol(injection: string): string {
    const protocolMap: Record<string, string> = {
      'PGF2α': 'PGF2α',
      'CIDR': 'CIDR-PGF',
      'Ovsynch': 'Ovsynch',
      'CoSynch': 'CoSynch',
      'Natural Cycle': 'Natural Cycle',
      'CIDR-PGF': 'CIDR-PGF'
    };
    return protocolMap[injection] || 'Unknown Protocol';
  }

  /**
   * Map uterine tone to health status
   */
  private static mapUterusToHealthStatus(uterus: string): 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' {
    if (uterus.includes('EXCELLENT')) return 'EXCELLENT';
    if (uterus.includes('GOOD')) return 'GOOD';
    if (uterus.includes('FAIR')) return 'FAIR';
    return 'POOR';
  }

  /**
   * Generate mock recipient data when ultrasound data is not available
   */
  generateMockRecipients(): RecipientRecord[] {
    const breeds = ['Holstein', 'Angus', 'Jersey', 'Simmental', 'Charolais', 'Limousin'];
    const protocols = ['CIDR-PGF', 'Ovsynch', 'CoSynch', 'Natural Cycle'];
    
    return Array.from({ length: 8 }, (_, i) => ({
      id: `REC-${(i + 1).toString().padStart(3, '0')}`,
      animalId: `AN-RT-R-${(i + 1).toString().padStart(3, '0')}`,
      name: `Recipient ${i + 1}`,
      species: 'BOVINE' as const,
      breed: breeds[Math.floor(Math.random() * breeds.length)],
      age: Math.floor(Math.random() * 6) + 2,
      weight: Math.floor(Math.random() * 200) + 400,
      bodyConditionScore: Math.floor(Math.random() * 4) + 5,
      
      // Enhanced recipient tracking
      internalNumber: `INT-2025-${(i + 1).toString().padStart(4, '0')}`,
      role: 'RECIPIENT' as const,
      branchId: 'br1',
      branchName: 'Main Branch',
      
      // Reproductive History
      totalTransfers: Math.floor(Math.random() * 8),
      successfulPregnancies: Math.floor(Math.random() * 6),
      pregnancyRate: Math.floor(Math.random() * 40) + 60,
      lastTransferDate: Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : undefined,
      lastCalvingDate: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : undefined,
      
      // Current Status
      currentStatus: 'READY' as const,
      synchronizationProtocol: protocols[Math.floor(Math.random() * protocols.length)],
      synchronizationDay: Math.floor(Math.random() * 3) + 7,
      readinessScore: Math.floor(Math.random() * 30) + 70,
      
      // Embryo Assignment
      assignedToEmbryo: false,
      assignedEmbryoId: undefined,
      assignmentDate: undefined,
      
      // Health Metrics
      healthStatus: ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'][Math.floor(Math.random() * 4)] as any,
      lastVetCheck: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
      vaccinations: ['FMD', 'RVF', 'LSD'].slice(0, Math.floor(Math.random() * 3) + 1),
      currentMedications: Math.random() > 0.7 ? ['Progesterone', 'Antibiotics'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
      
      // Location & Management
      currentLocation: `Barn ${Math.floor(Math.random() * 5) + 1}`,
      owner: `Customer ${Math.floor(Math.random() * 10) + 1}`,
      manager: ['Dr. Sarah Ahmed', 'Dr. Ahmad Ali', 'Dr. Fatima Hassan'][Math.floor(Math.random() * 3)],
      
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    }));
  }

  /**
   * Determine recipient status based on ultrasound data
   */
  private determineRecipientStatus(exam: UltrasoundRecipientData): string {
    if (exam.reproductiveStatus === 'SYNCHRONIZED' && exam.leftOvaryCL) {
      return 'READY';
    } else if (exam.reproductiveStatus === 'SYNCHRONIZED') {
      return 'SYNCHRONIZED';
    } else {
      return 'NOT_READY';
    }
  }

  /**
   * Calculate priority based on ultrasound findings
   */
  private calculatePriority(exam: UltrasoundRecipientData): 'HIGH' | 'MEDIUM' | 'LOW' {
    let score = 0;
    
    if (exam.leftOvaryCL) score += 3;
    if (exam.uterus.includes('GOOD')) score += 2;
    if (exam.bodyConditionScore >= 7) score += 1;
    if (exam.reproductiveStatus === 'SYNCHRONIZED') score += 2;
    
    if (score >= 6) return 'HIGH';
    if (score >= 4) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Generate fallback recipient data when ultrasound data is not available
   */
  private static generateFallbackRecipients(): RecipientRecord[] {
    const breeds = ['Holstein', 'Angus', 'Jersey', 'Simmental', 'Charolais', 'Limousin'];
    const protocols = ['CIDR-PGF', 'Ovsynch', 'CoSynch', 'Natural Cycle'];
    
    return Array.from({ length: 8 }, (_, i) => ({
      id: `REC-${(i + 1).toString().padStart(3, '0')}`,
      animalId: `AN-RT-R-${(i + 1).toString().padStart(3, '0')}`,
      name: `Recipient ${i + 1}`,
      species: 'BOVINE' as const,
      breed: breeds[Math.floor(Math.random() * breeds.length)],
      age: Math.floor(Math.random() * 6) + 2,
      weight: Math.floor(Math.random() * 200) + 400,
      bodyConditionScore: Math.floor(Math.random() * 4) + 5,
      
      // Enhanced recipient tracking
      internalNumber: `INT-2025-${(i + 1).toString().padStart(4, '0')}`,
      role: 'RECIPIENT' as const,
      branchId: 'br1',
      branchName: 'Main Branch',
      
      // Reproductive History
      totalTransfers: Math.floor(Math.random() * 8),
      successfulPregnancies: Math.floor(Math.random() * 6),
      pregnancyRate: Math.floor(Math.random() * 40) + 60,
      lastTransferDate: Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : undefined,
      lastCalvingDate: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : undefined,
      
      // Current Status
      currentStatus: 'READY' as const,
      synchronizationProtocol: protocols[Math.floor(Math.random() * protocols.length)],
      synchronizationDay: Math.floor(Math.random() * 3) + 7,
      readinessScore: Math.floor(Math.random() * 30) + 70,
      
      // Embryo Assignment
      assignedToEmbryo: false,
      assignedEmbryoId: undefined,
      assignmentDate: undefined,
      
      // Health Metrics
      healthStatus: ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'][Math.floor(Math.random() * 4)] as any,
      lastVetCheck: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
      vaccinations: ['FMD', 'RVF', 'LSD'].slice(0, Math.floor(Math.random() * 3) + 1),
      currentMedications: Math.random() > 0.7 ? ['Progesterone', 'Antibiotics'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
      
      // Location & Management
      currentLocation: `Barn ${Math.floor(Math.random() * 5) + 1}`,
      owner: `Customer ${Math.floor(Math.random() * 10) + 1}`,
      manager: ['Dr. Sarah Ahmed', 'Dr. Ahmad Ali', 'Dr. Fatima Hassan'][Math.floor(Math.random() * 3)],
      
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    }));
  }
} 
