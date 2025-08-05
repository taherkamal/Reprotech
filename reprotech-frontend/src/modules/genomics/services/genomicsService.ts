import apiClient from '@/services/api';
import { GenotypeRecord, PhenotypeRecord, SNPPanel, KinshipMatrix, GenomicAnalysisJob } from '@/shared/types/genomics';

export class GenomicsService {
  private static instance: GenomicsService;
  private baseUrl = '/api/genomics';

  public static getInstance(): GenomicsService {
    if (!GenomicsService.instance) {
      GenomicsService.instance = new GenomicsService();
    }
    return GenomicsService.instance;
  }

  // Genotype Management
  async uploadGenotypeData(file: File, panelId: string): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('panelId', panelId);
      
      const response = await apiClient.post(`${this.baseUrl}/genotypes/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading genotype data:', error);
      throw error;
    }
  }

  async getGenotypesByAnimal(animalId: string): Promise<GenotypeRecord[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/genotypes/animal/${animalId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching genotypes:', error);
      return this.getMockGenotypes();
    }
  }

  async getGenotypesByPanel(panelId: string): Promise<GenotypeRecord[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/genotypes/panel/${panelId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching genotypes by panel:', error);
      return this.getMockGenotypes();
    }
  }

  async deleteGenotype(genotypeId: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/genotypes/${genotypeId}`);
    } catch (error) {
      console.error('Error deleting genotype:', error);
      throw error;
    }
  }

  // Phenotype Management
  async getPhenotypesByAnimal(animalId: string): Promise<PhenotypeRecord[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/phenotypes/animal/${animalId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching phenotypes:', error);
      return this.getMockPhenotypes();
    }
  }

  async addPhenotypeRecord(record: Partial<PhenotypeRecord>): Promise<PhenotypeRecord> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/phenotypes`, record);
      return response.data;
    } catch (error) {
      console.error('Error adding phenotype record:', error);
      throw error;
    }
  }

  async updatePhenotypeRecord(id: string, record: Partial<PhenotypeRecord>): Promise<PhenotypeRecord> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/phenotypes/${id}`, record);
      return response.data;
    } catch (error) {
      console.error('Error updating phenotype record:', error);
      throw error;
    }
  }

  async deletePhenotypeRecord(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/phenotypes/${id}`);
    } catch (error) {
      console.error('Error deleting phenotype record:', error);
      throw error;
    }
  }

  // SNP Panel Management
  async getSNPPanels(): Promise<SNPPanel[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/snp-panels`);
      return response.data;
    } catch (error) {
      console.error('Error fetching SNP panels:', error);
      return this.getMockSNPPanels();
    }
  }

  async createSNPPanel(panel: Partial<SNPPanel>): Promise<SNPPanel> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/snp-panels`, panel);
      return response.data;
    } catch (error) {
      console.error('Error creating SNP panel:', error);
      throw error;
    }
  }

  async updateSNPPanel(id: string, panel: Partial<SNPPanel>): Promise<SNPPanel> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/snp-panels/${id}`, panel);
      return response.data;
    } catch (error) {
      console.error('Error updating SNP panel:', error);
      throw error;
    }
  }

  async deleteSNPPanel(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/snp-panels/${id}`);
    } catch (error) {
      console.error('Error deleting SNP panel:', error);
      throw error;
    }
  }

  // Kinship Analysis
  async calculateKinship(animalIds: string[], panelId: string): Promise<KinshipMatrix> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/kinship/calculate`, {
        animalIds,
        panelId
      });
      return response.data;
    } catch (error) {
      console.error('Error calculating kinship:', error);
      return this.getMockKinshipMatrix();
    }
  }

  async getKinshipMatrix(animalIds: string[]): Promise<KinshipMatrix> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/kinship/matrix`, { animalIds });
      return response.data;
    } catch (error) {
      console.error('Error fetching kinship matrix:', error);
      return this.getMockKinshipMatrix();
    }
  }

  // Parentage Analysis
  async runParentageAnalysis(offspringId: string, candidateParents: string[], panelId: string): Promise<any> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/parentage/analyze`, {
        offspringId,
        candidateParents,
        panelId
      });
      return response.data;
    } catch (error) {
      console.error('Error running parentage analysis:', error);
      return this.getMockParentageResults();
    }
  }

  async getParentageResults(analysisId: string): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/parentage/results/${analysisId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching parentage results:', error);
      return this.getMockParentageResults();
    }
  }

  // Quality Control
  async runQualityControl(genotypeIds: string[]): Promise<any> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/quality-control`, { genotypeIds });
      return response.data;
    } catch (error) {
      console.error('Error running quality control:', error);
      return this.getMockQualityControl();
    }
  }

  async getQualityControlResults(jobId: string): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/quality-control/results/${jobId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching QC results:', error);
      return this.getMockQualityControl();
    }
  }

  // Analysis Jobs
  async createAnalysisJob(jobConfig: Partial<GenomicAnalysisJob>): Promise<GenomicAnalysisJob> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/analysis-jobs`, jobConfig);
      return response.data;
    } catch (error) {
      console.error('Error creating analysis job:', error);
      throw error;
    }
  }

  async getAnalysisJobs(): Promise<GenomicAnalysisJob[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/analysis-jobs`);
      return response.data;
    } catch (error) {
      console.error('Error fetching analysis jobs:', error);
      return this.getMockAnalysisJobs();
    }
  }

  async getAnalysisJobStatus(jobId: string): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/analysis-jobs/${jobId}/status`);
      return response.data;
    } catch (error) {
      console.error('Error fetching job status:', error);
      return { status: 'completed', progress: 100 };
    }
  }

  async cancelAnalysisJob(jobId: string): Promise<void> {
    try {
      await apiClient.post(`${this.baseUrl}/analysis-jobs/${jobId}/cancel`);
    } catch (error) {
      console.error('Error canceling job:', error);
      throw error;
    }
  }

  // Data Export
  async exportData(type: 'genotypes' | 'phenotypes' | 'kinship', format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/export/${type}?format=${format}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  // Mock Data Methods
  private getMockGenotypes(): GenotypeRecord[] {
    return [
      {
        id: 'gt-001',
        animalId: 'A001',
        panelId: 'panel-bovine-50k',
        snpCalls: new Map([
          ['rs123456', { allele1: 'A', allele2: 'G', quality: 0.95 }],
          ['rs789012', { allele1: 'C', allele2: 'T', quality: 0.87 }],
          ['rs345678', { allele1: 'G', allele2: 'G', quality: 0.92 }]
        ]),
        callRate: 0.98,
        qualityScore: 0.91,
        uploadDate: '2025-01-10T10:00:00Z',
        lastUpdated: '2025-01-10T10:00:00Z'
      },
      {
        id: 'gt-002',
        animalId: 'A002',
        panelId: 'panel-bovine-50k',
        snpCalls: new Map([
          ['rs123456', { allele1: 'A', allele2: 'A', quality: 0.98 }],
          ['rs789012', { allele1: 'C', allele2: 'C', quality: 0.89 }],
          ['rs345678', { allele1: 'G', allele2: 'T', quality: 0.93 }]
        ]),
        callRate: 0.97,
        qualityScore: 0.93,
        uploadDate: '2025-01-09T14:30:00Z',
        lastUpdated: '2025-01-09T14:30:00Z'
      }
    ];
  }

  private getMockPhenotypes(): PhenotypeRecord[] {
    return [
      {
        id: 'ph-001',
        animalId: 'A001',
        traitId: 'milk_yield',
        value: 8500,
        unit: 'kg',
        measurementDate: '2025-01-01T00:00:00Z',
        reliability: 0.85,
        environment: 'farm_a',
        notes: 'Standard lactation measurement'
      },
      {
        id: 'ph-002',
        animalId: 'A001',
        traitId: 'fat_percentage',
        value: 4.2,
        unit: '%',
        measurementDate: '2025-01-01T00:00:00Z',
        reliability: 0.92,
        environment: 'farm_a',
        notes: 'Lab analysis'
      }
    ];
  }

  private getMockSNPPanels(): SNPPanel[] {
    return [
      {
        id: 'panel-bovine-50k',
        name: 'Bovine 50K Panel',
        species: 'bovine',
        totalSNPs: 54609,
        description: 'Standard bovine SNP panel for genomic selection',
        version: '1.0',
        manufacturer: 'Illumina',
        applications: ['genomic_selection', 'parentage', 'gwas'],
        snpList: [
          {
            id: 'rs123456',
            chromosome: '1',
            position: 1000000,
            alleles: ['A', 'G'],
            maf: 0.35
          },
          {
            id: 'rs789012',
            chromosome: '2',
            position: 2000000,
            alleles: ['C', 'T'],
            maf: 0.42
          }
        ],
        createdDate: '2025-01-01T00:00:00Z'
      }
    ];
  }

  private getMockKinshipMatrix(): KinshipMatrix {
    return {
      animalIds: ['A001', 'A002', 'A003'],
      matrix: [
        [1.0, 0.5, 0.25],
        [0.5, 1.0, 0.125],
        [0.25, 0.125, 1.0]
      ],
      method: 'VanRaden',
      panelId: 'panel-bovine-50k',
      calculatedDate: '2025-01-10T10:00:00Z'
    };
  }

  private getMockParentageResults(): any {
    return {
      id: 'parentage-001',
      offspringId: 'A001',
      candidateParents: ['P001', 'P002', 'P003'],
      results: [
        {
          parentId: 'P001',
          relationship: 'father',
          probability: 0.95,
          lod: 15.2,
          exclusions: 0
        },
        {
          parentId: 'P002',
          relationship: 'mother',
          probability: 0.98,
          lod: 18.7,
          exclusions: 0
        }
      ],
      analysisDate: '2025-01-10T10:00:00Z'
    };
  }

  private getMockQualityControl(): any {
    return {
      id: 'qc-001',
      overallQuality: 0.92,
      metrics: {
        callRate: 0.95,
        heterozygosity: 0.35,
        duplicateRate: 0.02,
        contaminationRate: 0.001
      },
      sampleResults: [
        {
          sampleId: 'A001',
          passed: true,
          callRate: 0.98,
          heterozygosity: 0.34,
          issues: []
        },
        {
          sampleId: 'A002',
          passed: true,
          callRate: 0.96,
          heterozygosity: 0.36,
          issues: ['low_call_rate']
        }
      ],
      markerResults: [
        {
          markerId: 'rs123456',
          passed: true,
          callRate: 0.98,
          maf: 0.35,
          hwe: 0.82
        }
      ],
      analysisDate: '2025-01-10T10:00:00Z'
    };
  }

  private getMockAnalysisJobs(): GenomicAnalysisJob[] {
    return [
      {
        id: 'job-001',
        type: 'kinship',
        status: 'completed',
        progress: 100,
        name: 'Kinship Analysis - Batch 1',
        description: 'Calculate kinship matrix for 500 animals',
        inputData: {
          animalIds: ['A001', 'A002', 'A003'],
          panelId: 'panel-bovine-50k'
        },
        outputData: {
          resultId: 'kinship-001',
          downloadUrl: '/api/genomics/download/kinship-001'
        },
        submittedAt: '2025-01-10T09:00:00Z',
        startedAt: '2025-01-10T09:05:00Z',
        completedAt: '2025-01-10T10:30:00Z',
        submittedBy: 'user123'
      },
      {
        id: 'job-002',
        type: 'parentage',
        status: 'running',
        progress: 65,
        name: 'Parentage Analysis - Offspring Group A',
        description: 'Determine parentage for 50 offspring',
        inputData: {
          offspringIds: ['O001', 'O002', 'O003'],
          candidateParents: ['P001', 'P002', 'P003'],
          panelId: 'panel-bovine-50k'
        },
        submittedAt: '2025-01-10T11:00:00Z',
        startedAt: '2025-01-10T11:05:00Z',
        submittedBy: 'user456'
      }
    ];
  }
}

export const genomicsService = GenomicsService.getInstance(); 
