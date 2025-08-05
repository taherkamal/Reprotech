// Role-Based Access Control (RBAC) Types for Genomic Intelligence Module
export type UserRole = 'admin' | 'researcher' | 'technician' | 'viewer' | 'collaborator';

export type Permission = 'view' | 'edit' | 'export' | 'delete' | 'upload' | 'analyze' | 'manage_users';

export type GenomicModule = 
  | 'gwas_analysis'
  | 'snp_panel_builder'
  | 'kinship_analysis'
  | 'parent_finder'
  | 'population_pca'
  | 'quality_control'
  | 'genomic_prediction'
  | 'family_tree'
  | 'inbreeding_analysis'
  | 'breeding_optimization'
  | 'ai_genomic_model'
  | 'marker_effect_simulator'
  | 'snp_uploader'
  | 'genotype_browser'
  | 'data_export'
  | 'system_administration';

export interface RolePermission {
  module: GenomicModule;
  permissions: Permission[];
  fieldMasking?: FieldMaskingRule[];
  restrictions?: AccessRestriction[];
}

export interface FieldMaskingRule {
  field: string;
  maskType: 'hide' | 'anonymize' | 'aggregate';
  condition?: string;
}

export interface AccessRestriction {
  type: 'project' | 'animal' | 'trait' | 'timeframe';
  value: string | string[];
}

export interface UserPermissions {
  role: UserRole;
  scopes: string[];
  moduleAccess: RolePermission[];
  projectAccess?: string[];
  animalAccess?: string[];
  expiresAt?: Date;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: GenomicModule;
  resourceId?: string;
  resourceType?: string;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
}

export interface SecuritySettings {
  encryptionEnabled: boolean;
  auditingEnabled: boolean;
  sessionTimeout: number;
  maxExportSize: number;
  restrictedFields: string[];
}

export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
  maskedFields?: string[];
  restrictions?: AccessRestriction[];
} 