import { TraitPanel, TraitSNP, TraitCategory } from '@/shared/types/traits';

// Mock SNPs for different trait panels
const createMockSNPs = (baseId: string, count: number, traitType: string): TraitSNP[] => {
  const snps: TraitSNP[] = [];
  
  for (let i = 1; i <= count; i++) {
    const snpId = `${baseId}-${String(i).padStart(3, '0')}`;
    snps.push({
      snpId,
      snpName: `${snpId}_SNP`,
      chromosome: `${Math.floor(Math.random() * 29) + 1}`,
      position: Math.floor(Math.random() * 150000000) + 1000000,
      referenceAllele: Math.random() > 0.5 ? 'A' : 'G',
      alternateAllele: Math.random() > 0.5 ? 'T' : 'C',
      traitEffect: `${traitType} regulation`,
      genotypeTraitMap: generateGenotypeMapping(traitType),
      effectSize: Math.random() * 0.5 + 0.1,
      pValue: Math.random() * 0.001,
      literature: [`PMID:${Math.floor(Math.random() * 9000000) + 1000000}`]
    });
  }
  
  return snps;
};

const generateGenotypeMapping = (traitType: string) => {
  switch (traitType) {
    case 'Milk Production':
      return [
        { genotype: 'AA', traitValue: 'High', traitCategory: 'High', description: 'Superior milk production', dominance: 'additive' as const },
        { genotype: 'AG', traitValue: 'Medium', traitCategory: 'Medium', description: 'Average milk production', dominance: 'additive' as const },
        { genotype: 'GG', traitValue: 'Low', traitCategory: 'Low', description: 'Below average milk production', dominance: 'additive' as const }
      ];
    case 'Fertility':
      return [
        { genotype: 'TT', traitValue: 'High', traitCategory: 'High', description: 'Excellent fertility rates', dominance: 'dominant' as const },
        { genotype: 'TC', traitValue: 'Medium', traitCategory: 'Medium', description: 'Good fertility rates', dominance: 'dominant' as const },
        { genotype: 'CC', traitValue: 'Low', traitCategory: 'Low', description: 'Reduced fertility', dominance: 'recessive' as const }
      ];
    case 'Disease Resistance':
      return [
        { genotype: 'GG', traitValue: 'Resistant', traitCategory: 'High', description: 'Strong disease resistance', dominance: 'dominant' as const },
        { genotype: 'GA', traitValue: 'Moderate', traitCategory: 'Medium', description: 'Moderate resistance', dominance: 'codominant' as const },
        { genotype: 'AA', traitValue: 'Susceptible', traitCategory: 'Low', description: 'Increased susceptibility', dominance: 'recessive' as const }
      ];
    case 'Coat Color':
      return [
        { genotype: 'BB', traitValue: 'Black', traitCategory: 'Black', description: 'Solid black coat', dominance: 'dominant' as const },
        { genotype: 'Bb', traitValue: 'Brown', traitCategory: 'Brown', description: 'Brown/chocolate coat', dominance: 'codominant' as const },
        { genotype: 'bb', traitValue: 'Red', traitCategory: 'Red', description: 'Red/blonde coat', dominance: 'recessive' as const }
      ];
    case 'Polled':
      return [
        { genotype: 'PP', traitValue: 'Polled', traitCategory: 'Polled', description: 'No horns (homozygous)', dominance: 'dominant' as const },
        { genotype: 'Pp', traitValue: 'Polled', traitCategory: 'Polled', description: 'No horns (heterozygous)', dominance: 'dominant' as const },
        { genotype: 'pp', traitValue: 'Horned', traitCategory: 'Horned', description: 'Has horns', dominance: 'recessive' as const }
      ];
    case 'Meat Quality':
      return [
        { genotype: 'MM', traitValue: 'Excellent', traitCategory: 'High', description: 'Superior meat quality', dominance: 'additive' as const },
        { genotype: 'Mm', traitValue: 'Good', traitCategory: 'Medium', description: 'Good meat quality', dominance: 'additive' as const },
        { genotype: 'mm', traitValue: 'Average', traitCategory: 'Low', description: 'Standard meat quality', dominance: 'additive' as const }
      ];
    default:
      return [
        { genotype: 'AA', traitValue: 'High', traitCategory: 'High', description: 'High trait expression', dominance: 'additive' as const },
        { genotype: 'Aa', traitValue: 'Medium', traitCategory: 'Medium', description: 'Medium trait expression', dominance: 'additive' as const },
        { genotype: 'aa', traitValue: 'Low', traitCategory: 'Low', description: 'Low trait expression', dominance: 'additive' as const }
      ];
  }
};

// Mock trait panels
export const mockTraitPanels: TraitPanel[] = [
  {
    id: 'panel-production-001',
    name: 'Dairy Production Panel',
    description: 'Comprehensive panel for predicting milk production traits in dairy cattle',
    category: 'production' as TraitCategory,
    species: ['Bovine'],
    version: '2.1',
    snps: createMockSNPs('MILK', 45, 'Milk Production'),
    totalSNPs: 45,
    createdDate: '2023-01-15T10:00:00Z',
    updatedDate: '2024-06-01T14:30:00Z',
    validationStatus: 'validated',
    accuracy: 87.3,
    references: [
      'PMID:31234567 - Genomic prediction of milk production traits',
      'PMID:32345678 - SNP associations with dairy performance'
    ],
    costPerPrediction: 25.00
  },
  {
    id: 'panel-fertility-001',
    name: 'Reproductive Fertility Panel',
    description: 'Genetic markers associated with fertility and reproductive success',
    category: 'reproduction' as TraitCategory,
    species: ['Bovine', 'Ovine'],
    version: '3.0',
    snps: createMockSNPs('FERT', 32, 'Fertility'),
    totalSNPs: 32,
    createdDate: '2023-03-20T09:15:00Z',
    updatedDate: '2024-05-15T11:45:00Z',
    validationStatus: 'validated',
    accuracy: 82.1,
    references: [
      'PMID:33456789 - Fertility SNPs in dairy cattle',
      'PMID:34567890 - Reproductive genomics in livestock'
    ],
    costPerPrediction: 30.00
  },
  {
    id: 'panel-health-001',
    name: 'Disease Resistance Panel',
    description: 'Genetic variants affecting immune response and disease susceptibility',
    category: 'health' as TraitCategory,
    species: ['Bovine', 'Ovine', 'Caprine'],
    version: '1.8',
    snps: createMockSNPs('DISEASE', 38, 'Disease Resistance'),
    totalSNPs: 38,
    createdDate: '2023-02-10T13:20:00Z',
    updatedDate: '2024-04-22T16:10:00Z',
    validationStatus: 'validated',
    accuracy: 79.6,
    references: [
      'PMID:35678901 - Immune gene variants in cattle',
      'PMID:36789012 - Disease resistance genomics'
    ],
    costPerPrediction: 35.00
  },
  {
    id: 'panel-appearance-001',
    name: 'Coat Color & Appearance Panel',
    description: 'Genetic determinants of coat color, patterns, and physical appearance',
    category: 'appearance' as TraitCategory,
    species: ['Bovine', 'Equine', 'Ovine', 'Caprine'],
    version: '2.5',
    snps: [
      ...createMockSNPs('COLOR', 15, 'Coat Color'),
      ...createMockSNPs('POLL', 5, 'Polled')
    ],
    totalSNPs: 20,
    createdDate: '2023-04-05T08:30:00Z',
    updatedDate: '2024-03-18T12:20:00Z',
    validationStatus: 'validated',
    accuracy: 94.2,
    references: [
      'PMID:37890123 - Coat color genetics in livestock',
      'PMID:38901234 - Polled gene variants'
    ],
    costPerPrediction: 20.00
  },
  {
    id: 'panel-meat-001',
    name: 'Meat Quality Panel',
    description: 'Genetic factors influencing meat quality, marbling, and tenderness',
    category: 'meat_quality' as TraitCategory,
    species: ['Bovine'],
    version: '1.9',
    snps: createMockSNPs('MEAT', 28, 'Meat Quality'),
    totalSNPs: 28,
    createdDate: '2023-05-12T15:45:00Z',
    updatedDate: '2024-02-28T10:15:00Z',
    validationStatus: 'experimental',
    accuracy: 76.8,
    references: [
      'PMID:39012345 - Meat quality genomics',
      'PMID:40123456 - Marbling gene associations'
    ],
    costPerPrediction: 28.00
  },
  {
    id: 'panel-behavior-001',
    name: 'Behavioral Traits Panel',
    description: 'Genetic basis of temperament, docility, and behavioral characteristics',
    category: 'behavior' as TraitCategory,
    species: ['Bovine', 'Equine'],
    version: '1.2',
    snps: createMockSNPs('BEHAV', 22, 'Temperament'),
    totalSNPs: 22,
    createdDate: '2023-06-08T11:00:00Z',
    updatedDate: '2024-01-15T14:40:00Z',
    validationStatus: 'research',
    accuracy: 68.4,
    references: [
      'PMID:41234567 - Behavioral genomics in cattle',
      'PMID:42345678 - Temperament genetics'
    ],
    costPerPrediction: 22.00
  },
  {
    id: 'panel-nutritional-001',
    name: 'Feed Efficiency Panel',
    description: 'Genetic markers for feed conversion efficiency and nutritional traits',
    category: 'nutritional' as TraitCategory,
    species: ['Bovine', 'Ovine'],
    version: '2.3',
    snps: createMockSNPs('FEED', 35, 'Feed Efficiency'),
    totalSNPs: 35,
    createdDate: '2023-07-22T09:30:00Z',
    updatedDate: '2024-05-10T13:25:00Z',
    validationStatus: 'validated',
    accuracy: 81.7,
    references: [
      'PMID:43456789 - Feed efficiency genomics',
      'PMID:44567890 - Nutritional trait genetics'
    ],
    costPerPrediction: 32.00
  },
  {
    id: 'panel-comprehensive-001',
    name: 'Comprehensive Breeding Panel',
    description: 'Multi-trait panel covering production, health, and appearance characteristics',
    category: 'production' as TraitCategory,
    species: ['Bovine'],
    version: '4.0',
    snps: [
      ...createMockSNPs('COMP-PROD', 25, 'Milk Production'),
      ...createMockSNPs('COMP-HLTH', 20, 'Disease Resistance'),
      ...createMockSNPs('COMP-FERT', 15, 'Fertility'),
      ...createMockSNPs('COMP-MEAT', 12, 'Meat Quality'),
      ...createMockSNPs('COMP-APP', 8, 'Coat Color')
    ],
    totalSNPs: 80,
    createdDate: '2023-08-30T16:20:00Z',
    updatedDate: '2024-07-05T09:10:00Z',
    validationStatus: 'validated',
    accuracy: 85.9,
    references: [
      'PMID:45678901 - Comprehensive genomic selection',
      'PMID:46789012 - Multi-trait prediction models'
    ],
    costPerPrediction: 75.00
  }
];

// Mock animals with genotype data for testing
export const mockAnimalGenotypes = {
  'animal-001': {
    'MILK-001': { genotype: 'AA', callRate: 0.98, qualityScore: 95 },
    'MILK-002': { genotype: 'AG', callRate: 0.97, qualityScore: 92 },
    'MILK-003': { genotype: 'GG', callRate: 0.99, qualityScore: 97 },
    'FERT-001': { genotype: 'TT', callRate: 0.96, qualityScore: 88 },
    'FERT-002': { genotype: 'TC', callRate: 0.98, qualityScore: 94 },
    'COLOR-001': { genotype: 'BB', callRate: 1.00, qualityScore: 99 },
    'POLL-001': { genotype: 'PP', callRate: 0.99, qualityScore: 96 }
  },
  'animal-002': {
    'MILK-001': { genotype: 'AG', callRate: 0.95, qualityScore: 89 },
    'MILK-002': { genotype: 'GG', callRate: 0.98, qualityScore: 93 },
    'MILK-003': { genotype: 'AA', callRate: 0.97, qualityScore: 91 },
    'FERT-001': { genotype: 'TC', callRate: 0.99, qualityScore: 95 },
    'FERT-002': { genotype: 'CC', callRate: 0.96, qualityScore: 87 },
    'COLOR-001': { genotype: 'Bb', callRate: 0.98, qualityScore: 94 },
    'POLL-001': { genotype: 'Pp', callRate: 0.97, qualityScore: 92 }
  },
  'animal-003': {
    'MILK-001': { genotype: 'GG', callRate: 0.97, qualityScore: 90 },
    'MILK-002': { genotype: 'AA', callRate: 0.99, qualityScore: 96 },
    'MILK-003': { genotype: 'AG', callRate: 0.98, qualityScore: 93 },
    'FERT-001': { genotype: 'CC', callRate: 0.95, qualityScore: 86 },
    'FERT-002': { genotype: 'TT', callRate: 0.98, qualityScore: 94 },
    'COLOR-001': { genotype: 'bb', callRate: 0.99, qualityScore: 97 },
    'POLL-001': { genotype: 'pp', callRate: 0.96, qualityScore: 88 }
  },
  'animal-004': {
    'MILK-001': { genotype: 'AA', callRate: 0.99, qualityScore: 97 },
    'MILK-002': { genotype: 'AA', callRate: 0.98, qualityScore: 95 },
    'MILK-003': { genotype: 'AA', callRate: 0.97, qualityScore: 92 },
    'FERT-001': { genotype: 'TT', callRate: 0.98, qualityScore: 94 },
    'FERT-002': { genotype: 'TT', callRate: 0.99, qualityScore: 96 },
    'COLOR-001': { genotype: 'BB', callRate: 0.98, qualityScore: 93 },
    'POLL-001': { genotype: 'PP', callRate: 1.00, qualityScore: 99 }
  },
  'animal-005': {
    'MILK-001': { genotype: 'GG', callRate: 0.94, qualityScore: 84 },
    'MILK-002': { genotype: 'GG', callRate: 0.96, qualityScore: 88 },
    'MILK-003': { genotype: 'GG', callRate: 0.95, qualityScore: 86 },
    'FERT-001': { genotype: 'CC', callRate: 0.97, qualityScore: 91 },
    'FERT-002': { genotype: 'CC', callRate: 0.96, qualityScore: 89 },
    'COLOR-001': { genotype: 'bb', callRate: 0.98, qualityScore: 94 },
    'POLL-001': { genotype: 'pp', callRate: 0.97, qualityScore: 90 }
  }
};

// Helper function to get panel by ID
export const getTraitPanelById = (panelId: string): TraitPanel | undefined => {
  return mockTraitPanels.find(panel => panel.id === panelId);
};

// Helper function to get panels by category
export const getTraitPanelsByCategory = (category: TraitCategory): TraitPanel[] => {
  return mockTraitPanels.filter(panel => panel.category === category);
};

// Helper function to get panels by species
export const getTraitPanelsBySpecies = (species: string): TraitPanel[] => {
  return mockTraitPanels.filter(panel => panel.species.includes(species));
};

// Helper function to get validated panels only
export const getValidatedTraitPanels = (): TraitPanel[] => {
  return mockTraitPanels.filter(panel => panel.validationStatus === 'validated');
}; 