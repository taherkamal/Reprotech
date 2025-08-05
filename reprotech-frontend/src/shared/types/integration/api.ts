// Unified API Response Types - Integration Definitions
// Standardized API response formats for all modules

// Generic API response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  timestamp: string;
  requestId?: string;
  pagination?: PaginationInfo;
  metadata?: ResponseMetadata;
}

// Error information
export interface ApiError {
  code: string;
  message: string;
  details?: string;
  field?: string;
  stack?: string;
  timestamp: string;
  requestId?: string;
}

// Pagination information
export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  nextPage?: number;
  previousPage?: number;
}

// Response metadata
export interface ResponseMetadata {
  version: string;
  source: string;
  cached: boolean;
  cacheExpiry?: string;
  processingTime?: number;
  requestParams?: Record<string, any>;
}

// Bulk operation response
export interface BulkOperationResponse<T = any> {
  totalItems: number;
  processedItems: number;
  successfulItems: number;
  failedItems: number;
  results: BulkOperationResult<T>[];
  errors: BulkOperationError[];
  summary: BulkOperationSummary;
}

export interface BulkOperationResult<T = any> {
  id: string;
  status: 'success' | 'error' | 'skipped';
  data?: T;
  error?: string;
  warnings?: string[];
}

export interface BulkOperationError {
  id: string;
  code: string;
  message: string;
  field?: string;
  value?: any;
}

export interface BulkOperationSummary {
  operation: string;
  startTime: string;
  endTime: string;
  duration: number;
  successRate: number;
  errorRate: number;
}

// Search and filter types
export interface SearchRequest {
  query?: string;
  filters?: SearchFilter[];
  sort?: SortCriteria[];
  pagination?: PaginationRequest;
  includes?: string[];
  excludes?: string[];
}

export interface SearchFilter {
  field: string;
  operator: FilterOperator;
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

export interface SortCriteria {
  field: string;
  direction: 'asc' | 'desc';
  priority?: number;
}

export interface PaginationRequest {
  page?: number;
  pageSize?: number;
  offset?: number;
  limit?: number;
}

export type FilterOperator = 
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'greater_than'
  | 'greater_than_or_equal'
  | 'less_than'
  | 'less_than_or_equal'
  | 'between'
  | 'in'
  | 'not_in'
  | 'is_null'
  | 'is_not_null'
  | 'regex';

// Export and import types
export interface ExportRequest {
  format: ExportFormat;
  fields?: string[];
  filters?: SearchFilter[];
  sort?: SortCriteria[];
  includeHeaders?: boolean;
  fileName?: string;
  compression?: 'zip' | 'gzip' | 'none';
}

export interface ImportRequest {
  format: ImportFormat;
  file: File | string;
  mapping?: FieldMapping[];
  options?: ImportOptions;
  validateOnly?: boolean;
}

export interface FieldMapping {
  sourceField: string;
  targetField: string;
  transformation?: string;
  required?: boolean;
  defaultValue?: any;
}

export interface ImportOptions {
  skipDuplicates?: boolean;
  updateExisting?: boolean;
  validateRequired?: boolean;
  ignoreMissingFields?: boolean;
  batchSize?: number;
  continueOnError?: boolean;
}

export interface ExportResponse {
  fileId: string;
  fileName: string;
  format: ExportFormat;
  size: number;
  downloadUrl: string;
  expiryDate: string;
  recordCount: number;
  generatedAt: string;
}

export interface ImportResponse {
  importId: string;
  status: ImportStatus;
  totalRecords: number;
  processedRecords: number;
  successfulRecords: number;
  failedRecords: number;
  errors: ImportError[];
  warnings: ImportWarning[];
  validationResults?: ValidationResult[];
}

export interface ImportError {
  row: number;
  field?: string;
  code: string;
  message: string;
  value?: any;
}

export interface ImportWarning {
  row: number;
  field?: string;
  code: string;
  message: string;
  value?: any;
}

export interface ValidationResult {
  field: string;
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export type ExportFormat = 'csv' | 'excel' | 'json' | 'xml' | 'pdf';
export type ImportFormat = 'csv' | 'excel' | 'json' | 'xml';
export type ImportStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';

// Webhook and event types
export interface WebhookEvent {
  id: string;
  type: string;
  source: string;
  timestamp: string;
  data: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface WebhookSubscription {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  secret?: string;
  headers?: Record<string, string>;
  retryPolicy?: RetryPolicy;
}

export interface RetryPolicy {
  maxRetries: number;
  retryDelay: number;
  backoffMultiplier: number;
  maxRetryDelay: number;
}

// Rate limiting
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// Cache control
export interface CacheControl {
  maxAge?: number;
  mustRevalidate?: boolean;
  noCache?: boolean;
  private?: boolean;
  public?: boolean;
}

// Health check
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  checks: HealthCheck[];
}

export interface HealthCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message?: string;
  details?: Record<string, any>;
  timestamp: string;
  duration?: number;
}

// File upload types
export interface FileUploadRequest {
  file: File;
  category?: string;
  description?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface FileUploadResponse {
  fileId: string;
  fileName: string;
  originalName: string;
  size: number;
  mimeType: string;
  url: string;
  uploadDate: string;
  metadata?: Record<string, any>;
}

// Batch processing
export interface BatchRequest<T = any> {
  batchId?: string;
  operations: BatchOperation<T>[];
  options?: BatchOptions;
}

export interface BatchOperation<T = any> {
  id: string;
  type: 'create' | 'update' | 'delete' | 'upsert';
  data: T;
  metadata?: Record<string, any>;
}

export interface BatchOptions {
  continueOnError?: boolean;
  validateOnly?: boolean;
  returnProcessedData?: boolean;
  batchSize?: number;
  parallel?: boolean;
}

export interface BatchResponse<T = any> {
  batchId: string;
  status: 'completed' | 'failed' | 'partial';
  totalOperations: number;
  successfulOperations: number;
  failedOperations: number;
  results: BatchOperationResult<T>[];
  errors: BatchOperationError[];
  processingTime: number;
  completedAt: string;
}

export interface BatchOperationResult<T = any> {
  id: string;
  status: 'success' | 'error' | 'skipped';
  data?: T;
  error?: string;
  warnings?: string[];
}

export interface BatchOperationError {
  id: string;
  code: string;
  message: string;
  field?: string;
  value?: any;
}

// Real-time updates
export interface RealtimeSubscription {
  id: string;
  channel: string;
  events: string[];
  filters?: Record<string, any>;
  active: boolean;
  createdAt: string;
}

export interface RealtimeEvent {
  id: string;
  type: string;
  channel: string;
  data: Record<string, any>;
  timestamp: string;
  userId?: string;
  metadata?: Record<string, any>;
}

// API versioning
export interface ApiVersion {
  version: string;
  releaseDate: string;
  deprecated: boolean;
  sunset?: string;
  changes: string[];
}

// Constants
export const HTTP_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503
} as const;

export const FILTER_OPERATORS: FilterOperator[] = [
  'equals',
  'not_equals',
  'contains',
  'not_contains',
  'starts_with',
  'ends_with',
  'greater_than',
  'greater_than_or_equal',
  'less_than',
  'less_than_or_equal',
  'between',
  'in',
  'not_in',
  'is_null',
  'is_not_null',
  'regex'
];

export const EXPORT_FORMATS: ExportFormat[] = ['csv', 'excel', 'json', 'xml', 'pdf'];
export const IMPORT_FORMATS: ImportFormat[] = ['csv', 'excel', 'json', 'xml'];

// Utility functions
export const createApiResponse = <T>(
  data?: T,
  success: boolean = true,
  message?: string,
  error?: ApiError
): ApiResponse<T> => ({
  success,
  data,
  error,
  message,
  timestamp: new Date().toISOString(),
  requestId: generateRequestId()
});

export const createApiError = (
  code: string,
  message: string,
  details?: string,
  field?: string
): ApiError => ({
  code,
  message,
  details,
  field,
  timestamp: new Date().toISOString(),
  requestId: generateRequestId()
});

export const createPaginationInfo = (
  page: number,
  pageSize: number,
  totalCount: number
): PaginationInfo => {
  const totalPages = Math.ceil(totalCount / pageSize);
  return {
    page,
    pageSize,
    totalCount,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
    nextPage: page < totalPages ? page + 1 : undefined,
    previousPage: page > 1 ? page - 1 : undefined
  };
};

export const generateRequestId = (): string => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const isApiError = (response: any): response is ApiError => {
  return response && typeof response === 'object' && 'code' in response && 'message' in response;
};

export const isApiResponse = <T>(response: any): response is ApiResponse<T> => {
  return response && typeof response === 'object' && 'success' in response && 'timestamp' in response;
}; 