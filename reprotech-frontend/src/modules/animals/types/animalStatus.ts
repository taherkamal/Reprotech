export enum AnimalSpecies {
  // Domestic Animals
  BOVINE = 'BOVINE',
  OVINE = 'OVINE',
  CAPRINE = 'CAPRINE',
  EQUINE = 'EQUINE',
  CAMELIDAE = 'CAMELIDAE',
  
  // Small Animals
  FELINE = 'FELINE',
  CANINE = 'CANINE',
  
  // Laboratory Animals
  MURINE = 'MURINE',
  RATTUS = 'RATTUS',
  LEPORIDAE = 'LEPORIDAE',
  GUINEA_PIG = 'GUINEA_PIG',
  FERRETS = 'FERRETS',
  
  // Wild Animals
  CERVIDAE = 'CERVIDAE',
  GAZELLE = 'GAZELLE',
  ORYX = 'ORYX',
  WILD_ANIMALS = 'WILD_ANIMALS',
  
  // Birds
  BIRDS = 'BIRDS'
}

export enum AnimalSex {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}

export enum AnimalStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DECEASED = 'DECEASED',
  RETIRED = 'RETIRED',
  QUARANTINED = 'QUARANTINED',
  SOLD = 'SOLD',
  TRANSFERRED = 'TRANSFERRED'
}

export enum AnimalRole {
  DONOR = 'Donor',
  RECIPIENT = 'Recipient',
  SIRE = 'Sire',
  LAB_SAMPLE = 'LabSample',
  REFERENCE = 'Reference',
  // New genomic reference roles
  GENOMIC_REF_BULL = 'GenomicRefBull',
  GENOMIC_REF_COW = 'GenomicRefCow',
  PARENTAGE_STANDARD = 'ParentageStandard',
  KINSHIP_REFERENCE = 'KinshipReference'
}

export enum AnimalPurpose {
  BREEDING = 'Breeding',
  RACING = 'Racing',
  DAIRY = 'Dairy',
  MEAT = 'Meat',
  SHOW = 'Show',
  RESEARCH = 'Research'
}

export enum AnimalAge {
  CALF = 'Calf',
  HEIFER = 'Heifer',     // For females
  BULL_CALF = 'Bull Calf', // Male equivalent of heifer
  ADULT = 'Adult',
  SENILE = 'Senile'
}

export enum CustomerCategory {
  STANDARD = 'Standard',
  PREMIUM = 'Premium',
  VIP = 'VIP',
  RESEARCH = 'Research'
}

// Species-specific configuration
export const SPECIES_CONFIG = {
  // Domestic Animals
  [AnimalSpecies.BOVINE]: {
    label: 'Bovine (Cattle)',
    prefix: 'BV',
    defaultBreeds: ['Holstein', 'Jersey', 'Angus', 'Hereford', 'Charolais', 'Simmental', 'Brahman', 'Limousin'],
    colors: ['Black & White', 'Brown', 'Red', 'White', 'Black', 'Cream to white', 'Gray to red', 'Golden wheat'],
    maxAge: 25,
    weightRange: { min: 400, max: 1100 }
  },
  [AnimalSpecies.OVINE]: {
    label: 'Ovine (Sheep)',
    prefix: 'OV',
    defaultBreeds: ['Merino', 'Suffolk', 'Dorper', 'Romney', 'Awassi', 'Barbados Blackbelly'],
    colors: ['White', 'White with black face', 'White with black head', 'White to brown', 'Brown with black belly'],
    maxAge: 15,
    weightRange: { min: 55, max: 90 }
  },
  [AnimalSpecies.CAPRINE]: {
    label: 'Caprine (Goat)',
    prefix: 'CP',
    defaultBreeds: ['Saanen', 'Nubian', 'Toggenburg', 'Boer', 'Alpine', 'Damascus', 'Angora'],
    colors: ['White', 'Various colors', 'Brown with white markings', 'White with red head', 'Red to brown'],
    maxAge: 15,
    weightRange: { min: 45, max: 90 }
  },
  [AnimalSpecies.EQUINE]: {
    label: 'Equine (Horse)',
    prefix: 'EQ',
    defaultBreeds: ['Arabian', 'Thoroughbred', 'Quarter Horse', 'Friesian', 'Clydesdale'],
    colors: ['Bay, chestnut, gray', 'Bay, chestnut, brown', 'Sorrel, bay, black', 'Black', 'Bay with white markings'],
    maxAge: 30,
    weightRange: { min: 450, max: 900 }
  },
  [AnimalSpecies.CAMELIDAE]: {
    label: 'Camelidae (Camel Family)',
    prefix: 'CM',
    defaultBreeds: ['Dromedary', 'Bactrian', 'Llama', 'Alpaca'],
    colors: ['Brown to beige', 'Brown', 'Various colors', 'Various colors'],
    maxAge: 40,
    weightRange: { min: 70, max: 600 }
  },
  
  // Small Animals
  [AnimalSpecies.FELINE]: {
    label: 'Feline (Cat)',
    prefix: 'FL',
    defaultBreeds: ['Persian', 'Siamese', 'Maine Coon', 'British Shorthair'],
    colors: ['Various colors', 'Cream with dark points', 'Various colors', 'Blue-gray'],
    maxAge: 20,
    weightRange: { min: 4, max: 6 }
  },
  [AnimalSpecies.CANINE]: {
    label: 'Canine (Dog)',
    prefix: 'CN',
    defaultBreeds: ['German Shepherd', 'Labrador Retriever', 'Golden Retriever', 'Saluki'],
    colors: ['Black and tan', 'Yellow, black, chocolate', 'Golden', 'Various colors'],
    maxAge: 18,
    weightRange: { min: 25, max: 35 }
  },
  
  // Laboratory Animals
  [AnimalSpecies.MURINE]: {
    label: 'Murine (Mouse)',
    prefix: 'MU',
    defaultBreeds: ['C57BL/6', 'BALB/c'],
    colors: ['Black', 'White'],
    maxAge: 2,
    weightRange: { min: 0.02, max: 0.03 }
  },
  [AnimalSpecies.RATTUS]: {
    label: 'Rattus (Rat)',
    prefix: 'RT',
    defaultBreeds: ['Wistar', 'Sprague Dawley'],
    colors: ['White', 'White'],
    maxAge: 3,
    weightRange: { min: 0.35, max: 0.40 }
  },
  [AnimalSpecies.LEPORIDAE]: {
    label: 'Leporidae (Rabbit)',
    prefix: 'RB',
    defaultBreeds: ['New Zealand White'],
    colors: ['White'],
    maxAge: 9,
    weightRange: { min: 3.5, max: 4.5 }
  },
  [AnimalSpecies.GUINEA_PIG]: {
    label: 'Guinea Pig',
    prefix: 'GP',
    defaultBreeds: ['Hartley'],
    colors: ['Various colors'],
    maxAge: 8,
    weightRange: { min: 0.7, max: 0.9 }
  },
  [AnimalSpecies.FERRETS]: {
    label: 'Ferrets',
    prefix: 'FR',
    defaultBreeds: ['Domestic Ferret'],
    colors: ['Various colors'],
    maxAge: 8,
    weightRange: { min: 1.2, max: 1.8 }
  },
  
  // Wild Animals
  [AnimalSpecies.CERVIDAE]: {
    label: 'Cervidae (Deer Family)',
    prefix: 'CV',
    defaultBreeds: ['White-tailed Deer', 'Red Deer'],
    colors: ['Brown with white tail', 'Reddish brown'],
    maxAge: 20,
    weightRange: { min: 70, max: 200 }
  },
  [AnimalSpecies.GAZELLE]: {
    label: 'Gazelle',
    prefix: 'GZ',
    defaultBreeds: ['Arabian Gazelle', 'Dorcas Gazelle'],
    colors: ['Tan with white', 'Sandy brown'],
    maxAge: 15,
    weightRange: { min: 20, max: 25 }
  },
  [AnimalSpecies.ORYX]: {
    label: 'Oryx',
    prefix: 'OR',
    defaultBreeds: ['Arabian Oryx'],
    colors: ['White with black markings'],
    maxAge: 20,
    weightRange: { min: 65, max: 75 }
  },
  [AnimalSpecies.WILD_ANIMALS]: {
    label: 'Other Wild Animals',
    prefix: 'WA',
    defaultBreeds: ['Various Wild Species'],
    colors: ['Natural coloration'],
    maxAge: 20,
    weightRange: { min: 5, max: 200 }
  },
  
  // Birds
  [AnimalSpecies.BIRDS]: {
    label: 'Birds',
    prefix: 'BD',
    defaultBreeds: ['Chicken', 'Turkey', 'Duck', 'Goose'],
    colors: ['Various colors', 'Bronze to white', 'Various colors', 'White to gray'],
    maxAge: 10,
    weightRange: { min: 2, max: 8 }
  }
};

// Role configuration with colors and module associations
export const ROLE_CONFIG = {
  [AnimalRole.DONOR]: {
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: '🫀',
    description: 'Animal used for genetic material donation',
    associatedModules: ['flushing', 'embryo-collection', 'breeding']
  },
  [AnimalRole.RECIPIENT]: {
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    icon: '🤱',
    description: 'Animal receiving embryos or genetic material',
    associatedModules: ['embryo-transfer', 'pregnancy-monitoring']
  },
  [AnimalRole.SIRE]: {
    color: 'bg-green-100 text-green-700 border-green-200',
    icon: '♂️',
    description: 'Male breeding animal',
    associatedModules: ['semen-collection', 'breeding', 'genomics']
  },
  [AnimalRole.LAB_SAMPLE]: {
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    icon: '🧪',
    description: 'Animal providing samples for laboratory analysis',
    associatedModules: ['laboratory', 'lab-results', 'biobank']
  },
  [AnimalRole.REFERENCE]: {
    color: 'bg-orange-100 text-orange-700 border-orange-200',
    icon: '📊',
    description: 'Reference animal for genomic and research studies',
    associatedModules: ['genomics', 'snp-analysis', 'phenotype']
  },
  [AnimalRole.GENOMIC_REF_BULL]: {
    color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    icon: '🧬',
    description: 'Genomic reference bull for kinship analysis and parentage finding',
    associatedModules: ['genomic-intelligence', 'snp-analysis', 'parentage-finder', 'kinship-analysis']
  },
  [AnimalRole.GENOMIC_REF_COW]: {
    color: 'bg-pink-100 text-pink-700 border-pink-200',
    icon: '🐄',
    description: 'Genomic reference cow for kinship analysis and parentage finding',
    associatedModules: ['genomic-intelligence', 'snp-analysis', 'parentage-finder', 'kinship-analysis']
  },
  [AnimalRole.PARENTAGE_STANDARD]: {
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: '👨‍👩‍👧‍👦',
    description: 'Standard animal for parentage verification and validation',
    associatedModules: ['genomic-intelligence', 'parentage-finder', 'breeding']
  },
  [AnimalRole.KINSHIP_REFERENCE]: {
    color: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    icon: '🌳',
    description: 'Reference animal for kinship matrix construction and relationship analysis',
    associatedModules: ['genomic-intelligence', 'kinship-analysis', 'family-tree']
  }
};

// Status configuration with colors and workflows
export const STATUS_CONFIG = {
  [AnimalStatus.ACTIVE]: {
    color: 'bg-green-100 text-green-800',
    icon: '✅',
    description: 'Animal is currently active in the system',
    autoReleaseInternalNumber: false
  },
  [AnimalStatus.INACTIVE]: {
    color: 'bg-gray-100 text-gray-800',
    icon: '⏸️',
    description: 'Animal is temporarily inactive',
    autoReleaseInternalNumber: false
  },
  [AnimalStatus.DECEASED]: {
    color: 'bg-red-100 text-red-800',
    icon: '💀',
    description: 'Animal is deceased',
    autoReleaseInternalNumber: true
  },
  [AnimalStatus.RETIRED]: {
    color: 'bg-orange-100 text-orange-800',
    icon: '🏖️',
    description: 'Animal has been retired from active service',
    autoReleaseInternalNumber: true
  },
  [AnimalStatus.QUARANTINED]: {
    color: 'bg-yellow-100 text-yellow-800',
    icon: '🔒',
    description: 'Animal is under quarantine',
    autoReleaseInternalNumber: true
  },
  [AnimalStatus.SOLD]: {
    color: 'bg-blue-100 text-blue-800',
    icon: '💰',
    description: 'Animal has been sold',
    autoReleaseInternalNumber: false
  },
  [AnimalStatus.TRANSFERRED]: {
    color: 'bg-indigo-100 text-indigo-800',
    icon: '🔄',
    description: 'Animal has been transferred to another facility',
    autoReleaseInternalNumber: false
  }
};

// Validation rules - SIMPLIFIED
export const VALIDATION_RULES = {
  animalID: {
    pattern: /^.+$/, // Accept any non-empty string
    example: 'Any format accepted'
  },
  internalNumber: {
    pattern: /^.+$/, // Accept any non-empty string
    example: 'Any format accepted'
  },
  microchip: {
    minLength: 10,
    maxLength: 20
  },
  age: {
    min: 0,
    max: 50
  },
  weight: {
    min: 0,
    max: 5000
  }
};

// Default values for new animals
export const DEFAULT_VALUES = {
  status: AnimalStatus.ACTIVE,
  sex: AnimalSex.FEMALE,
  species: AnimalSpecies.BOVINE,
  registrationDate: () => new Date().toISOString().split('T')[0],
  roles: [] as string[],
  internalNumberHistory: [] as any[]
}; 
