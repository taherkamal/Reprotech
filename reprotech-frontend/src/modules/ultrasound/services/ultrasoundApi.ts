import realApiService from '../../../services/realApiService';

export interface UltrasoundRecord {
  id: string;
  animalId: string;
  animalInternalNumber: string;
  animalName: string;
  examinationDate: string;
  examinationTime: string;
  examType?: string; // Add examType field
  
  // Ultrasonography Findings
  clLeft: boolean;
  clRight: boolean;
  follicularDiameterLeft: number;
  follicularDiameterRight: number;
  uterusStatus: string;
  uterineTone: string;
  uterineEdema: string;
  
  // Injection
  injectionMedication: string;
  injectionDosage: string;
  injectionRoute: string;
  injectionAdministeredBy: string;
  
  // Next Exam
  nextExamDate: string;
  reasonForNextExam: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  notes: string;
}

export interface CreateUltrasoundRecord {
  animalId: string;
  animalInternalNumber: string;
  animalName: string;
  examinationDate: string;
  examinationTime: string;
  examType?: string; // Add examType field
  clLeft: boolean;
  clRight: boolean;
  follicularDiameterLeft: number;
  follicularDiameterRight: number;
  uterusStatus: string;
  uterineTone: string;
  uterineEdema: string;
  injectionMedication: string;
  injectionDosage: string;
  injectionRoute: string;
  injectionAdministeredBy: string;
  nextExamDate: string;
  reasonForNextExam: string;
  notes: string;
}

export interface UpdateUltrasoundRecord extends Partial<CreateUltrasoundRecord> {
  id: string;
  examType?: string; // Add examType field explicitly
}

class UltrasoundApiService {
  private baseUrl = '/ultrasound';

  // Convert backend format to frontend format
  private convertBackendToFrontend(backendRecord: any): UltrasoundRecord {
    return {
      id: backendRecord.id,
      animalId: backendRecord.animal_id,
      animalInternalNumber: backendRecord.animal?.internal_number || '',
      animalName: backendRecord.animal?.name || '',
      examinationDate: backendRecord.exam_date ? new Date(backendRecord.exam_date).toISOString().split('T')[0] : '',
      examinationTime: backendRecord.exam_date ? new Date(backendRecord.exam_date).toTimeString().slice(0, 5) : '',
      examType: backendRecord.exam_type || 'ULTRASOUND',
      
      // Ultrasonography Findings - NEW schema fields
      clLeft: backendRecord.cl_left || false,
      clRight: backendRecord.cl_right || false,
      follicularDiameterLeft: backendRecord.follicular_diameter_left || 0,
      follicularDiameterRight: backendRecord.follicular_diameter_right || 0,
      uterusStatus: backendRecord.uterus_status || '',
      uterineTone: backendRecord.uterine_tone || '',
      uterineEdema: backendRecord.uterine_edema || '',
      
      // Injection Information - NEW schema fields
      injectionMedication: backendRecord.injection_medication || '',
      injectionDosage: backendRecord.injection_dosage || '',
      injectionRoute: backendRecord.injection_route || '',
      injectionAdministeredBy: backendRecord.injection_administered_by || '',
      
      // Next Examination - NEW schema fields
      nextExamDate: backendRecord.next_exam_date ? new Date(backendRecord.next_exam_date).toISOString().split('T')[0] : '',
      reasonForNextExam: backendRecord.reason_for_next_exam || '',
      
      // Metadata
      createdAt: backendRecord.created_at ? new Date(backendRecord.created_at).toISOString() : new Date().toISOString(),
      updatedAt: backendRecord.updated_at ? new Date(backendRecord.updated_at).toISOString() : new Date().toISOString(),
      notes: backendRecord.notes || '',
    };
  }

  // Convert frontend format to backend format
  private convertFrontendToBackend(frontendRecord: CreateUltrasoundRecord | UpdateUltrasoundRecord): any {
    const backendRecord: any = {
      animal_id: frontendRecord.animalId,
      exam_date: new Date(`${frontendRecord.examinationDate}T${frontendRecord.examinationTime}`).toISOString(),
      exam_type: frontendRecord.examType || 'ULTRASOUND',
      cl_left: frontendRecord.clLeft,
      cl_right: frontendRecord.clRight,
      follicular_diameter_left: frontendRecord.follicularDiameterLeft,
      follicular_diameter_right: frontendRecord.follicularDiameterRight,
      uterus_status: frontendRecord.uterusStatus,
      uterine_tone: frontendRecord.uterineTone,
      uterine_edema: frontendRecord.uterineEdema,
      injection_medication: frontendRecord.injectionMedication,
      injection_dosage: frontendRecord.injectionDosage,
      injection_route: frontendRecord.injectionRoute,
      injection_administered_by: frontendRecord.injectionAdministeredBy,
      next_exam_date: frontendRecord.nextExamDate ? new Date(frontendRecord.nextExamDate).toISOString() : null,
      reason_for_next_exam: frontendRecord.reasonForNextExam,
      notes: frontendRecord.notes,
    };
    if ('id' in frontendRecord) {
      backendRecord.id = (frontendRecord as UpdateUltrasoundRecord).id;
    }
    return backendRecord;
  }

  async getUltrasoundRecords(animalId: string): Promise<UltrasoundRecord[]> {
    try {
      const data = await realApiService.get(`${this.baseUrl}?animal_id=${animalId}`);
      return data.map(this.convertBackendToFrontend);
    } catch (error) {
      console.error('Error fetching ultrasound records:', error);
      throw error;
    }
  }

  async createUltrasoundRecord(record: CreateUltrasoundRecord): Promise<UltrasoundRecord> {
    try {
      const backendRecord = this.convertFrontendToBackend(record);
      const data = await realApiService.post(this.baseUrl, backendRecord);
      return this.convertBackendToFrontend(data);
    } catch (error) {
      console.error('Error creating ultrasound record:', error);
      throw error;
    }
  }

  async updateUltrasoundRecord(record: UpdateUltrasoundRecord): Promise<UltrasoundRecord> {
    try {
      const backendRecord = this.convertFrontendToBackend(record);
      const data = await realApiService.put(`${this.baseUrl}/${record.id}`, backendRecord);
      return this.convertBackendToFrontend(data);
    } catch (error) {
      console.error('Error updating ultrasound record:', error);
      throw error;
    }
  }

  async deleteUltrasoundRecord(recordId: string): Promise<void> {
    try {
      await realApiService.delete(`${this.baseUrl}/${recordId}`);
    } catch (error) {
      console.error('Error deleting ultrasound record:', error);
      throw error;
    }
  }
}

const ultrasoundApiService = new UltrasoundApiService();
export default ultrasoundApiService;
