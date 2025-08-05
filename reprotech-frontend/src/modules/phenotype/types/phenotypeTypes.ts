// Phenotype Module - Core Type Definitions
export interface PhenotypeRecord {
  id: string;
  animalId: string;
  traitId: string;
  traitName: string;
  category: TraitCategory;
  value: number | string | boolean;
  unit: string;
  measurementDate: string;
  ageAtMeasurement: number;
  developmentalStage: DevelopmentalStage;
  measurementMethod: MeasurementMethod;
  instrument: string;
  measuredBy: string;
  location: string;
  environmentalConditions: EnvironmentalConditions;
  reliability: number;
  accuracy: number;
  repeatability: number;
  heritability: number;
  standardizedValue: number;
  deviationFromMean: number;
  percentile: number;
  qualityScore: number;
  validated: boolean;
  validatedBy?: string;
  validationDate?: string;
  notes: string;
  attachments: string[];
  linkedRecords: string[];
  lastUpdated: string;
  createdAt: string;
}

export interface TraitDefinition {
  id: string;
  traitCode: string;
  traitName: string;
  description: string;
  category: TraitCategory;
  subcategory: string;
  dataType: 'NUMERIC' | 'CATEGORICAL' | 'BOOLEAN' | 'TEXT' | 'ORDINAL';
  unit: string;
  scale: MeasurementScale;
  normalRange: { min: number; max: number };
  targetValue?: number;
  direction: 'HIGHER_BETTER' | 'LOWER_BETTER' | 'INTERMEDIATE_OPTIMUM' | 'NEUTRAL';
  heritability: number;
  repeatability: number;
  geneticCorrelations: { [traitId: string]: number };
  economicValue: number;
  economicWeight: number;
  measurementProtocol: MeasurementProtocol;
  ageConstraints: AgeConstraints;
  sexConstraints: SexConstraints;
  breedConstraints: string[];
  seasonalAdjustment: boolean;
  environmentalEffects: EnvironmentalEffect[];
  standardReference: string;
  validationRules: ValidationRule[];
  active: boolean;
  createdAt: string;
  lastUpdated: string;
}

export interface MeasurementProtocol {
  id: string;
  protocolName: string;
  description: string;
  standardOperatingProcedure: string;
  requiredEquipment: string[];
  calibrationRequirements: string[];
  measurementSteps: MeasurementStep[];
  qualityControls: QualityControl[];
  safetyPrecautions: string[];
  trainingRequirements: string[];
  certificationRequired: boolean;
  frequency: MeasurementFrequency;
  accuracy: number;
  precision: number;
  lastReviewed: string;
  version: string;
}

export interface MeasurementStep {
  stepNumber: number;
  instruction: string;
  duration: number;
  criticalPoint: boolean;
  acceptanceCriteria: string;
  troubleshooting: string[];
  images: string[];
  videos: string[];
}

export interface QualityControl {
  checkPoint: string;
  acceptanceCriteria: string;
  action: string;
  frequency: string;
  responsiblePerson: string;
}

export interface AgeConstraints {
  minimumAge: number;
  maximumAge: number;
  optimalAge: number;
  ageUnit: 'DAYS' | 'WEEKS' | 'MONTHS' | 'YEARS';
  developmentalStages: DevelopmentalStage[];
}

export interface SexConstraints {
  applicableSex: 'MALE' | 'FEMALE' | 'BOTH';
  reproductiveStatus: 'ANY' | 'VIRGIN' | 'LACTATING' | 'DRY' | 'PREGNANT' | 'CYCLING';
}

export interface EnvironmentalEffect {
  factor: EnvironmentalFactor;
  impact: 'NEGLIGIBLE' | 'MINOR' | 'MODERATE' | 'MAJOR' | 'CRITICAL';
  adjustmentFormula: string;
  seasonalPattern: boolean;
  correction: number;
}

export interface EnvironmentalConditions {
  temperature: number;
  humidity: number;
  pressure: number;
  season: 'SPRING' | 'SUMMER' | 'FALL' | 'WINTER';
  timeOfDay: string;
  feedingStatus: 'FASTED' | 'FED' | 'POST_FEEDING';
  stressLevel: 'LOW' | 'NORMAL' | 'ELEVATED' | 'HIGH';
  exerciseStatus: 'RESTED' | 'LIGHT_ACTIVITY' | 'MODERATE_ACTIVITY' | 'INTENSIVE';
  healthStatus: 'HEALTHY' | 'SUBCLINICAL' | 'CLINICAL' | 'RECOVERING';
  medication: boolean;
  medicationDetails?: string[];
}

export interface ValidationRule {
  ruleType: 'RANGE' | 'PATTERN' | 'DEPENDENCY' | 'BIOLOGICAL' | 'STATISTICAL';
  description: string;
  criteria: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  action: 'ACCEPT' | 'FLAG' | 'REJECT' | 'REVIEW';
  message: string;
}

export interface PerformanceRecord {
  id: string;
  animalId: string;
  recordType: PerformanceType;
  productionPeriod: ProductionPeriod;
  lactationNumber?: number;
  startDate: string;
  endDate: string;
  daysInPeriod: number;
  totalProduction: number;
  averageDaily: number;
  peakProduction: number;
  peakDay: number;
  persistency: number;
  efficiency: number;
  qualityMetrics: QualityMetrics;
  economicValue: number;
  rankInHerd: number;
  percentileInBreed: number;
  adjustmentFactors: AdjustmentFactors;
  standardizedRecord: StandardizedRecord;
  comparativeAnalysis: ComparativeAnalysis;
  trendAnalysis: TrendAnalysis;
  validated: boolean;
  validationNotes: string;
  createdAt: string;
  lastUpdated: string;
}

export interface ProductionPeriod {
  periodId: string;
  periodType: 'LACTATION' | 'TEST_DAY' | 'MONTHLY' | 'SEASONAL' | 'ANNUAL' | 'LIFETIME';
  startAge: number;
  endAge: number;
  managementGroup: string;
  feedingRegime: string;
  housingSystem: string;
  seasonAdjusted: boolean;
  completeness: number; // percentage of expected records
}

export interface QualityMetrics {
  milkQuality?: MilkQuality;
  meatQuality?: MeatQuality;
  fiberQuality?: FiberQuality;
  eggQuality?: EggQuality;
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'UNGRADED';
  premiumEligible: boolean;
  defects: QualityDefect[];
}

export interface MilkQuality {
  fatPercentage: number;
  proteinPercentage: number;
  lactosePercentage: number;
  solidNonFat: number;
  totalSolids: number;
  somaticCellCount: number;
  bacterialCount: number;
  freezingPoint: number;
  acidity: number;
  ph: number;
  conductivity: number;
  urea: number;
  acetone: number;
  antibiotics: boolean;
  adulterants: boolean;
}

export interface MeatQuality {
  marbling: number;
  tenderness: number;
  juiciness: number;
  flavor: number;
  color: string;
  firmness: number;
  pH: number;
  driploss: number;
  cookingLoss: number;
  shearForce: number;
  intramuscularFat: number;
  moisture: number;
  protein: number;
  cholesterol: number;
}

export interface FiberQuality {
  finenessMicrons: number;
  stapleLength: number;
  strength: number;
  crimp: number;
  color: string;
  luster: number;
  contamination: number;
  yieldPercentage: number;
  comfortFactor: number;
  spinnability: number;
  feltingFactor: number;
}

export interface EggQuality {
  weight: number;
  shellThickness: number;
  shellStrength: number;
  shellColor: string;
  albumenHeight: number;
  haughUnit: number;
  yolkColor: number;
  yolkIndex: number;
  bloodSpots: boolean;
  meatSpots: boolean;
  cracked: boolean;
  dirty: boolean;
}

export interface QualityDefect {
  defectType: string;
  severity: 'MINOR' | 'MODERATE' | 'MAJOR' | 'CRITICAL';
  description: string;
  impact: string;
  discountPercentage: number;
}

export interface AdjustmentFactors {
  ageAdjustment: number;
  seasonAdjustment: number;
  managementAdjustment: number;
  feedAdjustment: number;
  healthAdjustment: number;
  breedAdjustment: number;
  environmentalAdjustment: number;
  totalAdjustment: number;
}

export interface StandardizedRecord {
  matureEquivalent: number;
  breed_adjusted: number;
  herdMateDeviation: number;
  contemporaryGroupDeviation: number;
  predictedTransmittingAbility: number;
  estimatedBreedingValue: number;
  accuracy: number;
  reliability: number;
}

export interface ComparativeAnalysis {
  herdAverage: number;
  breedAverage: number;
  industryAverage: number;
  deviationFromHerd: number;
  deviationFromBreed: number;
  herdRank: number;
  breedRank: number;
  percentileRank: number;
  superiorAnimals: number;
}

export interface TrendAnalysis {
  trend: 'INCREASING' | 'DECREASING' | 'STABLE' | 'CYCLICAL' | 'IRREGULAR';
  slope: number;
  r_squared: number;
  seasonality: boolean;
  volatility: number;
  projection: ProjectionData[];
  confidenceInterval: { lower: number; upper: number };
}

export interface ProjectionData {
  period: string;
  projectedValue: number;
  confidence: number;
  assumptions: string[];
}

export interface ConformationScore {
  id: string;
  animalId: string;
  evaluationDate: string;
  evaluatorId: string;
  evaluatorCertification: string;
  scoreSystem: 'LINEAR' | 'COMPOSITE' | 'FUNCTIONAL' | 'FINAL_SCORE';
  bodyParts: BodyPartScore[];
  compositeScores: CompositeScore[];
  finalScore: number;
  overallGrade: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  reliability: number;
  ageAtEvaluation: number;
  weightAtEvaluation: number;
  bodyConditionScore: number;
  environmentalConditions: EnvironmentalConditions;
  images: string[];
  videos: string[];
  notes: string;
  validated: boolean;
  createdAt: string;
}

export interface BodyPartScore {
  bodyPart: string;
  trait: string;
  score: number;
  scale: string;
  weight: number;
  deviation: number;
  description: string;
  idealScore: number;
  functionalImportance: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface CompositeScore {
  compositeType: 'MAMMARY' | 'FEET_LEGS' | 'FRAME' | 'CAPACITY' | 'DAIRY_CHARACTER' | 'MUSCLING';
  score: number;
  weight: number;
  components: string[];
  interpretation: string;
}

export interface HealthRecord {
  id: string;
  animalId: string;
  healthEvent: HealthEvent;
  recordDate: string;
  ageAtEvent: number;
  severity: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
  duration: number;
  outcome: 'RECOVERED' | 'CHRONIC' | 'DIED' | 'EUTHANIZED' | 'ONGOING';
  treatmentCost: number;
  productionLoss: number;
  economicImpact: number;
  preventable: boolean;
  genetic_component: boolean;
  environmentalFactors: string[];
  managementFactors: string[];
  associatedTraits: string[];
  followUpRequired: boolean;
  notes: string;
  attachments: string[];
  createdAt: string;
}

export interface HealthEvent {
  eventType: 'DISEASE' | 'INJURY' | 'METABOLIC' | 'REPRODUCTIVE' | 'BEHAVIORAL' | 'DEVELOPMENTAL';
  condition: string;
  diagnosis: string;
  symptoms: string[];
  diagnosticTests: DiagnosticTest[];
  treatment: Treatment;
  prevention: PreventionMeasure[];
  prognosis: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'GRAVE';
  heritability: number;
  breedPredisposition: boolean;
  ageOfOnset: string;
  seasonalPattern: boolean;
  contagious: boolean;
  zoonotic: boolean;
}

export interface DiagnosticTest {
  testName: string;
  testDate: string;
  result: string;
  normalRange: string;
  interpretation: string;
  confidence: number;
  cost: number;
  laboratoryId: string;
}

export interface Treatment {
  treatmentProtocol: string;
  medications: Medication[];
  procedures: Procedure[];
  duration: number;
  effectiveness: number;
  sideEffects: string[];
  contraindications: string[];
  cost: number;
  veterinarian: string;
}

export interface Medication {
  drugName: string;
  dosage: string;
  frequency: string;
  route: 'ORAL' | 'INJECTION' | 'TOPICAL' | 'INTRAVENOUS' | 'INTRAUTERINE';
  duration: number;
  withdrawalPeriod: number;
  cost: number;
}

export interface Procedure {
  procedureName: string;
  description: string;
  duration: number;
  anesthesia: boolean;
  complications: string[];
  success: boolean;
  cost: number;
}

export interface PreventionMeasure {
  measureType: 'VACCINATION' | 'NUTRITION' | 'MANAGEMENT' | 'GENETIC' | 'ENVIRONMENTAL';
  description: string;
  effectiveness: number;
  cost: number;
  frequency: string;
  implementation: string;
}

export interface BehaviorRecord {
  id: string;
  animalId: string;
  behaviorType: BehaviorType;
  observationDate: string;
  observationTime: string;
  duration: number;
  frequency: number;
  intensity: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  context: string;
  triggers: string[];
  environment: string;
  socialContext: 'ALONE' | 'PAIR' | 'GROUP' | 'HERD';
  normal: boolean;
  concerning: boolean;
  intervention: string;
  outcome: string;
  observerId: string;
  observerQualification: string;
  recordingMethod: 'DIRECT' | 'VIDEO' | 'AUTOMATED' | 'SENSOR';
  behaviorScore: number;
  temperamentRating: TemperamentRating;
  stressIndicators: StressIndicator[];
  welfareAssessment: WelfareAssessment;
  notes: string;
  attachments: string[];
  createdAt: string;
}

export interface TemperamentRating {
  docility: number;
  aggressiveness: number;
  fearfulness: number;
  sociability: number;
  curiosity: number;
  activity: number;
  reactivity: number;
  handleability: number;
  overallTemperament: 'CALM' | 'AVERAGE' | 'EXCITABLE' | 'AGGRESSIVE' | 'FEARFUL';
  handlingDifficulty: 'EASY' | 'MODERATE' | 'DIFFICULT' | 'DANGEROUS';
}

export interface StressIndicator {
  indicator: string;
  present: boolean;
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  physiological: boolean;
  behavioral: boolean;
  description: string;
}

export interface WelfareAssessment {
  overallWelfare: 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE' | 'POOR' | 'UNACCEPTABLE';
  physicalHealth: number;
  behaviorExpression: number;
  emotionalState: number;
  environmentalSuitability: number;
  managementQuality: number;
  recommendations: string[];
  priorityActions: string[];
  monitoringPlan: string;
}

export interface PhenotypeAnalysis {
  id: string;
  analysisName: string;
  analysisType: 'DESCRIPTIVE' | 'COMPARATIVE' | 'CORRELATION' | 'HERITABILITY' | 'GENETIC_TREND' | 'GWAS_PREP';
  animalIds: string[];
  traitIds: string[];
  filters: AnalysisFilter[];
  parameters: AnalysisParameters;
  results: AnalysisResults;
  visualizations: AnalysisVisualization[];
  statistics: StatisticalSummary;
  correlations: TraitCorrelation[];
  heritabilityEstimates: HeritabilityEstimate[];
  environmentalEffects: EnvironmentalEffectAnalysis[];
  recommendations: string[];
  limitations: string[];
  interpretations: string[];
  exportFormats: string[];
  createdBy: string;
  createdAt: string;
  lastUpdated: string;
}

export interface AnalysisFilter {
  filterType: 'ANIMAL' | 'TRAIT' | 'DATE' | 'VALUE' | 'QUALITY' | 'ENVIRONMENT';
  field: string;
  operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'BETWEEN' | 'IN' | 'NOT_IN';
  value: any;
  description: string;
}

export interface AnalysisParameters {
  includeOutliers: boolean;
  outlierThreshold: number;
  adjustForAge: boolean;
  adjustForSeason: boolean;
  adjustForManagement: boolean;
  minimumRecords: number;
  confidenceLevel: number;
  statisticalModel: string;
  covariates: string[];
  randomEffects: string[];
  fixedEffects: string[];
}

export interface AnalysisResults {
  sampleSize: number;
  completeness: number;
  outliers: number;
  dataQuality: number;
  primaryResults: { [key: string]: any };
  secondaryResults: { [key: string]: any };
  statisticalSignificance: { [test: string]: number };
  effectSizes: { [effect: string]: number };
  confidenceIntervals: { [parameter: string]: { lower: number; upper: number } };
}

export interface AnalysisVisualization {
  visualizationType: 'HISTOGRAM' | 'SCATTER' | 'BOX_PLOT' | 'LINE_CHART' | 'HEAT_MAP' | 'VIOLIN_PLOT';
  title: string;
  description: string;
  xAxis: string;
  yAxis: string;
  dataUrl: string;
  imageUrl: string;
  interactiveUrl: string;
  configuration: any;
}

export interface StatisticalSummary {
  count: number;
  mean: number;
  median: number;
  mode: number;
  standardDeviation: number;
  variance: number;
  skewness: number;
  kurtosis: number;
  minimum: number;
  maximum: number;
  range: number;
  percentiles: { [percentile: string]: number };
  confidenceInterval: { lower: number; upper: number };
  normalityTest: { test: string; pValue: number; normal: boolean };
}

export interface TraitCorrelation {
  trait1Id: string;
  trait2Id: string;
  trait1Name: string;
  trait2Name: string;
  correlationType: 'PHENOTYPIC' | 'GENETIC' | 'ENVIRONMENTAL';
  correlation: number;
  standardError: number;
  pValue: number;
  confidence95: { lower: number; upper: number };
  sampleSize: number;
  significance: 'NOT_SIGNIFICANT' | 'SIGNIFICANT' | 'HIGHLY_SIGNIFICANT';
  interpretation: string;
}

export interface HeritabilityEstimate {
  traitId: string;
  traitName: string;
  heritability: number;
  standardError: number;
  confidence95: { lower: number; upper: number };
  method: 'SIRE_MODEL' | 'ANIMAL_MODEL' | 'GENOMIC' | 'BAYESIAN';
  dataPoints: number;
  pedigreeDepth: number;
  reliability: number;
  interpretation: string;
}

export interface EnvironmentalEffectAnalysis {
  effectType: EnvironmentalFactor;
  significance: number;
  varianceExplained: number;
  levelComparisons: EffectLevelComparison[];
  seasonalPattern: boolean;
  recommendation: string;
}

export interface EffectLevelComparison {
  level1: string;
  level2: string;
  difference: number;
  standardError: number;
  pValue: number;
  significant: boolean;
}

// Enums and Type Definitions
export type TraitCategory = 'PRODUCTION' | 'REPRODUCTION' | 'HEALTH' | 'CONFORMATION' | 'BEHAVIOR' | 'EFFICIENCY' | 'QUALITY' | 'LONGEVITY';
export type DevelopmentalStage = 'BIRTH' | 'WEANING' | 'JUVENILE' | 'PUBERTY' | 'ADULT' | 'MATURE' | 'SENIOR';
export type MeasurementMethod = 'DIRECT' | 'INDIRECT' | 'ESTIMATED' | 'CALCULATED' | 'PREDICTED' | 'VISUAL_APPRAISAL';
export type MeasurementScale = 'NOMINAL' | 'ORDINAL' | 'INTERVAL' | 'RATIO';
export type MeasurementFrequency = 'ONCE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'SEASONAL' | 'ANNUAL' | 'AS_NEEDED';
export type PerformanceType = 'MILK_PRODUCTION' | 'MEAT_PRODUCTION' | 'EGG_PRODUCTION' | 'FIBER_PRODUCTION' | 'BREEDING_PERFORMANCE';
export type EnvironmentalFactor = 'SEASON' | 'TEMPERATURE' | 'HUMIDITY' | 'NUTRITION' | 'MANAGEMENT' | 'HEALTH_STATUS' | 'AGE' | 'PARITY';
export type BehaviorType = 'FEEDING' | 'DRINKING' | 'RESTING' | 'LOCOMOTION' | 'SOCIAL' | 'REPRODUCTIVE' | 'MATERNAL' | 'AGGRESSIVE' | 'STEREOTYPIC';

// Constants for validation and defaults
export const PHENOTYPE_CONSTANTS = {
  MIN_RELIABILITY: 0.5,
  MIN_HERITABILITY: 0.01,
  MAX_HERITABILITY: 0.99,
  MIN_RECORDS_ANALYSIS: 10,
  DEFAULT_CONFIDENCE_LEVEL: 0.95,
  MAX_OUTLIER_THRESHOLD: 3.0,
  MIN_QUALITY_SCORE: 6.0,
  DEFAULT_CACHE_TTL: 1800000, // 30 minutes
  CORRELATION_THRESHOLDS: {
    WEAK: 0.3,
    MODERATE: 0.5,
    STRONG: 0.7,
    VERY_STRONG: 0.9,
  },
} as const; 