// Genomic Rules Data & Configuration
// Step 3.11: Genomic Insights Engine

import { GenomicRule, RuleCondition, RuleAction } from '../types/genomicInsights';

// Predefined genomic analysis rules
export const DEFAULT_GENOMIC_RULES: GenomicRule[] = [
  {
    id: 'rule-snp-carrier-detection',
    name: 'SNP Carrier Detection',
    description: 'Detects carrier status for known recessive traits',
    ruleType: 'SNP_ANALYSIS',
    species: ['BOVINE', 'EQUINE'],
    breeds: ['ALL'],
    isActive: true,
    priority: 8,
    conditions: [
      {
        id: 'snp-condition-1',
        field: 'snp_rs12345_genotype',
        operator: 'equals',
        value: 'AG',
        weight: 1.0
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'GENETIC_RISK',
        severity: 'MEDIUM',
        messageTemplate: 'Carrier detected for recessive trait at {snp_location}',
        suggestedActionTemplate: 'Consider genetic counseling and selective breeding',
        confidenceModifier: 5
      }
    ],
    contextRequirements: ['snp_data'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },
  
  {
    id: 'rule-quality-low-call-rate',
    name: 'Low Call Rate Warning',
    description: 'Flags animals with poor genotyping quality',
    ruleType: 'QUALITY_CHECK',
    species: ['ALL'],
    breeds: ['ALL'],
    isActive: true,
    priority: 6,
    conditions: [
      {
        id: 'call-rate-condition',
        field: 'call_rate',
        operator: 'less_than',
        value: 95,
        weight: 1.0
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'QUALITY_WARNING',
        severity: 'HIGH',
        messageTemplate: 'Call rate below acceptable threshold ({call_rate}%)',
        suggestedActionTemplate: 'Re-genotype sample or exclude from critical analyses',
        confidenceModifier: -10
      }
    ],
    contextRequirements: ['qc_metrics'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },

  {
    id: 'rule-homozygous-deleterious',
    name: 'Homozygous Deleterious Alleles',
    description: 'Detects homozygous deleterious allele combinations',
    ruleType: 'HEALTH_SCREENING',
    species: ['ALL'],
    breeds: ['ALL'],
    isActive: true,
    priority: 10,
    conditions: [
      {
        id: 'deleterious-condition-1',
        field: 'snp_rs67890_genotype',
        operator: 'equals',
        value: 'AA',
        weight: 0.8
      },
      {
        id: 'deleterious-condition-2',
        field: 'snp_rs67890_effect',
        operator: 'equals',
        value: 'deleterious',
        logicalOperator: 'AND',
        weight: 0.2
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'HEALTH_ALERT',
        severity: 'CRITICAL',
        messageTemplate: 'Warning: Potential recessive trait expression at {snp_location}',
        suggestedActionTemplate: 'Immediate veterinary consultation and breeding restriction',
        confidenceModifier: 15
      }
    ],
    contextRequirements: ['snp_data', 'effect_annotations'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },

  {
    id: 'rule-breeding-value-high',
    name: 'High Breeding Value Detection',
    description: 'Identifies animals with superior breeding potential',
    ruleType: 'BREEDING_COMPATIBILITY',
    species: ['BOVINE'],
    breeds: ['Holstein', 'Jersey', 'Angus'],
    isActive: true,
    priority: 7,
    conditions: [
      {
        id: 'milk-production-snp',
        field: 'snp_milk_yield_score',
        operator: 'greater_than',
        value: 85,
        weight: 0.4
      },
      {
        id: 'fertility-snp',
        field: 'snp_fertility_score',
        operator: 'greater_than',
        value: 80,
        logicalOperator: 'AND',
        weight: 0.3
      },
      {
        id: 'health-snp',
        field: 'snp_health_score',
        operator: 'greater_than',
        value: 75,
        logicalOperator: 'AND',
        weight: 0.3
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'BREEDING_POTENTIAL',
        severity: 'HIGH',
        messageTemplate: 'Exceptional breeding potential detected (Combined score: {total_score})',
        suggestedActionTemplate: 'Recommend for elite breeding program and genetic preservation',
        confidenceModifier: 10
      }
    ],
    contextRequirements: ['snp_scores', 'breeding_program'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },

  {
    id: 'rule-inbreeding-coefficient',
    name: 'High Inbreeding Coefficient',
    description: 'Detects high inbreeding levels from genomic data',
    ruleType: 'HEALTH_SCREENING',
    species: ['ALL'],
    breeds: ['ALL'],
    isActive: true,
    priority: 8,
    conditions: [
      {
        id: 'inbreeding-condition',
        field: 'inbreeding_coefficient',
        operator: 'greater_than',
        value: 0.15,
        weight: 1.0
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'GENETIC_RISK',
        severity: 'HIGH',
        messageTemplate: 'Elevated inbreeding coefficient detected ({inbreeding_coefficient})',
        suggestedActionTemplate: 'Avoid close relative mating and monitor for recessive traits',
        confidenceModifier: 8
      }
    ],
    contextRequirements: ['kinship_analysis'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },

  {
    id: 'rule-disease-resistance',
    name: 'Disease Resistance Markers',
    description: 'Identifies beneficial disease resistance alleles',
    ruleType: 'HEALTH_SCREENING',
    species: ['BOVINE', 'OVINE'],
    breeds: ['ALL'],
    isActive: true,
    priority: 7,
    conditions: [
      {
        id: 'resistance-allele-1',
        field: 'snp_disease_resistance_1',
        operator: 'contains',
        value: 'favorable',
        weight: 0.6
      },
      {
        id: 'resistance-allele-2',
        field: 'snp_disease_resistance_2',
        operator: 'contains',
        value: 'favorable',
        logicalOperator: 'OR',
        weight: 0.4
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'PERFORMANCE_INDICATOR',
        severity: 'MEDIUM',
        messageTemplate: 'Enhanced disease resistance detected for {resistance_traits}',
        suggestedActionTemplate: 'Consider for breeding programs focused on health traits',
        confidenceModifier: 5
      }
    ],
    contextRequirements: ['disease_markers'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },

  {
    id: 'rule-mate-compatibility',
    name: 'Mate Compatibility Analysis',
    description: 'Analyzes genetic compatibility between potential mates',
    ruleType: 'BREEDING_COMPATIBILITY',
    species: ['ALL'],
    breeds: ['ALL'],
    isActive: true,
    priority: 6,
    conditions: [
      {
        id: 'compatibility-score',
        field: 'mate_compatibility_score',
        operator: 'greater_than',
        value: 80,
        weight: 0.7
      },
      {
        id: 'genetic-diversity',
        field: 'genetic_diversity_index',
        operator: 'greater_than',
        value: 0.3,
        logicalOperator: 'AND',
        weight: 0.3
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'COMPATIBILITY_SCORE',
        severity: 'MEDIUM',
        messageTemplate: 'High genetic compatibility with selected mate ({compatibility_score}%)',
        suggestedActionTemplate: 'Recommended mating for optimal genetic diversity',
        confidenceModifier: 0
      }
    ],
    contextRequirements: ['mate_selection', 'diversity_metrics'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  },

  {
    id: 'rule-performance-prediction',
    name: 'Performance Trait Prediction',
    description: 'Predicts performance traits from genomic data',
    ruleType: 'PERFORMANCE_PREDICTION',
    species: ['BOVINE', 'EQUINE'],
    breeds: ['ALL'],
    isActive: true,
    priority: 5,
    conditions: [
      {
        id: 'performance-markers',
        field: 'performance_snp_score',
        operator: 'in_range',
        value: [70, 100],
        weight: 1.0
      }
    ],
    actions: [
      {
        type: 'GENERATE_INSIGHT',
        insightType: 'TRAIT_PREDICTION',
        severity: 'LOW',
        messageTemplate: 'Predicted {trait_name} performance: {predicted_score}',
        suggestedActionTemplate: 'Monitor actual performance and validate predictions',
        confidenceModifier: -5
      }
    ],
    contextRequirements: ['performance_markers'],
    createdBy: 'system',
    createdAt: new Date('2024-01-01'),
    lastModified: new Date('2024-01-15')
  }
];

// Species-specific rule configurations
export const SPECIES_RULE_MAPPINGS = {
  BOVINE: {
    enabledRules: [
      'rule-snp-carrier-detection',
      'rule-quality-low-call-rate',
      'rule-homozygous-deleterious',
      'rule-breeding-value-high',
      'rule-inbreeding-coefficient',
      'rule-disease-resistance',
      'rule-mate-compatibility',
      'rule-performance-prediction'
    ],
    specificThresholds: {
      call_rate_minimum: 95,
      inbreeding_maximum: 0.15,
      breeding_score_threshold: 80
    }
  },
  EQUINE: {
    enabledRules: [
      'rule-snp-carrier-detection',
      'rule-quality-low-call-rate',
      'rule-homozygous-deleterious',
      'rule-inbreeding-coefficient',
      'rule-mate-compatibility',
      'rule-performance-prediction'
    ],
    specificThresholds: {
      call_rate_minimum: 92,
      inbreeding_maximum: 0.18,
      performance_score_threshold: 75
    }
  },
  OVINE: {
    enabledRules: [
      'rule-quality-low-call-rate',
      'rule-homozygous-deleterious',
      'rule-inbreeding-coefficient',
      'rule-disease-resistance',
      'rule-mate-compatibility'
    ],
    specificThresholds: {
      call_rate_minimum: 90,
      inbreeding_maximum: 0.20,
      disease_resistance_threshold: 70
    }
  },
  CAPRINE: {
    enabledRules: [
      'rule-quality-low-call-rate',
      'rule-homozygous-deleterious',
      'rule-inbreeding-coefficient',
      'rule-mate-compatibility'
    ],
    specificThresholds: {
      call_rate_minimum: 88,
      inbreeding_maximum: 0.22
    }
  },
  CAMEL: {
    enabledRules: [
      'rule-quality-low-call-rate',
      'rule-homozygous-deleterious',
      'rule-inbreeding-coefficient',
      'rule-mate-compatibility'
    ],
    specificThresholds: {
      call_rate_minimum: 85,
      inbreeding_maximum: 0.25
    }
  }
};

// Breed-specific rule modifications
export const BREED_RULE_MODIFICATIONS = {
  Holstein: {
    'rule-breeding-value-high': {
      conditions: {
        milk_yield_threshold: 90,
        fertility_threshold: 85,
        health_threshold: 80
      }
    }
  },
  Jersey: {
    'rule-breeding-value-high': {
      conditions: {
        milk_yield_threshold: 85,
        fertility_threshold: 90,
        health_threshold: 85
      }
    }
  },
  Angus: {
    'rule-breeding-value-high': {
      conditions: {
        meat_quality_threshold: 88,
        fertility_threshold: 82,
        health_threshold: 85
      }
    }
  }
};

// Rule validation schemas
export const RULE_VALIDATION_SCHEMA = {
  conditions: {
    requiredFields: ['id', 'field', 'operator', 'value', 'weight'],
    validOperators: ['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'in_range', 'pattern_match'],
    validLogicalOperators: ['AND', 'OR'],
    weightRange: [0, 1]
  },
  actions: {
    requiredFields: ['type', 'insightType', 'severity', 'messageTemplate', 'suggestedActionTemplate'],
    validTypes: ['GENERATE_INSIGHT', 'SET_FLAG', 'TRIGGER_ALERT', 'CALCULATE_SCORE', 'SUGGEST_ACTION'],
    confidenceModifierRange: [-20, 20]
  }
};

// Default insight message templates
export const INSIGHT_MESSAGE_TEMPLATES = {
  GENETIC_RISK: {
    carrier: 'Carrier status detected for {trait_name} at {snp_location}',
    homozygous_risk: 'Homozygous risk alleles detected for {trait_name}',
    inbreeding: 'Elevated inbreeding coefficient: {coefficient_value}',
    multiple_risks: 'Multiple genetic risk factors identified'
  },
  BREEDING_POTENTIAL: {
    high_value: 'Superior breeding value detected (Score: {breeding_score})',
    trait_excellence: 'Exceptional {trait_name} potential identified',
    multi_trait: 'Favorable alleles across multiple breeding traits',
    elite_candidate: 'Elite breeding candidate identified'
  },
  HEALTH_ALERT: {
    disease_risk: 'Increased disease susceptibility for {disease_name}',
    immune_deficiency: 'Potential immune system deficiency detected',
    metabolic_disorder: 'Risk markers for {disorder_name} identified',
    urgent_review: 'Critical health markers require veterinary review'
  },
  QUALITY_WARNING: {
    low_call_rate: 'Genotyping quality below threshold ({call_rate}%)',
    missing_data: 'Significant missing genotype data ({missing_percentage}%)',
    technical_issues: 'Technical quality issues detected in genotyping',
    resequencing_needed: 'Sample requires reprocessing for reliable results'
  },
  PERFORMANCE_INDICATOR: {
    production_traits: '{trait_name} performance prediction: {predicted_value}',
    fertility_traits: 'Fertility indicators suggest {fertility_level} reproductive potential',
    growth_traits: 'Growth performance markers indicate {growth_potential}',
    efficiency_traits: 'Feed efficiency prediction: {efficiency_score}'
  }
};

// Suggested action templates
export const SUGGESTED_ACTION_TEMPLATES = {
  GENETIC_RISK: {
    carrier: 'Consider selective breeding to avoid carrier × carrier matings',
    high_risk: 'Exclude from breeding program and monitor health closely',
    moderate_risk: 'Genetic counseling recommended before breeding decisions',
    inbreeding: 'Implement outcrossing strategy to reduce inbreeding'
  },
  BREEDING_POTENTIAL: {
    elite: 'Include in elite breeding program and genetic preservation',
    high_value: 'Priority candidate for artificial insemination program',
    moderate_value: 'Consider for specialized breeding objectives',
    trait_specific: 'Target for {trait_name}-focused breeding strategies'
  },
  HEALTH_ALERT: {
    critical: 'Immediate veterinary consultation and health monitoring',
    high_risk: 'Enhanced health surveillance and preventive care',
    moderate_risk: 'Regular health screening and monitoring protocol',
    preventive: 'Implement targeted prevention strategies'
  }
};

// Rule execution priorities by category
export const RULE_EXECUTION_PRIORITIES = {
  HEALTH_SCREENING: 10,
  QUALITY_CHECK: 9,
  SNP_ANALYSIS: 8,
  BREEDING_COMPATIBILITY: 7,
  PERFORMANCE_PREDICTION: 5
};

// Default confidence modifiers by rule type
export const DEFAULT_CONFIDENCE_MODIFIERS = {
  SNP_ANALYSIS: 10,
  QUALITY_CHECK: 15,
  BREEDING_COMPATIBILITY: 5,
  HEALTH_SCREENING: 12,
  PERFORMANCE_PREDICTION: -5
}; 