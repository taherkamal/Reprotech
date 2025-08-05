// Mutation Annotations Data
// Step 3.12: Gene/Mutation Explorer

import { 
  GenomicVariant, 
  AnimalGenotype, 
  VariantAnnotation, 
  TraitAssociation,
  ExternalDbLink,
  GeneRegion,
  BreedingAlert,
  MutationType,
  FunctionalImpact,
  FrequencyClass,
  RiskLevel,
  AnnotationTag
} from '../types/geneMutation';

// Mock genomic variants with realistic data
export const MOCK_GENOMIC_VARIANTS: GenomicVariant[] = [
  {
    id: 'var-001',
    variantId: 'rs29017188',
    chromosome: '14',
    position: 25013875,
    referenceAllele: 'A',
    alternateAllele: 'G',
    mutationType: 'SNP',
    functionalImpact: 'MISSENSE',
    geneSymbol: 'DGAT1',
    geneName: 'Diacylglycerol O-acyltransferase 1',
    transcriptId: 'ENSBTAT00000020021',
    proteinChange: 'p.Lys232Ala',
    alleleFrequency: 0.43,
    affectedAnimalCount: 387,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'COMMON',
    qualityScore: 98.5,
    created: new Date('2024-01-15'),
    lastUpdated: new Date('2024-02-01')
  },
  {
    id: 'var-002',
    variantId: 'rs43706493',
    chromosome: '6',
    position: 87956321,
    referenceAllele: 'C',
    alternateAllele: 'T',
    mutationType: 'SNP',
    functionalImpact: 'NONSENSE',
    geneSymbol: 'ABCG2',
    geneName: 'ATP Binding Cassette Subfamily G Member 2',
    transcriptId: 'ENSBTAT00000001040',
    proteinChange: 'p.Tyr581Ter',
    alleleFrequency: 0.12,
    affectedAnimalCount: 108,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'LOW_FREQUENCY',
    qualityScore: 95.2,
    created: new Date('2024-01-10'),
    lastUpdated: new Date('2024-01-25')
  },
  {
    id: 'var-003',
    variantId: 'rs41255693',
    chromosome: '23',
    position: 31394144,
    referenceAllele: 'G',
    alternateAllele: 'A',
    mutationType: 'SNP',
    functionalImpact: 'REGULATORY',
    geneSymbol: 'GHR',
    geneName: 'Growth Hormone Receptor',
    transcriptId: 'ENSBTAT00000006223',
    proteinChange: undefined,
    alleleFrequency: 0.28,
    affectedAnimalCount: 253,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'COMMON',
    qualityScore: 92.8,
    created: new Date('2024-01-20'),
    lastUpdated: new Date('2024-02-05')
  },
  {
    id: 'var-004',
    variantId: 'rs109421300',
    chromosome: '11',
    position: 103188750,
    referenceAllele: 'T',
    alternateAllele: 'A',
    mutationType: 'SNP',
    functionalImpact: 'MISSENSE',
    geneSymbol: 'FASN',
    geneName: 'Fatty Acid Synthase',
    transcriptId: 'ENSBTAT00000014562',
    proteinChange: 'p.Gly304Ser',
    alleleFrequency: 0.35,
    affectedAnimalCount: 316,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'COMMON',
    qualityScore: 97.1,
    created: new Date('2024-01-12'),
    lastUpdated: new Date('2024-01-30')
  },
  {
    id: 'var-005',
    variantId: 'rs137757190',
    chromosome: '2',
    position: 106073416,
    referenceAllele: 'C',
    alternateAllele: 'G',
    mutationType: 'SNP',
    functionalImpact: 'SPLICE_SITE',
    geneSymbol: 'POLLED',
    geneName: 'Polled locus',
    transcriptId: 'ENSBTAT00000055234',
    proteinChange: undefined,
    alleleFrequency: 0.15,
    affectedAnimalCount: 135,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'LOW_FREQUENCY',
    qualityScore: 89.4,
    created: new Date('2024-01-08'),
    lastUpdated: new Date('2024-01-22')
  },
  {
    id: 'var-006',
    variantId: 'rs384548053',
    chromosome: '5',
    position: 93945123,
    referenceAllele: 'ATCG',
    alternateAllele: 'A',
    mutationType: 'DELETION',
    functionalImpact: 'FRAMESHIFT',
    geneSymbol: 'MSTN',
    geneName: 'Myostatin',
    transcriptId: 'ENSBTAT00000015412',
    proteinChange: 'p.Gln204Profs*6',
    alleleFrequency: 0.03,
    affectedAnimalCount: 27,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'RARE',
    qualityScore: 94.6,
    created: new Date('2024-02-01'),
    lastUpdated: new Date('2024-02-10')
  },
  {
    id: 'var-007',
    variantId: 'rs110065692',
    chromosome: '19',
    position: 51234567,
    referenceAllele: 'G',
    alternateAllele: 'C',
    mutationType: 'SNP',
    functionalImpact: 'MISSENSE',
    geneSymbol: 'LEP',
    geneName: 'Leptin',
    transcriptId: 'ENSBTAT00000008956',
    proteinChange: 'p.Arg105Pro',
    alleleFrequency: 0.67,
    affectedAnimalCount: 604,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'COMMON',
    qualityScore: 96.3,
    created: new Date('2024-01-05'),
    lastUpdated: new Date('2024-01-18')
  },
  {
    id: 'var-008',
    variantId: 'rs132618683',
    chromosome: '18',
    position: 14567890,
    referenceAllele: 'A',
    alternateAllele: 'T',
    mutationType: 'SNP',
    functionalImpact: 'SYNONYMOUS',
    geneSymbol: 'MC1R',
    geneName: 'Melanocortin 1 Receptor',
    transcriptId: 'ENSBTAT00000019876',
    proteinChange: 'p.Leu99Leu',
    alleleFrequency: 0.52,
    affectedAnimalCount: 469,
    totalAnimalsGenotyped: 902,
    frequencyClass: 'COMMON',
    qualityScore: 99.1,
    created: new Date('2024-01-18'),
    lastUpdated: new Date('2024-02-03')
  }
];

// Mock animal genotypes
export const MOCK_ANIMAL_GENOTYPES: AnimalGenotype[] = [
  {
    id: 'geno-001',
    animalId: 'RT-H-240001',
    animalName: 'HELENA-240001',
    internalNumber: 'H-2024-001',
    species: 'BOVINE',
    breed: 'Holstein',
    sex: 'Female',
    variantId: 'rs29017188',
    zygosity: 'HETEROZYGOUS',
    genotypeCall: 'A/G',
    qualityScore: 98.5,
    readDepth: 32,
    genotypeConfidence: 99.2,
    sampleDate: new Date('2024-01-10'),
    analysisDate: new Date('2024-01-15')
  },
  {
    id: 'geno-002',
    animalId: 'RT-H-240001',
    animalName: 'HELENA-240001',
    internalNumber: 'H-2024-001',
    species: 'BOVINE',
    breed: 'Holstein',
    sex: 'Female',
    variantId: 'rs43706493',
    zygosity: 'HOMOZYGOUS_REF',
    genotypeCall: 'C/C',
    qualityScore: 95.2,
    readDepth: 28,
    genotypeConfidence: 98.7,
    sampleDate: new Date('2024-01-10'),
    analysisDate: new Date('2024-01-15')
  },
  {
    id: 'geno-003',
    animalId: 'RT-H-240002',
    animalName: 'DIANA-240002',
    internalNumber: 'H-2024-002',
    species: 'BOVINE',
    breed: 'Holstein',
    sex: 'Female',
    variantId: 'rs29017188',
    zygosity: 'HOMOZYGOUS_ALT',
    genotypeCall: 'G/G',
    qualityScore: 97.8,
    readDepth: 35,
    genotypeConfidence: 99.5,
    sampleDate: new Date('2024-01-12'),
    analysisDate: new Date('2024-01-17')
  },
  {
    id: 'geno-004',
    animalId: 'RT-A-240001',
    animalName: 'THUNDER-240001',
    internalNumber: 'A-2024-001',
    species: 'EQUINE',
    breed: 'Arabian',
    sex: 'Male',
    variantId: 'rs110065692',
    zygosity: 'HETEROZYGOUS',
    genotypeCall: 'G/C',
    qualityScore: 96.3,
    readDepth: 29,
    genotypeConfidence: 98.1,
    sampleDate: new Date('2024-01-15'),
    analysisDate: new Date('2024-01-20')
  },
  {
    id: 'geno-005',
    animalId: 'RT-C-240001',
    animalName: 'SAHARA-240001',
    internalNumber: 'C-2024-001',
    species: 'CAMEL',
    breed: 'Dromedary',
    sex: 'Female',
    variantId: 'rs384548053',
    zygosity: 'HETEROZYGOUS',
    genotypeCall: 'ATCG/A',
    qualityScore: 94.6,
    readDepth: 25,
    genotypeConfidence: 97.3,
    sampleDate: new Date('2024-02-01'),
    analysisDate: new Date('2024-02-05')
  }
];

// Mock variant annotations
export const MOCK_VARIANT_ANNOTATIONS: VariantAnnotation[] = [
  {
    id: 'anno-001',
    variantId: 'rs29017188',
    traitAssociation: 'Milk fat percentage',
    phenotypeDescription: 'Increases milk fat content by approximately 0.38 percentage points per copy of G allele',
    riskLevel: 'LOW',
    comments: 'Well-established QTL for milk composition. Favorable allele (G) associated with higher fat percentage but slightly reduced milk yield.',
    referenceStudy: 'Grisart et al. (2002)',
    pubmedId: '11832489',
    externalDbLinks: [
      {
        database: 'ENSEMBL',
        accessionId: 'ENSBTAT00000020021',
        url: 'https://ensembl.org/Bos_taurus/Gene/Summary?g=ENSBTAG00000014648',
        description: 'DGAT1 gene information',
        linkType: 'GENE'
      },
      {
        database: 'ANIMAL_QTL',
        accessionId: 'QTL:4593',
        url: 'https://www.animalgenome.org/cgi-bin/QTLdb/BT/qdetails?QTL_ID=4593',
        description: 'Milk fat percentage QTL',
        linkType: 'PHENOTYPE'
      }
    ],
    internalTags: ['PRODUCTION_TRAIT'],
    annotatedBy: 'genomics.manager@reprotech.com',
    annotatedDate: new Date('2024-01-20'),
    reviewedBy: 'dr.smith@reprotech.com',
    reviewedDate: new Date('2024-01-22'),
    isPublished: true,
    confidence: 95,
    metadata: {
      effectSize: 0.38,
      heritability: 0.65,
      breedValidated: ['Holstein', 'Jersey', 'Brown Swiss']
    }
  },
  {
    id: 'anno-002',
    variantId: 'rs43706493',
    traitAssociation: 'Beta-casein protein variant',
    phenotypeDescription: 'A1 beta-casein variant associated with potential health concerns in dairy products',
    riskLevel: 'MEDIUM',
    comments: 'Controversial variant linked to A1 milk. Some studies suggest A1 beta-casein may have negative health effects, though evidence is mixed.',
    referenceStudy: 'Kaminski et al. (2007)',
    pubmedId: '17408493',
    externalDbLinks: [
      {
        database: 'NCBI',
        accessionId: 'NM_181029.2',
        url: 'https://www.ncbi.nlm.nih.gov/nuccore/NM_181029.2',
        description: 'CSN2 mRNA sequence',
        linkType: 'GENE'
      }
    ],
    internalTags: ['PRODUCTION_TRAIT', 'WELFARE_CONCERN'],
    annotatedBy: 'genomics.manager@reprotech.com',
    annotatedDate: new Date('2024-01-18'),
    isPublished: false,
    confidence: 75,
    metadata: {
      controversy: true,
      marketPreference: 'A2_preferred'
    }
  },
  {
    id: 'anno-003',
    variantId: 'rs384548053',
    traitAssociation: 'Double muscling',
    phenotypeDescription: 'Loss of function mutation causing extreme muscle hypertrophy and reduced fat deposition',
    riskLevel: 'HIGH',
    comments: 'Homozygous deletion causes severe muscling phenotype with calving difficulties and welfare concerns. Heterozygotes show increased muscling without major welfare issues.',
    referenceStudy: 'Grobet et al. (1997)',
    pubmedId: '9150728',
    externalDbLinks: [
      {
        database: 'OMIM',
        accessionId: '601788',
        url: 'https://omim.org/entry/601788',
        description: 'Myostatin deficiency',
        linkType: 'PHENOTYPE'
      },
      {
        database: 'CLINVAR',
        accessionId: 'VCV000134567',
        url: 'https://www.ncbi.nlm.nih.gov/clinvar/variation/134567/',
        description: 'Clinical significance',
        linkType: 'VARIANT'
      }
    ],
    internalTags: ['BREED_EXCLUSION', 'WELFARE_CONCERN', 'CLINICAL_RELEVANCE'],
    annotatedBy: 'genomics.manager@reprotech.com',
    annotatedDate: new Date('2024-02-05'),
    reviewedBy: 'vet.johnson@reprotech.com',
    reviewedDate: new Date('2024-02-08'),
    isPublished: true,
    confidence: 98,
    metadata: {
      calvingDifficulty: 'severe',
      breedingRestriction: 'avoid_homozygous',
      welfareScore: 2
    }
  },
  {
    id: 'anno-004',
    variantId: 'rs137757190',
    traitAssociation: 'Polled phenotype',
    phenotypeDescription: 'Dominant mutation causing absence of horns in cattle',
    riskLevel: 'LOW',
    comments: 'Highly desirable trait for animal welfare and handling safety. No negative effects known.',
    referenceStudy: 'Medugorac et al. (2012)',
    pubmedId: '22431274',
    externalDbLinks: [
      {
        database: 'ANIMAL_QTL',
        accessionId: 'QTL:8234',
        url: 'https://www.animalgenome.org/cgi-bin/QTLdb/BT/qdetails?QTL_ID=8234',
        description: 'Polled QTL',
        linkType: 'PHENOTYPE'
      }
    ],
    internalTags: ['SHOW_PHENOTYPE', 'WELFARE_CONCERN'],
    annotatedBy: 'genomics.manager@reprotech.com',
    annotatedDate: new Date('2024-01-25'),
    isPublished: true,
    confidence: 99,
    metadata: {
      dominance: 'complete',
      welfareImprovement: true,
      handlingSafety: true
    }
  }
];

// Mock trait associations
export const MOCK_TRAIT_ASSOCIATIONS: TraitAssociation[] = [
  {
    id: 'trait-001',
    variantId: 'rs29017188',
    traitName: 'Milk Fat Percentage',
    effectSize: 0.38,
    pValue: 2.1e-15,
    confidenceInterval: [0.32, 0.44],
    studySize: 15678,
    effectDirection: 'POSITIVE',
    associationType: 'GWAS',
    heritability: 0.65,
    studyReference: 'Grisart et al. (2002)',
    validationStatus: 'VALIDATED'
  },
  {
    id: 'trait-002',
    variantId: 'rs29017188',
    traitName: 'Milk Yield',
    effectSize: -245.8,
    pValue: 3.4e-8,
    confidenceInterval: [-312.1, -179.5],
    studySize: 15678,
    effectDirection: 'NEGATIVE',
    associationType: 'GWAS',
    heritability: 0.32,
    studyReference: 'Grisart et al. (2002)',
    validationStatus: 'VALIDATED'
  },
  {
    id: 'trait-003',
    variantId: 'rs384548053',
    traitName: 'Muscle Development',
    effectSize: 2.8,
    pValue: 1.2e-45,
    confidenceInterval: [2.6, 3.0],
    studySize: 8924,
    effectDirection: 'POSITIVE',
    associationType: 'DIRECT',
    heritability: 0.85,
    studyReference: 'Grobet et al. (1997)',
    validationStatus: 'VALIDATED'
  },
  {
    id: 'trait-004',
    variantId: 'rs137757190',
    traitName: 'Horn Development',
    effectSize: 1.0,
    pValue: 0.0,
    confidenceInterval: [1.0, 1.0],
    studySize: 25000,
    effectDirection: 'NEGATIVE',
    associationType: 'DIRECT',
    heritability: 0.99,
    studyReference: 'Medugorac et al. (2012)',
    validationStatus: 'VALIDATED'
  }
];

// Mock gene regions
export const MOCK_GENE_REGIONS: GeneRegion[] = [
  {
    id: 'gene-001',
    geneSymbol: 'DGAT1',
    geneName: 'Diacylglycerol O-acyltransferase 1',
    chromosome: '14',
    startPosition: 25010000,
    endPosition: 25020000,
    strand: '+',
    geneType: 'PROTEIN_CODING',
    description: 'Encodes the microsomal enzyme DGAT1, which catalyzes the terminal step in triglyceride synthesis',
    variants: ['rs29017188', 'rs109326954', 'rs43752735'],
    knownFunction: 'Lipid metabolism, milk fat synthesis',
    pathways: ['Glycerolipid metabolism', 'Fat digestion and absorption'],
    species: 'BOVINE',
    assembly: 'ARS-UCD1.2'
  },
  {
    id: 'gene-002',
    geneSymbol: 'MSTN',
    geneName: 'Myostatin',
    chromosome: '5',
    startPosition: 93940000,
    endPosition: 93950000,
    strand: '-',
    geneType: 'PROTEIN_CODING',
    description: 'Encodes myostatin, a negative regulator of skeletal muscle mass',
    variants: ['rs384548053', 'rs267039317', 'rs378652941'],
    knownFunction: 'Muscle development regulation, growth control',
    pathways: ['TGF-beta signaling pathway', 'Muscle contraction'],
    species: 'BOVINE',
    assembly: 'ARS-UCD1.2'
  },
  {
    id: 'gene-003',
    geneSymbol: 'ABCG2',
    geneName: 'ATP Binding Cassette Subfamily G Member 2',
    chromosome: '6',
    startPosition: 87950000,
    endPosition: 87970000,
    strand: '+',
    geneType: 'PROTEIN_CODING',
    description: 'Encodes a member of the ATP-binding cassette (ABC) transporter superfamily',
    variants: ['rs43706493', 'rs29004507', 'rs41923484'],
    knownFunction: 'Protein transport, beta-casein production',
    pathways: ['ABC transporters', 'Drug metabolism'],
    species: 'BOVINE',
    assembly: 'ARS-UCD1.2'
  }
];

// Mock breeding alerts
export const MOCK_BREEDING_ALERTS: BreedingAlert[] = [
  {
    id: 'alert-001',
    type: 'RECESSIVE_RISK',
    severity: 'HIGH',
    sireId: 'RT-H-240003',
    damId: 'RT-H-240004',
    riskVariants: ['rs384548053'],
    description: 'Both parents are carriers for myostatin deficiency. 25% chance of double-muscled offspring with welfare concerns.',
    recommendation: 'Avoid this mating or use alternative sire without myostatin carrier status.',
    probabilityOfIssue: 0.25,
    expectedOutcome: 'Double-muscled calves with calving difficulties',
    alternativeMates: ['RT-H-240005', 'RT-H-240006'],
    generatedDate: new Date('2024-02-10'),
    reviewed: false
  },
  {
    id: 'alert-002',
    type: 'TRAIT_MISMATCH',
    severity: 'MEDIUM',
    sireId: 'RT-H-240007',
    damId: 'RT-H-240008',
    riskVariants: ['rs29017188'],
    description: 'Mating will likely produce offspring with reduced milk yield due to DGAT1 genotype combination.',
    recommendation: 'Consider alternative sire with favorable milk yield genetics if production is priority.',
    probabilityOfIssue: 0.75,
    expectedOutcome: 'Reduced milk production (-15-20%)',
    alternativeMates: ['RT-H-240009', 'RT-H-240010'],
    generatedDate: new Date('2024-02-08'),
    reviewed: true,
    reviewedBy: 'breeding.manager@reprotech.com',
    reviewNotes: 'Accepted risk due to excellent conformation traits in both parents'
  }
];

// External database links templates
export const EXTERNAL_DATABASE_TEMPLATES = {
  ENSEMBL: {
    baseUrl: 'https://ensembl.org',
    geneUrl: 'https://ensembl.org/Bos_taurus/Gene/Summary?g=',
    variantUrl: 'https://ensembl.org/Bos_taurus/Variation/Summary?v=',
    name: 'Ensembl'
  },
  NCBI: {
    baseUrl: 'https://www.ncbi.nlm.nih.gov',
    geneUrl: 'https://www.ncbi.nlm.nih.gov/gene/',
    variantUrl: 'https://www.ncbi.nlm.nih.gov/snp/',
    name: 'NCBI'
  },
  ANIMAL_QTL: {
    baseUrl: 'https://www.animalgenome.org',
    qtlUrl: 'https://www.animalgenome.org/cgi-bin/QTLdb/BT/qdetails?QTL_ID=',
    name: 'Animal QTLdb'
  },
  OMIM: {
    baseUrl: 'https://omim.org',
    entryUrl: 'https://omim.org/entry/',
    name: 'OMIM'
  },
  CLINVAR: {
    baseUrl: 'https://www.ncbi.nlm.nih.gov/clinvar',
    variationUrl: 'https://www.ncbi.nlm.nih.gov/clinvar/variation/',
    name: 'ClinVar'
  }
};

// Species-specific chromosome information
export const CHROMOSOME_INFO = {
  BOVINE: {
    autosomes: Array.from({length: 29}, (_, i) => (i + 1).toString()),
    sexChromosomes: ['X', 'Y'],
    totalCount: 31,
    assembly: 'ARS-UCD1.2'
  },
  EQUINE: {
    autosomes: Array.from({length: 31}, (_, i) => (i + 1).toString()),
    sexChromosomes: ['X', 'Y'],
    totalCount: 33,
    assembly: 'EquCab3.0'
  },
  OVINE: {
    autosomes: Array.from({length: 26}, (_, i) => (i + 1).toString()),
    sexChromosomes: ['X', 'Y'],
    totalCount: 28,
    assembly: 'Oar_rambouillet_v1.0'
  },
  CAPRINE: {
    autosomes: Array.from({length: 29}, (_, i) => (i + 1).toString()),
    sexChromosomes: ['X', 'Y'],
    totalCount: 31,
    assembly: 'ARS1'
  },
  CAMEL: {
    autosomes: Array.from({length: 35}, (_, i) => (i + 1).toString()),
    sexChromosomes: ['X', 'Y'],
    totalCount: 37,
    assembly: 'CamDro2'
  }
};

// Breed-specific variant frequencies
export const BREED_VARIANT_FREQUENCIES = {
  Holstein: {
    'rs29017188': 0.67, // DGAT1 - higher frequency in dairy breeds
    'rs43706493': 0.45, // ABCG2 - A1 variant
    'rs137757190': 0.15  // Polled - lower in Holstein
  },
  Jersey: {
    'rs29017188': 0.78,
    'rs43706493': 0.52,
    'rs137757190': 0.08
  },
  Angus: {
    'rs29017188': 0.34, // Lower in beef breeds
    'rs137757190': 0.65, // Higher polled frequency
    'rs384548053': 0.12  // Myostatin carriers
  },
  Simmental: {
    'rs29017188': 0.41,
    'rs137757190': 0.45,
    'rs384548053': 0.08
  }
};

// Function to get variant frequency by breed
export const getVariantFrequencyByBreed = (variantId: string, breed: string): number => {
  return BREED_VARIANT_FREQUENCIES[breed as keyof typeof BREED_VARIANT_FREQUENCIES]?.[variantId] || 0.25;
};

// Function to generate external database URL
export const generateExternalUrl = (database: string, accessionId: string, linkType: string): string => {
  const templates = EXTERNAL_DATABASE_TEMPLATES[database as keyof typeof EXTERNAL_DATABASE_TEMPLATES];
  if (!templates) return '#';
  
  switch (linkType) {
    case 'GENE':
      return (templates as any).geneUrl ? (templates as any).geneUrl + accessionId : templates.baseUrl;
    case 'VARIANT':
      return (templates as any).variantUrl ? (templates as any).variantUrl + accessionId : templates.baseUrl;
    case 'PHENOTYPE':
      return (templates as any).qtlUrl ? (templates as any).qtlUrl + accessionId : templates.baseUrl;
    default:
      return templates.baseUrl;
  }
}; 
