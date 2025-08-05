// Reproduction Module - Core Type Definitions
export interface ReproductionCycle {
  id: string;
  animalId: string;
  cycleNumber: number;
  cycleType: 'NATURAL' | 'SYNCHRONIZED' | 'ARTIFICIAL' | 'CONTROLLED';
  startDate: string;
  endDate?: string;
  cycleLength: number;
  cycleStatus: 'ACTIVE' | 'COMPLETED' | 'INTERRUPTED' | 'ABNORMAL';
  reproductiveGoal: ReproductiveGoal;
  phases: CyclePhase[];
  events: ReproductiveEvent[];
  hormonalProfile: HormonalMeasurement[];
  treatmentProtocol?: TreatmentProtocol;
  outcome: CycleOutcome;
  fertilityAssessment: FertilityAssessment;
  aiService?: ArtificialInsemination;
  pregnancyResult?: PregnancyResult;
  complications: Complication[];
  economicData: EconomicData;
  qualityMetrics: QualityMetrics;
  notes: string;
  attachments: string[];
  lastUpdated: string;
  createdAt: string;
}

export interface CyclePhase {
  phaseId: string;
  phaseName: string;
  phaseType: 'PROESTRUS' | 'ESTRUS' | 'METESTRUS' | 'DIESTRUS' | 'ANESTRUS' | 'LUTEAL' | 'FOLLICULAR';
  startDate: string;
  endDate?: string;
  duration: number;
  expectedDuration: number;
  characteristics: PhaseCharacteristic[];
  hormoneLevels: { [hormone: string]: number };
  clinicalSigns: ClinicalSign[];
  abnormalities: string[];
  interventions: Intervention[];
  qualityScore: number;
  notes: string;
}

export interface PhaseCharacteristic {
  characteristic: string;
  value: string | number | boolean;
  unit?: string;
  normal: boolean;
  significance: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  observedBy: string;
  observationTime: string;
}

export interface ClinicalSign {
  signType: 'BEHAVIORAL' | 'PHYSICAL' | 'PHYSIOLOGICAL' | 'ANATOMICAL';
  sign: string;
  intensity: 'MILD' | 'MODERATE' | 'STRONG' | 'EXTREME';
  duration: number;
  frequency: 'RARE' | 'OCCASIONAL' | 'FREQUENT' | 'CONTINUOUS';
  firstObserved: string;
  lastObserved: string;
  normalForPhase: boolean;
  observedBy: string;
}

export interface Intervention {
  interventionType: 'HORMONAL' | 'SURGICAL' | 'NUTRITIONAL' | 'MANAGEMENT' | 'DIAGNOSTIC';
  intervention: string;
  purpose: string;
  timing: string;
  dosage?: string;
  route?: string;
  duration?: number;
  effectiveness: number;
  sideEffects: string[];
  cost: number;
  performedBy: string;
  notes: string;
}

export interface ReproductiveEvent {
  eventId: string;
  eventType: ReproductiveEventType;
  eventDate: string;
  eventTime: string;
  cycleDay: number;
  description: string;
  severity: 'NORMAL' | 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
  duration: number;
  location: string;
  observedBy: string;
  diagnosticMethods: string[];
  findings: EventFinding[];
  treatments: Treatment[];
  followUpRequired: boolean;
  followUpDate?: string;
  outcome: 'SUCCESSFUL' | 'PARTIALLY_SUCCESSFUL' | 'UNSUCCESSFUL' | 'COMPLICATIONS' | 'PENDING';
  economicImpact: number;
  qualityScore: number;
  validated: boolean;
  validatedBy?: string;
  notes: string;
  attachments: string[];
}

export interface EventFinding {
  findingType: 'CLINICAL' | 'ULTRASOUND' | 'HORMONAL' | 'BEHAVIORAL' | 'ANATOMICAL';
  finding: string;
  value?: number;
  unit?: string;
  normalRange?: { min: number; max: number };
  interpretation: string;
  significance: 'NORMAL' | 'ABNORMAL' | 'BORDERLINE' | 'CRITICAL';
  confidence: number;
  method: string;
  instrument?: string;
  operator: string;
}

export interface Treatment {
  treatmentId: string;
  treatmentType: 'HORMONAL' | 'ANTIBIOTIC' | 'ANTI_INFLAMMATORY' | 'SURGICAL' | 'SUPPORTIVE' | 'PREVENTIVE';
  medication: string;
  dosage: string;
  route: 'ORAL' | 'INJECTION' | 'TOPICAL' | 'INTRAVENOUS' | 'INTRAUTERINE' | 'INTRAVAGINAL';
  frequency: string;
  duration: number;
  startDate: string;
  endDate?: string;
  indication: string;
  effectiveness: number;
  sideEffects: string[];
  contraindications: string[];
  withdrawalPeriod: number;
  cost: number;
  prescribedBy: string;
  administeredBy: string;
  compliance: number;
  notes: string;
}

export interface HormonalMeasurement {
  measurementId: string;
  hormone: HormoneType;
  value: number;
  unit: string;
  referenceRange: { min: number; max: number };
  sampleType: 'BLOOD' | 'MILK' | 'URINE' | 'SALIVA' | 'TISSUE';
  collectionDate: string;
  collectionTime: string;
  cycleDay: number;
  fasting: boolean;
  stressLevel: 'LOW' | 'NORMAL' | 'ELEVATED' | 'HIGH';
  methodology: string;
  laboratory: string;
  technician: string;
  qualityControl: string;
  result: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
  interpretation: string;
  clinicalSignificance: string;
  validated: boolean;
  cost: number;
  notes: string;
}

export interface TreatmentProtocol {
  protocolId: string;
  protocolName: string;
  protocolType: 'SYNCHRONIZATION' | 'SUPEROVULATION' | 'ESTRUS_INDUCTION' | 'LUTEAL_REGRESSION' | 'PREGNANCY_MAINTENANCE';
  species: string;
  breed?: string;
  purpose: string;
  description: string;
  steps: ProtocolStep[];
  duration: number;
  successRate: number;
  cost: number;
  sideEffects: string[];
  contraindications: string[];
  prerequisites: string[];
  monitoringRequirements: string[];
  qualityControls: string[];
  economicBenefit: number;
  literatureReferences: string[];
  validationStudies: string[];
  lastReviewed: string;
  version: string;
  active: boolean;
  approvedBy: string;
}

export interface ProtocolStep {
  stepNumber: number;
  day: number;
  time: string;
  action: 'INJECTION' | 'IMPLANT' | 'DEVICE_INSERTION' | 'DEVICE_REMOVAL' | 'EXAMINATION' | 'SAMPLING' | 'ARTIFICIAL_INSEMINATION';
  medication?: string;
  dosage?: string;
  route?: string;
  site?: string;
  duration?: number;
  instructions: string;
  criticalPoint: boolean;
  alternatives: string[];
  troubleshooting: string[];
  expectedResponse: string;
  monitoringRequired: boolean;
  cost: number;
  notes: string;
}

export interface CycleOutcome {
  outcomeType: 'SUCCESSFUL_CONCEPTION' | 'FAILED_CONCEPTION' | 'ABNORMAL_CYCLE' | 'TREATMENT_FAILURE' | 'COMPLICATION';
  pregnancyAchieved: boolean;
  pregnancyConfirmationDate?: string;
  pregnancyConfirmationMethod?: string;
  conceptionRate: number;
  cycleEfficiency: number;
  economicValue: number;
  factors: OutcomeFactor[];
  lessonsLearned: string[];
  recommendations: string[];
  nextCycleRecommendations: string[];
}

export interface OutcomeFactor {
  factorType: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  factor: string;
  impact: 'MINOR' | 'MODERATE' | 'MAJOR' | 'CRITICAL';
  controllable: boolean;
  recommendation: string;
}

export interface FertilityAssessment {
  assessmentDate: string;
  assessmentType: 'ROUTINE' | 'DIAGNOSTIC' | 'PRE_BREEDING' | 'POST_BREEDING' | 'PROBLEM_INVESTIGATION';
  overallFertilityScore: number;
  fertilityStatus: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'INFERTILE';
  reproductiveHistory: ReproductiveHistory;
  anatomicalAssessment: AnatomicalAssessment;
  functionalAssessment: FunctionalAssessment;
  geneticFactors: GeneticFactor[];
  environmentalFactors: EnvironmentalFactor[];
  managementFactors: ManagementFactor[];
  healthFactors: HealthFactor[];
  recommendations: FertilityRecommendation[];
  prognosis: string;
  treatmentPlan?: TreatmentPlan;
  monitoringPlan: MonitoringPlan;
  economicAssessment: EconomicAssessment;
  lastUpdated: string;
}

export interface ReproductiveHistory {
  totalBreedings: number;
  successfulBreedings: number;
  totalPregnancies: number;
  liveCalves: number;
  stillbirths: number;
  abortions: number;
  conception_rate: number;
  calving_rate: number;
  calving_interval: number;
  daysOpen: number;
  servicesPerConception: number;
  ageAtFirstCalving: number;
  totalLactations: number;
  averageLactationLength: number;
  averageDaysOpen: number;
  reproductiveDisorders: string[];
  complications: string[];
}

export interface AnatomicalAssessment {
  reproductiveTract: TractAssessment;
  ovaries: OvaryAssessment;
  uterus: UterusAssessment;
  cervix: CervixAssessment;
  vagina: VaginaAssessment;
  mammaryGland?: MammaryAssessment;
  bodyCondition: BodyConditionAssessment;
  overallAnatomy: 'NORMAL' | 'MINOR_ABNORMALITIES' | 'MODERATE_ABNORMALITIES' | 'SEVERE_ABNORMALITIES';
}

export interface TractAssessment {
  symmetry: 'NORMAL' | 'ASYMMETRIC';
  tone: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  size: 'NORMAL' | 'ENLARGED' | 'REDUCED';
  abnormalities: string[];
  pathology: string[];
  functionalCapacity: number;
}

export interface OvaryAssessment {
  leftOvary: OvaryDetails;
  rightOvary: OvaryDetails;
  cyclicity: 'CYCLING' | 'ACYCLIC' | 'IRREGULAR';
  ovulationRate: number;
  follicularActivity: 'ACTIVE' | 'MODERATE' | 'POOR' | 'ABSENT';
  lutealActivity: 'ACTIVE' | 'MODERATE' | 'POOR' | 'ABSENT';
}

export interface OvaryDetails {
  size: { length: number; width: number; height: number };
  weight?: number;
  consistency: 'FIRM' | 'SOFT' | 'CYSTIC' | 'HARD';
  surface: 'SMOOTH' | 'IRREGULAR' | 'NODULAR';
  follicles: FollicleDetails[];
  corporeaLutea: CLDetails[];
  cysts: CystDetails[];
  abnormalities: string[];
  functionalStatus: 'ACTIVE' | 'INACTIVE' | 'ABNORMAL';
}

export interface FollicleDetails {
  follicleId: string;
  diameter: number;
  stage: 'PRIMORDIAL' | 'PRIMARY' | 'SECONDARY' | 'ANTRAL' | 'PREOVULATORY' | 'ATRETIC';
  quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  viability: number;
  maturity: number;
  estimatedOvulationTime?: string;
}

export interface CLDetails {
  clId: string;
  diameter: number;
  age: number;
  stage: 'EARLY' | 'MATURE' | 'REGRESSING' | 'REGRESSED';
  echogenicity: 'HYPERECHOIC' | 'ISOECHOIC' | 'HYPOECHOIC' | 'ANECHOIC';
  bloodFlow: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'POOR' | 'ABSENT';
  progesteroneProduction: number;
  functionality: number;
}

export interface CystDetails {
  cystId: string;
  type: 'FOLLICULAR' | 'LUTEAL' | 'PARAOVARIAN' | 'DERMOID' | 'OTHER';
  diameter: number;
  duration: number;
  progression: 'RESOLVING' | 'STABLE' | 'GROWING';
  impact: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
  treatment: string;
}

export interface UterusAssessment {
  horns: HornAssessment;
  body: UterineBodyAssessment;
  endometrium: EndometriumAssessment;
  myometrium: MyometriumAssessment;
  vascularity: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'POOR';
  contractility: 'STRONG' | 'MODERATE' | 'WEAK' | 'ABSENT';
  abnormalities: string[];
  infections: string[];
  pathology: string[];
}

export interface HornAssessment {
  left: HornDetails;
  right: HornDetails;
  symmetry: 'SYMMETRIC' | 'ASYMMETRIC';
  tone: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

export interface HornDetails {
  diameter: number;
  length: number;
  thickness: number;
  tone: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  contractility: 'STRONG' | 'MODERATE' | 'WEAK' | 'ABSENT';
  fluid: boolean;
  fluidType?: 'CLEAR' | 'TURBID' | 'PURULENT' | 'BLOODY';
  abnormalities: string[];
}

export interface UterineBodyAssessment {
  diameter: number;
  length: number;
  tone: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  position: 'NORMAL' | 'ANTEVERTED' | 'RETROVERTED' | 'PROLAPSED';
  abnormalities: string[];
}

export interface EndometriumAssessment {
  thickness: number;
  echogenicity: 'HYPERECHOIC' | 'ISOECHOIC' | 'HYPOECHOIC' | 'HETEROGENEOUS';
  vascularity: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'POOR';
  glandularActivity: 'HIGH' | 'MODERATE' | 'LOW' | 'ABSENT';
  receptivity: number;
  pathology: string[];
  biopsy?: BiopsyResult;
}

export interface BiopsyResult {
  biopsyDate: string;
  histology: string;
  inflammation: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
  fibrosis: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
  glandularChanges: string[];
  diagnosis: string;
  prognosis: string;
  treatment: string;
}

export interface MyometriumAssessment {
  thickness: number;
  echogenicity: 'UNIFORM' | 'HETEROGENEOUS';
  contractility: 'NORMAL' | 'HYPERCONTRACTILE' | 'HYPOCONTRACTILE' | 'ACONTRACTILE';
  fibrosis: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
  abnormalities: string[];
}

export interface CervixAssessment {
  diameter: number;
  length: number;
  position: 'CENTRAL' | 'DEVIATED' | 'PROLAPSED';
  consistency: 'FIRM' | 'SOFT' | 'HARD';
  patency: 'OPEN' | 'PARTIALLY_OPEN' | 'CLOSED' | 'STENOTIC';
  mucus: MucusAssessment;
  abnormalities: string[];
  pathology: string[];
}

export interface MucusAssessment {
  quantity: 'ABUNDANT' | 'MODERATE' | 'MINIMAL' | 'ABSENT';
  consistency: 'WATERY' | 'VISCOUS' | 'THICK' | 'PURULENT';
  color: 'CLEAR' | 'WHITE' | 'YELLOW' | 'BROWN' | 'RED' | 'GREEN';
  odor: 'NORMAL' | 'ABNORMAL';
  cellularity: string;
  crystallization: 'TYPICAL' | 'ATYPICAL' | 'ABSENT';
  spinnbarkeit: number;
  ph: number;
}

export interface VaginaAssessment {
  diameter: number;
  length: number;
  elasticity: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  mucosa: 'NORMAL' | 'HYPEREMIC' | 'PALE' | 'ULCERATED';
  discharge: DischargeAssessment;
  abnormalities: string[];
  pathology: string[];
}

export interface DischargeAssessment {
  present: boolean;
  quantity: 'MINIMAL' | 'MODERATE' | 'ABUNDANT';
  consistency: 'WATERY' | 'MUCOID' | 'PURULENT' | 'BLOODY';
  color: string;
  odor: 'NORMAL' | 'ABNORMAL';
  microscopy: string;
  culture: CultureResult[];
}

export interface CultureResult {
  organism: string;
  sensitivity: { [antibiotic: string]: 'SENSITIVE' | 'INTERMEDIATE' | 'RESISTANT' };
  count: number;
  significance: 'PATHOGENIC' | 'OPPORTUNISTIC' | 'COMMENSAL' | 'CONTAMINANT';
}

export interface MammaryAssessment {
  quarters: QuarterAssessment[];
  udderShape: 'IDEAL' | 'PENDULOUS' | 'TIGHT' | 'ASYMMETRIC';
  udderTexture: 'SOFT' | 'FIRM' | 'HARD' | 'EDEMATOUS';
  teatShape: 'IDEAL' | 'BOTTLE' | 'FUNNEL' | 'INVERTED';
  teatPlacement: 'IDEAL' | 'CLOSE' | 'WIDE' | 'UNEVEN';
  milkQuality: MilkQualityAssessment;
  abnormalities: string[];
  pathology: string[];
}

export interface QuarterAssessment {
  quarter: 'FRONT_LEFT' | 'FRONT_RIGHT' | 'REAR_LEFT' | 'REAR_RIGHT';
  size: 'NORMAL' | 'ENLARGED' | 'REDUCED' | 'ABSENT';
  consistency: 'SOFT' | 'FIRM' | 'HARD' | 'NODULAR';
  temperature: 'NORMAL' | 'ELEVATED' | 'REDUCED';
  milk: 'NORMAL' | 'ABNORMAL' | 'ABSENT';
  somaticCellCount: number;
  pathology: string[];
}

export interface MilkQualityAssessment {
  appearance: 'NORMAL' | 'CLOTTED' | 'WATERY' | 'BLOODY' | 'DISCOLORED';
  color: string;
  consistency: 'NORMAL' | 'THICK' | 'THIN' | 'CLOTTED';
  somaticCellCount: number;
  bacterialCount: number;
  conductivity: number;
  pH: number;
  composition: MilkComposition;
}

export interface MilkComposition {
  fat: number;
  protein: number;
  lactose: number;
  solidsNotFat: number;
  totalSolids: number;
  urea: number;
  minerals: { [mineral: string]: number };
}

export interface BodyConditionAssessment {
  bcs: number;
  scale: '1-5' | '1-9';
  areas: BodyAreaScore[];
  weightEstimate: number;
  frameSizeScore: number;
  musclingScore: number;
  fatCover: 'INSUFFICIENT' | 'ADEQUATE' | 'EXCESSIVE';
  nutritionalStatus: 'POOR' | 'ADEQUATE' | 'GOOD' | 'EXCELLENT';
  recommendations: string[];
}

export interface BodyAreaScore {
  area: 'SPINE' | 'RIBS' | 'TAILHEAD' | 'HOOKS' | 'PINS' | 'THURL';
  score: number;
  palpation: 'PROMINENT' | 'VISIBLE' | 'SMOOTH' | 'ROUNDED' | 'BURIED';
  description: string;
}

export interface FunctionalAssessment {
  hormonalFunction: HormonalFunction;
  ovulationFunction: OvulationFunction;
  lutealFunction: LutealFunction;
  uterineFunction: UterineFunction;
  gameteQuality: GameteQuality;
  fertilizationCapacity: FertilizationCapacity;
  embryonicDevelopment: EmbryonicDevelopment;
  maternalRecognition: MaternalRecognition;
  placentalFunction?: PlacentalFunction;
  behavioralFunction: BehavioralFunction;
}

export interface HormonalFunction {
  hormonalProfile: { [hormone: string]: HormoneProfile };
  cyclicity: 'REGULAR' | 'IRREGULAR' | 'ACYCLIC';
  feedbackMechanisms: 'NORMAL' | 'IMPAIRED';
  responsiveness: 'NORMAL' | 'HYPER_RESPONSIVE' | 'HYPO_RESPONSIVE';
  metabolicInfluence: 'NORMAL' | 'NEGATIVE' | 'POSITIVE';
}

export interface HormoneProfile {
  baseline: number;
  peak: number;
  nadir: number;
  cyclePattern: 'NORMAL' | 'ABNORMAL';
  feedback: 'NORMAL' | 'IMPAIRED';
  responsiveness: number;
}

export interface OvulationFunction {
  ovulationRate: number;
  ovulationTiming: 'NORMAL' | 'EARLY' | 'LATE' | 'IRREGULAR';
  ovulationEfficiency: number;
  follicularDynamics: 'NORMAL' | 'ABNORMAL';
  dominance: 'NORMAL' | 'CO_DOMINANCE' | 'PERSISTENCE' | 'ATRESIA';
  predictability: number;
}

export interface LutealFunction {
  lutealPhaseLength: number;
  progesteroneProfile: ProgesteroneProfile;
  lutealQuality: 'EXCELLENT' | 'GOOD' | 'POOR' | 'INADEQUATE';
  regressionMechanism: 'NORMAL' | 'DELAYED' | 'PREMATURE' | 'INCOMPLETE';
  responsiveness: number;
}

export interface ProgesteroneProfile {
  peakLevel: number;
  duration: number;
  area_under_curve: number;
  luteolysis: 'NORMAL' | 'DELAYED' | 'PREMATURE' | 'INCOMPLETE';
  maintenance: 'ADEQUATE' | 'INADEQUATE';
}

export interface UterineFunction {
  contractility: 'NORMAL' | 'HYPERCONTRACTILE' | 'HYPOCONTRACTILE';
  clearance: 'EFFICIENT' | 'MODERATE' | 'POOR';
  environment: 'OPTIMAL' | 'SUBOPTIMAL' | 'HOSTILE';
  receptivity: 'HIGH' | 'MODERATE' | 'LOW';
  immune_function: 'NORMAL' | 'OVERACTIVE' | 'SUPPRESSED';
}

export interface GameteQuality {
  oocyteQuality: OocyteQuality;
  spermQuality?: SpermQuality;
  compatibilityIndex: number;
}

export interface OocyteQuality {
  morphology: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  maturation: 'COMPLETE' | 'PARTIAL' | 'IMMATURE';
  viability: number;
  fertilizability: number;
  developmentalCompetence: number;
  chromosomalIntegrity: 'NORMAL' | 'ABNORMAL' | 'UNKNOWN';
}

export interface SpermQuality {
  concentration: number;
  motility: number;
  morphology: number;
  viability: number;
  acrosome: number;
  capacitation: number;
  bindingCapacity: number;
  dnaIntegrity: number;
}

export interface FertilizationCapacity {
  fertilizationRate: number;
  penetrationRate: number;
  polyspermy: number;
  pronuclearFormation: number;
  earlyCleavage: number;
  factors: FertilizationFactor[];
}

export interface FertilizationFactor {
  factor: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  magnitude: number;
  controllable: boolean;
}

export interface EmbryonicDevelopment {
  cleavageRate: number;
  blastocystRate: number;
  hatching: number;
  quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  viability: number;
  chromosomalNormality: number;
  metabolicProfile: 'NORMAL' | 'ABNORMAL';
}

export interface MaternalRecognition {
  timing: 'NORMAL' | 'EARLY' | 'LATE' | 'ABSENT';
  interferon: number;
  signaling: 'ADEQUATE' | 'INADEQUATE';
  response: 'NORMAL' | 'ABNORMAL';
  success: number;
}

export interface PlacentalFunction {
  implantation: 'NORMAL' | 'DELAYED' | 'ABNORMAL';
  vascularization: 'ADEQUATE' | 'INADEQUATE';
  hormone_production: 'NORMAL' | 'ABNORMAL';
  nutrient_transfer: 'EFFICIENT' | 'POOR';
  waste_removal: 'EFFICIENT' | 'POOR';
  barrier_function: 'INTACT' | 'COMPROMISED';
}

export interface BehavioralFunction {
  estrusBehavior: 'STRONG' | 'MODERATE' | 'WEAK' | 'SILENT';
  matingBehavior: 'NORMAL' | 'ABNORMAL' | 'ABSENT';
  maternalBehavior: 'EXCELLENT' | 'GOOD' | 'POOR' | 'ABSENT';
  socialInteraction: 'NORMAL' | 'AGGRESSIVE' | 'SUBMISSIVE' | 'ISOLATED';
  stressResponse: 'NORMAL' | 'EXAGGERATED' | 'BLUNTED';
}

export interface GeneticFactor {
  factorType: 'CHROMOSOMAL' | 'SINGLE_GENE' | 'POLYGENIC' | 'EPIGENETIC';
  factor: string;
  impact: 'BENEFICIAL' | 'DETRIMENTAL' | 'NEUTRAL';
  inheritance: 'DOMINANT' | 'RECESSIVE' | 'X_LINKED' | 'POLYGENIC';
  penetrance: number;
  frequency: number;
  testing: 'AVAILABLE' | 'RESEARCH' | 'NOT_AVAILABLE';
  recommendation: string;
}

export interface EnvironmentalFactor {
  factorType: 'CLIMATE' | 'NUTRITION' | 'HOUSING' | 'DISEASE' | 'TOXIN';
  factor: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  duration: 'ACUTE' | 'CHRONIC' | 'INTERMITTENT';
  controllable: boolean;
  recommendation: string;
}

export interface ManagementFactor {
  factorType: 'BREEDING' | 'NUTRITION' | 'HEALTH' | 'HOUSING' | 'HANDLING';
  factor: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  importance: 'HIGH' | 'MEDIUM' | 'LOW';
  currentStatus: 'EXCELLENT' | 'GOOD' | 'POOR' | 'ABSENT';
  recommendation: string;
  priority: number;
}

export interface HealthFactor {
  condition: string;
  category: 'INFECTIOUS' | 'METABOLIC' | 'NUTRITIONAL' | 'TOXIC' | 'GENETIC' | 'TRAUMATIC';
  severity: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
  impact: 'MINIMAL' | 'MODERATE' | 'SIGNIFICANT' | 'SEVERE';
  treatability: 'CURABLE' | 'MANAGEABLE' | 'PROGRESSIVE' | 'TERMINAL';
  prognosis: 'EXCELLENT' | 'GOOD' | 'GUARDED' | 'POOR' | 'GRAVE';
  treatment: string;
  monitoring: string;
}

export interface FertilityRecommendation {
  recommendationType: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM' | 'PREVENTIVE';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation: string;
  rationale: string;
  expectedBenefit: string;
  timeframe: string;
  cost: number;
  riskBenefit: string;
  alternatives: string[];
  monitoring: string;
}

export interface TreatmentPlan {
  planId: string;
  objectives: string[];
  treatments: PlannedTreatment[];
  timeline: string;
  expectedOutcome: string;
  successCriteria: string[];
  monitoringPlan: MonitoringPlan;
  alternativePlans: string[];
  costEstimate: number;
  riskAssessment: string;
}

export interface PlannedTreatment {
  treatmentType: string;
  description: string;
  timing: string;
  duration: number;
  dosage: string;
  route: string;
  frequency: string;
  cost: number;
  expectedResponse: string;
  sideEffects: string[];
  monitoring: string[];
}

export interface MonitoringPlan {
  frequency: string;
  parameters: MonitoringParameter[];
  methods: string[];
  responsibilities: string[];
  schedule: MonitoringSchedule[];
  alerts: AlertCriteria[];
}

export interface MonitoringParameter {
  parameter: string;
  method: string;
  frequency: string;
  normalRange: { min: number; max: number };
  actionThresholds: { [level: string]: number };
  responsibility: string;
}

export interface MonitoringSchedule {
  date: string;
  parameters: string[];
  responsible: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'MISSED' | 'CANCELLED';
  results?: { [parameter: string]: any };
  notes?: string;
}

export interface AlertCriteria {
  parameter: string;
  condition: string;
  threshold: number;
  action: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';
  notification: string[];
}

export interface EconomicAssessment {
  currentValue: number;
  potentialValue: number;
  treatmentCost: number;
  opportunityCost: number;
  expectedReturn: number;
  paybackPeriod: number;
  riskAdjustedValue: number;
  scenarios: EconomicScenario[];
}

export interface EconomicScenario {
  scenario: string;
  probability: number;
  outcome: string;
  value: number;
  timeframe: string;
}

export interface ArtificialInsemination {
  aiId: string;
  serviceDate: string;
  serviceTime: string;
  cycleDay: number;
  aiTechnician: string;
  sireId: string;
  semenBatch: string;
  semenQuality: SemenQuality;
  technique: 'CONVENTIONAL' | 'FIXED_TIME' | 'DEEP_UTERINE' | 'LAPAROSCOPIC';
  siteOfDeposition: 'CERVICAL' | 'UTERINE_BODY' | 'UTERINE_HORN' | 'DEEP_HORN';
  semenVolume: number;
  spermCount: number;
  dilution: string;
  timing: AITiming;
  complications: AIComplication[];
  outcome: AIOutcome;
  cost: number;
  followUp: FollowUpSchedule;
  notes: string;
}

export interface SemenQuality {
  collectionDate: string;
  volume: number;
  concentration: number;
  totalSperm: number;
  motility: number;
  progressiveMotility: number;
  morphology: number;
  viability: number;
  acrosomeIntegrity: number;
  dnaIntegrity: number;
  extender: string;
  storage: 'FRESH' | 'COOLED' | 'FROZEN';
  thawingSurvival?: number;
  qualityGrade: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

export interface AITiming {
  ovulationPredicted: string;
  timingRelativeToOvulation: number;
  timingAccuracy: 'OPTIMAL' | 'GOOD' | 'SUBOPTIMAL' | 'POOR';
  factors: string[];
}

export interface AIComplication {
  complicationType: 'TECHNICAL' | 'ANATOMICAL' | 'INFECTIOUS' | 'BEHAVIORAL';
  description: string;
  severity: 'MINOR' | 'MODERATE' | 'MAJOR';
  resolution: string;
  impact: string;
}

export interface AIOutcome {
  immediateOutcome: 'SUCCESSFUL' | 'DIFFICULT' | 'INCOMPLETE' | 'FAILED';
  qualityAssessment: number;
  fertilizationPotential: number;
  predictedSuccess: number;
  factors: string[];
}

export interface FollowUpSchedule {
  pregnancyCheck: string;
  method: 'ULTRASOUND' | 'PALPATION' | 'BLOOD_TEST' | 'MILK_TEST';
  recheck?: string;
  nextService?: string;
  monitoring: string[];
}

export interface PregnancyResult {
  resultId: string;
  checkDate: string;
  checkMethod: 'ULTRASOUND' | 'PALPATION' | 'BLOOD_TEST' | 'MILK_TEST';
  gestationAge: number;
  pregnancyStatus: 'PREGNANT' | 'NOT_PREGNANT' | 'QUESTIONABLE' | 'EMBRYONIC_LOSS';
  confidence: number;
  examiner: string;
  findings: PregnancyFinding[];
  embryonicDevelopment?: EmbryonicDevelopmentStage;
  complications?: PregnancyComplication[];
  prognosis: 'EXCELLENT' | 'GOOD' | 'GUARDED' | 'POOR';
  recommendations: string[];
  nextCheck?: string;
  expectedCalving?: string;
  notes: string;
}

export interface PregnancyFinding {
  findingType: 'EMBRYONIC_VESICLE' | 'HEARTBEAT' | 'CROWN_RUMP_LENGTH' | 'PLACENTAL_DEVELOPMENT' | 'FETAL_VIABILITY';
  finding: string;
  value?: number;
  unit?: string;
  normalRange?: { min: number; max: number };
  interpretation: string;
  significance: 'NORMAL' | 'ABNORMAL' | 'CONCERNING';
}

export interface EmbryonicDevelopmentStage {
  stage: 'FERTILIZATION' | 'CLEAVAGE' | 'MORULA' | 'BLASTOCYST' | 'ELONGATION' | 'IMPLANTATION' | 'GASTRULATION';
  ageExpected: number;
  ageObserved: number;
  developmentScore: number;
  normalForAge: boolean;
  concerns: string[];
}

export interface PregnancyComplication {
  complicationType: 'EMBRYONIC_LOSS' | 'GROWTH_RETARDATION' | 'ABNORMAL_DEVELOPMENT' | 'PLACENTAL_INSUFFICIENCY';
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  prognosis: 'RESOLVABLE' | 'MANAGEABLE' | 'PROGRESSIVE' | 'TERMINAL';
  treatment: string;
  monitoring: string;
}

export interface Complication {
  complicationId: string;
  complicationType: 'HORMONAL' | 'INFECTIOUS' | 'ANATOMICAL' | 'METABOLIC' | 'BEHAVIORAL' | 'IATROGENIC';
  description: string;
  severity: 'MILD' | 'MODERATE' | 'SEVERE' | 'LIFE_THREATENING';
  onset: string;
  duration: number;
  resolution: 'RESOLVED' | 'ONGOING' | 'CHRONIC' | 'FATAL';
  treatment: string;
  outcome: string;
  prevention: string;
  economicImpact: number;
  learningPoints: string[];
  reportable: boolean;
}

export interface EconomicData {
  directCosts: DirectCosts;
  indirectCosts: IndirectCosts;
  revenues: Revenues;
  netBenefit: number;
  returnOnInvestment: number;
  breakEvenAnalysis: BreakEvenAnalysis;
  costBenefitRatio: number;
  economicEfficiency: number;
}

export interface DirectCosts {
  hormones: number;
  semen: number;
  veterinary: number;
  labor: number;
  supplies: number;
  diagnostics: number;
  treatments: number;
  total: number;
}

export interface IndirectCosts {
  opportunity: number;
  facilities: number;
  overhead: number;
  depreciation: number;
  interest: number;
  insurance: number;
  total: number;
}

export interface Revenues {
  calf_value: number;
  milk_production: number;
  genetic_value: number;
  salvage_value: number;
  total: number;
}

export interface BreakEvenAnalysis {
  breakEvenCost: number;
  marginOfSafety: number;
  sensitivityAnalysis: { [variable: string]: number };
}

export interface QualityMetrics {
  technicalQuality: number;
  biologicalQuality: number;
  protocolAdherence: number;
  timing: number;
  documentation: number;
  overallQuality: number;
  qualityGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  improvementAreas: string[];
}

// Enums and Type Definitions
export type ReproductiveGoal = 'CONCEPTION' | 'GENETIC_IMPROVEMENT' | 'RESEARCH' | 'SYNCHRONIZATION' | 'DIAGNOSIS';
export type ReproductiveEventType = 'ESTRUS' | 'OVULATION' | 'ARTIFICIAL_INSEMINATION' | 'PREGNANCY_CHECK' | 'TREATMENT' | 'COMPLICATION';
export type HormoneType = 'ESTRADIOL' | 'PROGESTERONE' | 'LH' | 'FSH' | 'GnRH' | 'PROLACTIN' | 'OXYTOCIN' | 'PROSTAGLANDIN';

// Constants for validation and defaults
export const REPRODUCTION_CONSTANTS = {
  NORMAL_CYCLE_LENGTH: { min: 18, max: 24 },
  ESTRUS_DURATION: { min: 6, max: 30 },
  LUTEAL_PHASE: { min: 12, max: 16 },
  GESTATION_LENGTH: { min: 270, max: 295 },
  MIN_BCS: 1,
  MAX_BCS: 9,
  OPTIMAL_BCS: { min: 5, max: 7 },
  AI_TIMING: { optimal: -12, acceptable: { min: -24, max: 12 } },
  PREGNANCY_CHECK: { earliest: 28, optimal: 35 },
  HORMONE_UNITS: {
    PROGESTERONE: 'ng/ml',
    ESTRADIOL: 'pg/ml',
    LH: 'ng/ml',
    FSH: 'ng/ml',
  },
  FERTILITY_THRESHOLDS: {
    EXCELLENT: 80,
    GOOD: 60,
    FAIR: 40,
    POOR: 20,
  },
} as const; 