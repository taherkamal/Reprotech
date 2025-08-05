// Genomic Access Matrix - Permission mapping for all roles and modules
import { UserRole, GenomicModule, Permission, RolePermission, FieldMaskingRule, AccessRestriction } from '../types/rbac';

// Define field masking rules for sensitive traits
const SENSITIVE_TRAIT_MASKING: FieldMaskingRule[] = [
  { field: 'inbreeding_coefficient', maskType: 'anonymize', condition: 'viewer' },
  { field: 'parentage_likelihood', maskType: 'aggregate', condition: 'technician' },
  { field: 'raw_genotype_matrix', maskType: 'hide', condition: 'viewer,technician' },
  { field: 'snp_quality_scores', maskType: 'anonymize', condition: 'viewer' },
  { field: 'heterozygosity_rate', maskType: 'aggregate', condition: 'technician,viewer' },
  { field: 'founder_contribution', maskType: 'hide', condition: 'viewer' },
  { field: 'breeding_values', maskType: 'anonymize', condition: 'technician,viewer' },
  { field: 'genomic_ebv', maskType: 'aggregate', condition: 'viewer' }
];

// Define access restrictions by role
const COLLABORATOR_RESTRICTIONS: AccessRestriction[] = [
  { type: 'project', value: ['assigned_projects_only'] },
  { type: 'animal', value: ['assigned_animals_only'] },
  { type: 'trait', value: ['non_sensitive_traits_only'] }
];

const TECHNICIAN_RESTRICTIONS: AccessRestriction[] = [
  { type: 'trait', value: ['phenotypic_traits_only'] },
  { type: 'timeframe', value: ['last_6_months'] }
];

// Complete Permission Matrix
export const GENOMIC_ACCESS_MATRIX: Record<UserRole, RolePermission[]> = {
  admin: [
    {
      module: 'gwas_analysis',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'snp_panel_builder',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'kinship_analysis',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'parent_finder',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'population_pca',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'quality_control',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'genomic_prediction',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'family_tree',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'inbreeding_analysis',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'breeding_optimization',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'ai_genomic_model',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'marker_effect_simulator',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'snp_uploader',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'genotype_browser',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'data_export',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    },
    {
      module: 'system_administration',
      permissions: ['view', 'edit', 'export', 'delete', 'upload', 'analyze', 'manage_users']
    }
  ],

  researcher: [
    {
      module: 'gwas_analysis',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'snp_panel_builder',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'kinship_analysis',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'parent_finder',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'population_pca',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'quality_control',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'genomic_prediction',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'family_tree',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'inbreeding_analysis',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'breeding_optimization',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'ai_genomic_model',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'marker_effect_simulator',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'snp_uploader',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'genotype_browser',
      permissions: ['view', 'edit', 'export', 'upload', 'analyze']
    },
    {
      module: 'data_export',
      permissions: ['view', 'export']
    }
  ],

  technician: [
    {
      module: 'gwas_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'snp_panel_builder',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'kinship_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'parent_finder',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'population_pca',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'quality_control',
      permissions: ['view', 'upload'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'genomic_prediction',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'family_tree',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'inbreeding_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'breeding_optimization',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'ai_genomic_model',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'marker_effect_simulator',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'snp_uploader',
      permissions: ['view', 'upload'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'genotype_browser',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    },
    {
      module: 'data_export',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: TECHNICIAN_RESTRICTIONS
    }
  ],

  viewer: [
    {
      module: 'gwas_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'snp_panel_builder',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'kinship_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'parent_finder',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'population_pca',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'quality_control',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'genomic_prediction',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'family_tree',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'inbreeding_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'breeding_optimization',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'ai_genomic_model',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'marker_effect_simulator',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'snp_uploader',
      permissions: [],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'genotype_browser',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    },
    {
      module: 'data_export',
      permissions: [],
      fieldMasking: SENSITIVE_TRAIT_MASKING
    }
  ],

  collaborator: [
    {
      module: 'gwas_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'snp_panel_builder',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'kinship_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'parent_finder',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'population_pca',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'quality_control',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'genomic_prediction',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'family_tree',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'inbreeding_analysis',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'breeding_optimization',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'ai_genomic_model',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'marker_effect_simulator',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'snp_uploader',
      permissions: [],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'genotype_browser',
      permissions: ['view'],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    },
    {
      module: 'data_export',
      permissions: [],
      fieldMasking: SENSITIVE_TRAIT_MASKING,
      restrictions: COLLABORATOR_RESTRICTIONS
    }
  ]
};

// Helper function to get permissions for a specific role and module
export const getPermissionsForRole = (role: UserRole, module: GenomicModule): RolePermission | undefined => {
  const rolePermissions = GENOMIC_ACCESS_MATRIX[role];
  return rolePermissions.find(rp => rp.module === module);
};

// Helper function to check if a role has a specific permission for a module
export const hasPermission = (role: UserRole, module: GenomicModule, permission: Permission): boolean => {
  const rolePermission = getPermissionsForRole(role, module);
  return rolePermission?.permissions.includes(permission) || false;
};

// Helper function to get field masking rules for a role and module
export const getFieldMaskingRules = (role: UserRole, module: GenomicModule): FieldMaskingRule[] => {
  const rolePermission = getPermissionsForRole(role, module);
  return rolePermission?.fieldMasking || [];
};

// Helper function to get access restrictions for a role and module
export const getAccessRestrictions = (role: UserRole, module: GenomicModule): AccessRestriction[] => {
  const rolePermission = getPermissionsForRole(role, module);
  return rolePermission?.restrictions || [];
};

// Security configuration
export const SECURITY_CONFIG = {
  ENCRYPTION_KEY_ENV: 'GENOMIC_ENCRYPTION_KEY',
  AUDIT_LOG_TABLE: 'genomic_audit_log',
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  MAX_EXPORT_SIZE: 100 * 1024 * 1024, // 100MB
  RESTRICTED_FIELDS: [
    'raw_genotype_matrix',
    'inbreeding_coefficient',
    'parentage_likelihood',
    'genomic_ebv',
    'breeding_values'
  ]
};

// Scope definitions for JWT tokens
export const GENOMIC_SCOPES = {
  GENOMIC_ANALYSIS_VIEW: 'genomic:analysis:view',
  GENOMIC_ANALYSIS_EDIT: 'genomic:analysis:edit',
  GENOMIC_DATA_EXPORT: 'genomic:data:export',
  GENOMIC_DATA_UPLOAD: 'genomic:data:upload',
  GENOMIC_ADMIN: 'genomic:admin',
  GENOMIC_AUDIT: 'genomic:audit'
}; 