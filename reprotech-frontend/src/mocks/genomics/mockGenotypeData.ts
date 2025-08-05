// Real API service for genomic data
import { createCrudFunctions } from '@/api/apiClient';

export interface GenotypeData {
  id: number;
  animal_id: number;
  panel_id?: number;
  species?: string;
  genotypes: Record<string, string>;
  quality_score?: number;
  created_at?: string;
  updated_at?: string;
}

// Create CRUD functions for genomic data endpoint
const genomicDataCrud = createCrudFunctions<GenotypeData>('genomics');

export const mockGenotypeData = {
  ...genomicDataCrud,
};

// Helper functions that now use the real API
export async function getGenotypesByPanel(panelId: string): Promise<GenotypeData[]> {
  const allData = await genomicDataCrud.getAll();
  return allData.filter(genotype => genotype.panel_id?.toString() === panelId);
}

export async function getGenotypesBySpecies(species: string): Promise<GenotypeData[]> {
  const allData = await genomicDataCrud.getAll();
  return allData.filter(genotype => genotype.species === species);
}

export async function getGenotypesByAnimals(animalIds: string[]): Promise<GenotypeData[]> {
  const allData = await genomicDataCrud.getAll();
  const animalIdNumbers = animalIds.map(id => parseInt(id));
  return allData.filter(genotype => animalIdNumbers.includes(genotype.animal_id));
}
