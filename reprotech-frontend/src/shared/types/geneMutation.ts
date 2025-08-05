// Gene/Mutation Explorer Types
// Step 3.12: Gene/Mutation Explorer

export type MutationType = 'SNP' | 'INDEL' | 'CNV' | 'SV' | 'INSERTION' | 'DELETION';

export type ZygosityType = 'HOMOZYGOUS_REF' | 'HETEROZYGOUS' | 'HOMOZYGOUS_ALT' | 'UNKNOWN';

export type FunctionalImpact = 
  | 'SYNONYMOUS'
  | 'MISSENSE'
  | 'NONSENSE'
  | 'FRAMESHIFT'
  | 'SPLICE_SITE'
  | 'REGULATORY'
  | 'INTERGENIC'
  | 'INTRONIC'
  | 'UTR_3'
  | 'UTR_5'
  | 'PROMOTER';

export type FrequencyClass = 'RARE' | 'LOW_FREQUENCY' | 'COMMON' | 'VERY_COMMON';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AnnotationTag = 
  | 'FERTILITY_RISK'
  | 'DISEASE_SUSCEPTIBILITY'
  | 'PRODUCTION_TRAIT'
  | 'BREED_EXCLUSION'
  | 'SHOW_PHENOTYPE'
  | 'WELFARE_CONCERN'
  | 'RESEARCH_INTEREST'
  | 'CLINICAL_RELEVANCE';

export interface GenomicVariant {
  id: string;
  variantId: string; // e.g., rs12345 or custom ID
  chromosome: string;
  position: number;
  referenceAllele: string;
  alternateAllele: string;
  mutationType: MutationType;
  functionalImpact: FunctionalImpact;
  geneSymbol?: string;
  geneName?: string;
  transcriptId?: string;
  proteinChange?: string;
  alleleFrequency: number;
  affectedAnimalCount: number;
  totalAnimalsGenotyped: number;
  frequencyClass: FrequencyClass;
  qualityScore: number;
  created: Date;
  lastUpdated: Date;
}

export interface AnimalGenotype {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed: string;
  sex: string;
  variantId: string;
  zygosity: ZygosityType;
  genotypeCall: string; // e.g., "A/G", "T/T"
  qualityScore: number;
  readDepth?: number;
  genotypeConfidence: number;
  sampleDate: Date;
  analysisDate: Date;
}

export interface VariantAnnotation {
  id: string;
  variantId: string;
  traitAssociation?: string;
  phenotypeDescription?: string;
  riskLevel: RiskLevel;
  comments: string;
  referenceStudy?: string;
  pubmedId?: string;
  externalDbLinks: ExternalDbLink[];
  internalTags: AnnotationTag[];
  annotatedBy: string;
  annotatedDate: Date;
  reviewedBy?: string;
  reviewedDate?: Date;
  isPublished: boolean;
  confidence: number; // 0-100
  metadata: {
    [key: string]: any;
  };
}

export interface ExternalDbLink {
  database: 'ENSEMBL' | 'NCBI' | 'CLINVAR' | 'OMIM' | 'ANIMAL_QTL' | 'SNP_NEXUS' | 'COSMIC' | 'CUSTOM';
  accessionId: string;
  url: string;
  description: string;
  linkType: 'GENE' | 'VARIANT' | 'PHENOTYPE' | 'PATHWAY';
}

export interface TraitAssociation {
  id: string;
  variantId: string;
  traitName: string;
  effectSize: number;
  pValue: number;
  confidenceInterval: [number, number];
  studySize: number;
  effectDirection: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  associationType: 'DIRECT' | 'LINKAGE' | 'CANDIDATE' | 'GWAS';
  heritability?: number;
  studyReference?: string;
  validationStatus: 'VALIDATED' | 'PRELIMINARY' | 'DISPUTED' | 'REPLICATED';
}

export interface GeneRegion {
  id: string;
  geneSymbol: string;
  geneName: string;
  chromosome: string;
  startPosition: number;
  endPosition: number;
  strand: '+' | '-';
  geneType: 'PROTEIN_CODING' | 'NONCODING_RNA' | 'PSEUDOGENE' | 'OTHER';
  description: string;
  variants: string[]; // variant IDs in this region
  knownFunction?: string;
  pathways: string[];
  species: string;
  assembly: string; // e.g., "UMD3.1", "ARS-UCD1.2"
}

export interface MutationFilter {
  searchQuery?: string;
  variantId?: string;
  geneSymbol?: string;
  chromosome?: string;
  positionRange?: {
    start: number;
    end: number;
  };
  mutationTypes?: MutationType[];
  functionalImpacts?: FunctionalImpact[];
  zygosity?: ZygosityType[];
  frequencyClass?: FrequencyClass[];
  riskLevels?: RiskLevel[];
  affectedAnimalRange?: {
    min: number;
    max: number;
  };
  alleleFrequencyRange?: {
    min: number;
    max: number;
  };
  qualityScoreMin?: number;
  species?: string[];
  breeds?: string[];
  annotationTags?: AnnotationTag[];
  hasTraitAssociation?: boolean;
  isAnnotated?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface MutationSearchResult {
  variants: GenomicVariant[];
  totalCount: number;
  filteredCount: number;
  facets: {
    mutationTypes: { [key in MutationType]: number };
    functionalImpacts: { [key in FunctionalImpact]: number };
    frequencyClasses: { [key in FrequencyClass]: number };
    chromosomes: { [chromosome: string]: number };
    riskLevels: { [key in RiskLevel]: number };
  };
  searchTime: number;
}

export interface AnimalTrackingResult {
  variantId: string;
  variant: GenomicVariant;
  genotypes: AnimalGenotype[];
  summary: {
    totalAnimals: number;
    homozygousRef: number;
    heterozygous: number;
    homozygousAlt: number;
    unknown: number;
    byBreed: { [breed: string]: number };
    bySpecies: { [species: string]: number };
  };
}

export interface HeatmapData {
  traits: string[];
  variants: string[];
  associations: {
    [traitIndex: number]: {
      [variantIndex: number]: {
        correlation: number;
        pValue: number;
        effectSize: number;
        significanceLevel: 'HIGH' | 'MODERATE' | 'LOW' | 'NOT_SIGNIFICANT';
      };
    };
  };
}

export interface VariantExportOptions {
  format: 'CSV' | 'TSV' | 'VCF' | 'JSON' | 'EXCEL';
  includeGenotypes: boolean;
  includeAnnotations: boolean;
  includeTraitAssociations: boolean;
  selectedVariants?: string[];
  selectedAnimals?: string[];
  filterByFrequency?: boolean;
  filterByImpact?: boolean;
}

export interface BreedingAlert {
  id: string;
  type: 'RECESSIVE_RISK' | 'HARMFUL_COMBINATION' | 'INBREEDING_RISK' | 'TRAIT_MISMATCH';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  sireId: string;
  damId: string;
  riskVariants: string[];
  description: string;
  recommendation: string;
  probabilityOfIssue: number;
  expectedOutcome?: string;
  alternativeMates?: string[];
  generatedDate: Date;
  reviewed: boolean;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface VariantStatistics {
  totalVariants: number;
  variantsByType: { [key in MutationType]: number };
  variantsByImpact: { [key in FunctionalImpact]: number };
  variantsByFrequency: { [key in FrequencyClass]: number };
  annotatedVariants: number;
  variantsWithTraitAssociations: number;
  variantsWithRiskAnnotations: number;
  averageQualityScore: number;
  chromosomeDistribution: { [chromosome: string]: number };
  geneDistribution: { [gene: string]: number };
  recentlyAdded: number; // last 30 days
  pendingReview: number;
}

export interface GeneExplorerConfiguration {
  enableExternalLinks: boolean;
  defaultDatabases: string[];
  qualityThreshold: number;
  frequencyThreshold: number;
  displaySettings: {
    showQualityScores: boolean;
    showFrequencies: boolean;
    showAnnotations: boolean;
    defaultPageSize: number;
    enableRealTimeSearch: boolean;
  };
  exportSettings: {
    maxExportSize: number;
    allowVCFExport: boolean;
    includeMetadata: boolean;
  };
  accessControl: {
    viewPermissions: string[];
    annotatePermissions: string[];
    exportPermissions: string[];
    adminPermissions: string[];
  };
}

// Predefined configurations
export const MUTATION_TYPE_CONFIG = {
  SNP: {
    label: 'SNP',
    icon: '🔴',
    color: 'blue',
    description: 'Single Nucleotide Polymorphism'
  },
  INDEL: {
    label: 'INDEL',
    icon: '🔶',
    color: 'orange',
    description: 'Insertion/Deletion'
  },
  CNV: {
    label: 'CNV',
    icon: '🔳',
    color: 'purple',
    description: 'Copy Number Variation'
  },
  SV: {
    label: 'SV',
    icon: '🔄',
    color: 'green',
    description: 'Structural Variation'
  },
  INSERTION: {
    label: 'INS',
    icon: '➕',
    color: 'emerald',
    description: 'Insertion'
  },
  DELETION: {
    label: 'DEL',
    icon: '➖',
    color: 'red',
    description: 'Deletion'
  }
};

export const FUNCTIONAL_IMPACT_CONFIG = {
  SYNONYMOUS: {
    label: 'Synonymous',
    icon: '🟢',
    color: 'green',
    severity: 'LOW',
    description: 'No amino acid change'
  },
  MISSENSE: {
    label: 'Missense',
    icon: '🟡',
    color: 'yellow',
    severity: 'MEDIUM',
    description: 'Amino acid change'
  },
  NONSENSE: {
    label: 'Nonsense',
    icon: '🔴',
    color: 'red',
    severity: 'HIGH',
    description: 'Premature stop codon'
  },
  FRAMESHIFT: {
    label: 'Frameshift',
    icon: '🟠',
    color: 'orange',
    severity: 'HIGH',
    description: 'Reading frame shift'
  },
  SPLICE_SITE: {
    label: 'Splice Site',
    icon: '🟣',
    color: 'purple',
    severity: 'HIGH',
    description: 'Affects splicing'
  },
  REGULATORY: {
    label: 'Regulatory',
    icon: '🔵',
    color: 'blue',
    severity: 'MEDIUM',
    description: 'Regulatory region'
  },
  INTERGENIC: {
    label: 'Intergenic',
    icon: '⚪',
    color: 'gray',
    severity: 'LOW',
    description: 'Between genes'
  },
  INTRONIC: {
    label: 'Intronic',
    icon: '🔘',
    color: 'slate',
    severity: 'LOW',
    description: 'Within intron'
  },
  UTR_3: {
    label: "3' UTR",
    icon: '🟤',
    color: 'amber',
    severity: 'LOW',
    description: "3' untranslated region"
  },
  UTR_5: {
    label: "5' UTR",
    icon: '🟫',
    color: 'amber',
    severity: 'LOW',
    description: "5' untranslated region"
  },
  PROMOTER: {
    label: 'Promoter',
    icon: '🔷',
    color: 'cyan',
    severity: 'MEDIUM',
    description: 'Promoter region'
  }
};

export const FREQUENCY_CLASS_CONFIG = {
  RARE: {
    label: 'Rare',
    icon: '💎',
    color: 'purple',
    range: '< 5%',
    threshold: 0.05
  },
  LOW_FREQUENCY: {
    label: 'Low Freq',
    icon: '🔹',
    color: 'blue',
    range: '5-25%',
    threshold: 0.25
  },
  COMMON: {
    label: 'Common',
    icon: '🔸',
    color: 'orange',
    range: '25-75%',
    threshold: 0.75
  },
  VERY_COMMON: {
    label: 'Very Common',
    icon: '🟨',
    color: 'yellow',
    range: '> 75%',
    threshold: 1.0
  }
};

export const RISK_LEVEL_CONFIG = {
  LOW: {
    label: 'Low Risk',
    icon: '🟢',
    color: 'green',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    borderColor: 'border-green-200'
  },
  MEDIUM: {
    label: 'Medium Risk',
    icon: '🟡',
    color: 'yellow',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    borderColor: 'border-yellow-200'
  },
  HIGH: {
    label: 'High Risk',
    icon: '🟠',
    color: 'orange',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-800',
    borderColor: 'border-orange-200'
  },
  CRITICAL: {
    label: 'Critical Risk',
    icon: '🔴',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-200'
  }
};

export const ANNOTATION_TAG_CONFIG = {
  FERTILITY_RISK: {
    label: 'Fertility Risk',
    icon: '🤱',
    color: 'pink',
    category: 'REPRODUCTIVE'
  },
  DISEASE_SUSCEPTIBILITY: {
    label: 'Disease Risk',
    icon: '🏥',
    color: 'red',
    category: 'HEALTH'
  },
  PRODUCTION_TRAIT: {
    label: 'Production',
    icon: '📊',
    color: 'blue',
    category: 'PERFORMANCE'
  },
  BREED_EXCLUSION: {
    label: 'Breed Exclusion',
    icon: '🚫',
    color: 'red',
    category: 'BREEDING'
  },
  SHOW_PHENOTYPE: {
    label: 'Show Trait',
    icon: '🏆',
    color: 'gold',
    category: 'APPEARANCE'
  },
  WELFARE_CONCERN: {
    label: 'Welfare',
    icon: '💝',
    color: 'purple',
    category: 'WELFARE'
  },
  RESEARCH_INTEREST: {
    label: 'Research',
    icon: '🔬',
    color: 'teal',
    category: 'RESEARCH'
  },
  CLINICAL_RELEVANCE: {
    label: 'Clinical',
    icon: '⚕️',
    color: 'green',
    category: 'CLINICAL'
  }
};

// Permission levels for gene/mutation explorer
export const GENE_EXPLORER_PERMISSIONS = {
  genomics_manager: {
    canView: true,
    canAnnotate: true,
    canExport: true,
    canAdmin: true,
    canLinkExternal: true,
    canCreateAlerts: true
  },
  admin: {
    canView: true,
    canAnnotate: true,
    canExport: true,
    canAdmin: true,
    canLinkExternal: true,
    canCreateAlerts: true
  },
  researcher: {
    canView: true,
    canAnnotate: true,
    canExport: true,
    canAdmin: false,
    canLinkExternal: true,
    canCreateAlerts: false
  },
  veterinarian: {
    canView: true,
    canAnnotate: false,
    canExport: false,
    canAdmin: false,
    canLinkExternal: false,
    canCreateAlerts: false
  },
  technician: {
    canView: true,
    canAnnotate: false,
    canExport: false,
    canAdmin: false,
    canLinkExternal: false,
    canCreateAlerts: false
  }
};

export type GeneExplorerPermissionRole = keyof typeof GENE_EXPLORER_PERMISSIONS; 